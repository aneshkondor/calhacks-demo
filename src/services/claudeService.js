import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

/**
 * Claude API Service
 * Uses Claude AI to make intelligent decisions about when to call users
 * based on their engagement metrics and behavior patterns
 */
export class ClaudeService {
  constructor() {
    this.apiKey = process.env.CLAUDE_API_KEY;
    this.baseUrl = 'https://api.anthropic.com/v1/messages';
    this.model = 'claude-3-5-sonnet-20241022';
    
    if (!this.apiKey) {
      console.warn('⚠️ CLAUDE_API_KEY not found in environment variables');
    }
  }

  /**
   * Analyze user metrics and decide if a call should be made
   * @param {Object} userMetrics - Current user metrics
   * @param {Object} previousMetrics - Previous user metrics for comparison
   * @param {Object} behaviorSignals - Engagement signals from detector
   * @returns {Promise<Object>} Decision object with recommendation
   */
  async analyzeCallDecision(userMetrics, previousMetrics, behaviorSignals) {
    try {
      const prompt = this.buildAnalysisPrompt(userMetrics, previousMetrics, behaviorSignals);
      
      const response = await axios.post(
        this.baseUrl,
        {
          model: this.model,
          max_tokens: 1000,
          temperature: 0.3, // Lower temperature for more consistent decision making
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01'
          }
        }
      );

      const analysis = this.parseClaudeResponse(response.data.content[0].text);
      
      console.log(`🤖 Claude Analysis for ${userMetrics.userName}:`);
      console.log(`   Recommendation: ${analysis.shouldCall ? 'CALL' : 'NO CALL'}`);
      console.log(`   Confidence: ${analysis.confidence}%`);
      console.log(`   Reasoning: ${analysis.reasoning}`);
      
      return analysis;

    } catch (error) {
      console.error('❌ Claude API Error:', error.response?.data || error.message);
      
      // Fallback to simple rule-based decision if Claude fails
      return this.fallbackDecision(behaviorSignals);
    }
  }

  /**
   * Build the analysis prompt for Claude
   */
  buildAnalysisPrompt(userMetrics, previousMetrics, behaviorSignals) {
    const cartValue = userMetrics.cartValue || 0;
    const cartItems = userMetrics.cartItems || 0;
    const timeSinceLastVisit = previousMetrics ? 
      Math.floor((Date.now() - new Date(previousMetrics.timestamp).getTime()) / (1000 * 60 * 60)) : 0;

    return `You are an expert customer success analyst for an e-commerce platform. Your job is to analyze user behavior and decide whether a proactive phone call would be valuable and appropriate.

CURRENT USER CONTEXT:
- User: ${userMetrics.userName} (ID: ${userMetrics.userId})
- Email: ${userMetrics.email || 'Not provided'}
- Current Cart Value: $${cartValue.toFixed(2)}
- Items in Cart: ${cartItems}
- Checkout Started: ${userMetrics.checkoutStarted || false}
- Order Completed: ${userMetrics.orderCompleted || false}
- Hours Since Last Visit: ${timeSinceLastVisit}

BEHAVIORAL SIGNALS DETECTED:
- Long-time Cart Abandonment (5+ min): ${behaviorSignals.longTimeCartAbandonment}
- Cart Item Removed: ${behaviorSignals.cartItemRemoved}
- Long-time Inactive (24+ hours): ${behaviorSignals.longTimeInactive}
- Engagement Score: ${behaviorSignals.engagementScore}/100
- Risk Level: ${behaviorSignals.riskLevel}

DETECTED REASONS:
${behaviorSignals.reasons.length > 0 ? behaviorSignals.reasons.map(r => `- ${r}`).join('\n') : 'No specific triggers detected'}

DECISION CRITERIA:
Consider these factors when deciding whether to call:

CALL WORTHY SCENARIOS (High Value):
- Cart value > $50 with items sitting for 5+ minutes
- User removed high-value items from cart (shows serious consideration)
- Previously active user hasn't visited in 24+ hours
- Multiple engagement drops indicating genuine interest but hesitation

NOT CALL WORTHY SCENARIOS (Low Value/Intrusive):
- Very low cart value (< $20) - not worth the interruption
- User just started browsing (< 2 minutes on site)
- Cart abandonment on very cheap items
- User seems to be just window shopping
- Recent new user who might not be familiar with the brand yet

TIMING CONSIDERATIONS:
- Is this the right time of day to call?
- Would an email or SMS be less intrusive but equally effective?
- Has enough time passed to indicate genuine abandonment vs. just thinking?

Please analyze this situation and respond with a JSON object in this exact format:

{
  "shouldCall": true/false,
  "confidence": 85,
  "reasoning": "Detailed explanation of why you recommend calling or not calling",
  "alternativeAction": "If not calling, what should we do instead? (email, SMS, wait, etc.)",
  "urgency": "low/medium/high",
  "expectedOutcome": "What do you expect to happen if we call?",
  "callScript": "Brief suggested approach for the call if shouldCall is true"
}

Be thoughtful about the user experience. A well-timed, helpful call can save a sale, but a poorly timed or unnecessary call can damage the relationship.`;
  }

  /**
   * Parse Claude's response and extract decision data
   */
  parseClaudeResponse(responseText) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          shouldCall: parsed.shouldCall || false,
          confidence: parsed.confidence || 50,
          reasoning: parsed.reasoning || 'No reasoning provided',
          alternativeAction: parsed.alternativeAction || 'Monitor user behavior',
          urgency: parsed.urgency || 'low',
          expectedOutcome: parsed.expectedOutcome || 'Unknown',
          callScript: parsed.callScript || 'Standard recovery script'
        };
      }
    } catch (error) {
      console.error('Error parsing Claude response:', error);
    }

    // Fallback parsing if JSON extraction fails
    const shouldCall = responseText.toLowerCase().includes('shouldcall": true') || 
                      responseText.toLowerCase().includes('recommend calling') ||
                      responseText.toLowerCase().includes('should call');

    return {
      shouldCall,
      confidence: 50,
      reasoning: 'Failed to parse detailed response, using fallback logic',
      alternativeAction: 'Monitor user behavior',
      urgency: 'low',
      expectedOutcome: 'Unknown',
      callScript: 'Standard recovery script'
    };
  }

  /**
   * Fallback decision logic if Claude API fails
   */
  fallbackDecision(behaviorSignals) {
    console.log('🔄 Using fallback decision logic (Claude API unavailable)');
    
    // Simple rule-based fallback
    const shouldCall = (
      (behaviorSignals.longTimeCartAbandonment && behaviorSignals.engagementScore < 50) ||
      (behaviorSignals.cartItemRemoved && behaviorSignals.engagementScore < 40) ||
      (behaviorSignals.longTimeInactive && behaviorSignals.riskLevel === 'critical')
    );

    return {
      shouldCall,
      confidence: 60,
      reasoning: 'Fallback logic: Based on engagement score and risk level',
      alternativeAction: shouldCall ? 'Make call' : 'Send follow-up email',
      urgency: behaviorSignals.riskLevel === 'critical' ? 'high' : 'medium',
      expectedOutcome: 'Standard recovery attempt',
      callScript: 'Use standard engagement recovery script'
    };
  }

  /**
   * Generate a personalized call script based on Claude's analysis
   */
  generatePersonalizedScript(userMetrics, claudeAnalysis) {
    const userName = userMetrics.userName || 'valued customer';
    const cartValue = userMetrics.cartValue || 0;
    const cartItems = userMetrics.cartItems || 0;

    // Use Claude's suggested script or generate based on analysis
    let baseScript = claudeAnalysis.callScript || 'Standard recovery script';

    if (claudeAnalysis.shouldCall) {
      baseScript = `Hi ${userName}, this is [Agent Name] from ${process.env.COMPANY_NAME || 'our team'}. 

${claudeAnalysis.reasoning.includes('cart') ? 
  `I noticed you have ${cartItems} items in your cart worth $${cartValue.toFixed(2)}. ` : 
  'I wanted to personally reach out because we value your interest in our products. '
}

${claudeAnalysis.urgency === 'high' ? 
  'I have just a quick moment and wanted to see if there\'s anything I can help you with to complete your purchase today.' :
  'I wanted to check if there\'s anything I can help you with or any questions you might have.'
}

Expected outcome: ${claudeAnalysis.expectedOutcome}

Approach: Be ${claudeAnalysis.urgency === 'high' ? 'direct but helpful' : 'consultative and patient'}.`;
    }

    return baseScript;
  }

  /**
   * Health check for Claude API
   */
  async healthCheck() {
    try {
      const response = await axios.post(
        this.baseUrl,
        {
          model: this.model,
          max_tokens: 10,
          messages: [
            {
              role: 'user',
              content: 'Hello, please respond with "OK"'
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01'
          }
        }
      );

      return {
        status: 'healthy',
        model: this.model,
        response: response.data.content[0].text
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.response?.data || error.message
      };
    }
  }
}