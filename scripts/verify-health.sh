#!/bin/bash

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}======================================================${NC}"
echo -e "${BLUE} SOC Platform End-to-End System Health Verification  ${NC}"
echo -e "${BLUE}======================================================${NC}\n"

ERRORS=0

# Check Infrastructure Containers
echo -e "${YELLOW}[1/3] Checking Infrastructure Containers...${NC}"
for container in "cyber-postgres" "cyber-redis" "cyber-kafka" "cyber-zookeeper" "cyber-python-ml"
do
  if docker ps --format '{{.Names}}' | grep -q "^${container}$"; then
    echo -e "  ${GREEN}✔ Container ${container} is running${NC}"
  else
    echo -e "  ${RED}✘ Container ${container} is STOPPED${NC}"
    ERRORS=$((ERRORS+1))
  fi
done

# Check Microservices HTTP Health Endpoints
echo -e "\n${YELLOW}[2/3] Checking Microservices HTTP Health Endpoints...${NC}"

check_endpoint() {
  local name=$1
  local url=$2
  local status=$(curl -s -o /dev/null -w "%{http_code}" "$url")
  if [ "$status" -eq 200 ]; then
    echo -e "  ${GREEN}✔ ${name} (Port ${url#*localhost:}) is HEALTHY (200 OK)${NC}"
  else
    echo -e "  ${RED}✘ ${name} is UNREACHABLE (HTTP ${status})${NC}"
    ERRORS=$((ERRORS+1))
  fi
}

check_endpoint "Python ML Engine" "http://localhost:8000/health"
check_endpoint "API Gateway" "http://localhost:4000/health"
check_endpoint "Auth Service" "http://localhost:4001/health"
check_endpoint "Log Service" "http://localhost:4002/health"
check_endpoint "Alert Service" "http://localhost:4003/health"
check_endpoint "Dashboard Service" "http://localhost:4004/health"

# Final Status Summary
echo -e "\n${BLUE}======================================================${NC}"
if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN} SUCCESS: All backend services and infrastructure are 100% HEALTHY!${NC}"
else
  echo -e "${RED} ATTENTION: ${ERRORS} service(s) are offline or starting up. See details above.${NC}"
fi
echo -e "${BLUE}======================================================${NC}"
