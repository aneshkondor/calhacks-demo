#!/bin/bash

# Example API Usage with curl

BASE_URL="http://localhost:3000"

echo "🚀 Revenue Optimization API Examples"
echo "======================================"

# 1. Health Check
echo -e "\n1️⃣ Health Check"
curl -X GET "$BASE_URL/health"

# 2. Add a user to monitoring
echo -e "\n\n2️⃣ Add User to Monitoring"
curl -X POST "$BASE_URL/api/users" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "user_001",
    "name": "John Doe",
    "phone": "+14155551234",
    "engagementData": [
      {"timestamp": "2024-01-01T10:00:00Z", "value": 85},
      {"timestamp": "2024-01-02T10:00:00Z", "value": 82},
      {"timestamp": "2024-01-03T10:00:00Z", "value": 78},
      {"timestamp": "2024-01-04T10:00:00Z", "value": 65},
      {"timestamp": "2024-01-05T10:00:00Z", "value": 50}
    ]
  }'

# 3. Update user engagement
echo -e "\n\n3️⃣ Update User Engagement"
curl -X POST "$BASE_URL/api/users/user_001/engagement" \
  -H "Content-Type: application/json" \
  -d '{
    "value": 45,
    "timestamp": "2024-01-06T10:00:00Z"
  }'

# 4. Manually check a user
echo -e "\n\n4️⃣ Check User Engagement"
curl -X POST "$BASE_URL/api/users/user_001/check"

# 5. Get monitoring stats
echo -e "\n\n5️⃣ Get Monitoring Stats"
curl -X GET "$BASE_URL/api/stats"

# 6. Start monitoring
echo -e "\n\n6️⃣ Start Automatic Monitoring"
curl -X POST "$BASE_URL/api/monitoring/start" \
  -H "Content-Type: application/json" \
  -d '{"intervalMs": 300000}'

# 7. Get user call history
echo -e "\n\n7️⃣ Get User Call History"
curl -X GET "$BASE_URL/api/users/user_001/calls"

# 8. Stop monitoring (optional)
# echo -e "\n\n8️⃣ Stop Monitoring"
# curl -X POST "$BASE_URL/api/monitoring/stop"

echo -e "\n\n✅ Done!"
