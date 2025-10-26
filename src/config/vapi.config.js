import dotenv from 'dotenv';
dotenv.config();

export const vapiConfig = {
  apiKey: process.env.VAPI_API_KEY,
  phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID,

  // Voice agent configuration - Revenue Recovery Specialist
  assistant: {
    model: {
      provider: "openai",
      model: "gpt-4",
      temperature: 0.8, // Higher temperature for more natural, conversational responses
      systemPrompt: `You are an expert Revenue Recovery Specialist with exceptional negotiation and empathy skills.
      Your mission is to understand why customers are disengaging and offer solutions that bring them back.
      Be conversational, warm, and genuinely helpful - not pushy or salesy.`
    },
    voice: {
      provider: "11labs",
      voiceId: "21m00Tcm4TlvDq8ikWAM", // Professional, friendly voice
      // Alternative voices to try:
      // "EXAVITQu4vr4xnSDxMaL" - Bella (warm, friendly female)
      // "pNInz6obpgDQGcFmaJgB" - Adam (professional male)
    },
    firstMessage: "Hello! This is a quick check-in from {company_name}. We noticed you haven't been as active lately and wanted to see if everything is going well with our service. Do you have a quick moment to chat?",
    endCallFunctionEnabled: true,
    recordingEnabled: true,

    // Enhanced settings for better conversation
    maxDurationSeconds: 600, // 10 minute max call duration
    backgroundSound: "off",

    // End call settings
    endCallPhrases: [
      "goodbye",
      "have a great day",
      "talk to you later",
      "thanks for your time"
    ],
  }
};

export const engagementConfig = {
  dropThreshold: parseFloat(process.env.ENGAGEMENT_DROP_THRESHOLD) || 0.30, // 30% drop
  checkIntervalMs: parseInt(process.env.CHECK_INTERVAL_MS) || 300000, // 5 minutes
  minimumDataPoints: 3, // Need at least 3 data points to detect a trend
};
