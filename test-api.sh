#!/bin/bash

# Event Pulse API Test Script
# Usage: ./test-api.sh

BASE_URL="http://localhost:5000"

echo "=== Event Pulse API Test Script ==="
echo ""

# Test Health Endpoint
echo "1. Testing Health Endpoint..."
curl -s "$BASE_URL/api/health" | jq . || curl -s "$BASE_URL/api/health"
echo ""
echo ""

# Test Register
echo "2. Testing Register Endpoint..."
curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }' | jq . || curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
echo ""
echo ""

# Test Login
echo "3. Testing Login Endpoint..."
TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$TOKEN" ]; then
  echo "Token received: ${TOKEN:0:50}..."
  echo ""
  
  # Test Get Events
  echo "4. Testing Get Events..."
  curl -s "$BASE_URL/api/events" \
    -H "Authorization: Bearer $TOKEN" | jq . || curl -s "$BASE_URL/api/events" \
    -H "Authorization: Bearer $TOKEN"
else
  echo "Login failed - make sure user exists"
fi

echo ""
echo "=== Test Complete ==="
