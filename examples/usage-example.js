import { EngagementMonitor } from '../src/services/engagementMonitor.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Example: How to use the Engagement Monitor
 */

async function main() {
  // Initialize the monitor
  const monitor = new EngagementMonitor();

  // Example 1: Add users with engagement data
  console.log('\n📝 Example 1: Adding users to monitoring\n');

  const user1 = monitor.addUser({
    id: 'user_001',
    name: 'John Doe',
    phone: '+14155551234', // Replace with real phone number
    engagementData: [
      { timestamp: '2024-01-01T10:00:00Z', value: 85 },
      { timestamp: '2024-01-02T10:00:00Z', value: 82 },
      { timestamp: '2024-01-03T10:00:00Z', value: 78 },
      { timestamp: '2024-01-04T10:00:00Z', value: 65 },
      { timestamp: '2024-01-05T10:00:00Z', value: 50 }, // 41% drop!
    ]
  });

  const user2 = monitor.addUser({
    id: 'user_002',
    name: 'Jane Smith',
    phone: '+14155555678',
    engagementData: [
      { timestamp: '2024-01-01T10:00:00Z', value: 90 },
      { timestamp: '2024-01-02T10:00:00Z', value: 88 },
      { timestamp: '2024-01-03T10:00:00Z', value: 87 },
      { timestamp: '2024-01-04T10:00:00Z', value: 89 },
      { timestamp: '2024-01-05T10:00:00Z', value: 91 }, // Stable/improving
    ]
  });

  // Example 2: Check individual user
  console.log('\n📝 Example 2: Checking individual users\n');

  const result1 = await monitor.checkUser('user_001');
  console.log('User 001 check result:', result1.status);

  const result2 = await monitor.checkUser('user_002');
  console.log('User 002 check result:', result2.status);

  // Example 3: Update engagement data
  console.log('\n📝 Example 3: Updating engagement data\n');

  monitor.updateUserEngagement('user_001', {
    value: 45,
    timestamp: '2024-01-06T10:00:00Z'
  });

  // Check again after update
  const resultAfterUpdate = await monitor.checkUser('user_001');
  console.log('User 001 after update:', resultAfterUpdate.status);

  // Example 4: Get stats
  console.log('\n📝 Example 4: Getting monitoring stats\n');
  const stats = monitor.getStats();
  console.log('Monitoring Stats:', JSON.stringify(stats, null, 2));

  // Example 5: Start automatic monitoring (commented out to avoid running in example)
  // console.log('\n📝 Example 5: Starting automatic monitoring\n');
  // monitor.startMonitoring(60000); // Check every minute
  //
  // // Run for 5 minutes then stop
  // setTimeout(() => {
  //   monitor.stopMonitoring();
  //   console.log('Monitoring stopped');
  // }, 300000);
}

// Run the example
main().catch(console.error);
