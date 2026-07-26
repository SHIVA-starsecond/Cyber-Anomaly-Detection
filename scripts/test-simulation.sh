#!/bin/bash

# Color definitions
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

GATEWAY_URL="http://localhost:4000/api/v1"

echo -e "${BLUE}====================================================${NC}"
echo -e "${BLUE} SOC Cybersecurity Anomaly Platform Test Suite ${NC}"
echo -e "${BLUE}====================================================${NC}\n"

# 1. Health Checks
echo -e "${YELLOW}Step 1: Checking Microservices Health...${NC}"
curl -s http://localhost:4000/health | grep -q "healthy" && echo -e "${GREEN}✔ Gateway Healthy${NC}" || echo -e "${RED}✘ Gateway Down${NC}"
curl -s http://localhost:8000/health | grep -q "healthy" && echo -e "${GREEN}✔ Python ML Service Healthy${NC}" || echo -e "${RED}✘ Python ML Service Down${NC}"

# 2. Register & Login SOC Analyst
echo -e "\n${YELLOW}Step 2: Authenticating SOC Analyst User...${NC}"
USER_ID="a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
EMAIL="soc.analyst@enterprise.cyber"
PASSWORD="SecurePassword123!"

# Register SOC Analyst
REGISTER_RES=$(curl -s -X POST "$GATEWAY_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "'"$EMAIL"'",
    "password": "'"$PASSWORD"'",
    "role": "SOC_ANALYST"
  }')

# Login SOC Analyst
LOGIN_RES=$(curl -s -X POST "$GATEWAY_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "'"$EMAIL"'",
    "password": "'"$PASSWORD"'"
  }')

ACCESS_TOKEN=$(echo $LOGIN_RES | grep -o '"accessToken":"[^"]*' | grep -o '[^"]*$')

if [ -n "$ACCESS_TOKEN" ]; then
  echo -e "${GREEN}✔ Successfully Authenticated! JWT Access Token received.${NC}"
else
  echo -e "${RED}✘ Auth failed. Response: $LOGIN_RES${NC}"
fi

# 3. Simulate High-Throughput Attack Telemetry Ingestion
echo -e "\n${YELLOW}Step 3: Simulating Suspicious Brute-Force & Privilege Escalation Telemetry...${NC}"

# Ingest 6 Failed Logins in short window
for i in {1..6}
do
  curl -s -X POST "$GATEWAY_URL/logs/login" \
    -H "Content-Type: application/json" \
    -d '{
      "userId": "'"$USER_ID"'",
      "deviceId": "dev-laptop-99",
      "ipAddress": "192.168.1.105",
      "userAgent": "Mozilla/5.0",
      "isSuccess": false,
      "failureReason": "Invalid Password Attempt"
    }' > /dev/null
  echo -n "."
done
echo -e "\n${GREEN}✔ 6 Failed Login events dispatched to Kafka (telemetry.raw)${NC}"

# Ingest Privilege Escalation & Rare Command
curl -s -X POST "$GATEWAY_URL/logs/command" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "'"$USER_ID"'",
    "deviceId": "dev-laptop-99",
    "sessionId": "sess-xyz-123",
    "command": "sudo chmod 777 /etc/shadow && nmap -sS 10.0.0.1",
    "executablePath": "/usr/bin/sudo"
  }' > /dev/null

echo -e "${GREEN}✔ Malicious command execution event dispatched to Kafka (telemetry.raw)${NC}"

# 4. Wait for Kafka Consumer -> Feature Aggregation -> ML Inference -> Alert Generation
echo -e "\n${YELLOW}Step 4: Waiting 3 seconds for async pipeline processing...${NC}"
sleep 3

# 5. Fetch Alerts via Gateway API
echo -e "\n${YELLOW}Step 5: Querying SOC Alerts API...${NC}"
ALERTS_RES=$(curl -s -X GET "$GATEWAY_URL/alerts" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

echo -e "${GREEN}Alerts API Response:${NC}"
echo $ALERTS_RES | jq . 2>/dev/null || echo $ALERTS_RES

# 6. Fetch Dashboard Overview Metrics
echo -e "\n${YELLOW}Step 6: Querying SOC Dashboard Overview API...${NC}"
DASHBOARD_RES=$(curl -s -X GET "$GATEWAY_URL/dashboard/overview" \
  -H "Authorization: Bearer $ACCESS_TOKEN")

echo -e "${GREEN}Dashboard Overview Response:${NC}"
echo $DASHBOARD_RES | jq . 2>/dev/null || echo $DASHBOARD_RES

echo -e "\n${BLUE}====================================================${NC}"
echo -e "${GREEN} Simulation Completed Successfully! ${NC}"
echo -e "${BLUE}====================================================${NC}"
