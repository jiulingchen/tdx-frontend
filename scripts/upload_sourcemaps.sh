#!/bin/bash

set -e

# Configuration
SENTRY_ORG=${SENTRY_ORG:-"your-org"}
SENTRY_PROJECT=${SENTRY_PROJECT:-"tdx-frontend"}
SENTRY_AUTH_TOKEN=${SENTRY_AUTH_TOKEN:-""}
ENVIRONMENT=${ENVIRONMENT:-"production"}
RELEASE_VERSION=${RELEASE_VERSION:-"1.0.0"}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Starting Sentry Source Map Upload...${NC}"

# Check if sentry-cli is installed
if ! command -v sentry-cli &> /dev/null; then
    echo -e "${RED}❌ sentry-cli not found. Please install it first:${NC}"
    echo "npm install -g @sentry/cli"
    echo "or"
    echo "curl -sL https://sentry.io/get-cli/ | bash"
    exit 1
fi

# Check if auth token is provided
if [ -z "$SENTRY_AUTH_TOKEN" ]; then
    echo -e "${RED}❌ SENTRY_AUTH_TOKEN environment variable is required${NC}"
    echo "Please set it with: export SENTRY_AUTH_TOKEN=your_token"
    exit 1
fi

# Check if dist directory exists
if [ ! -d "dist" ]; then
    echo -e "${RED}❌ dist directory not found. Please build the project first:${NC}"
    echo "npm run build"
    exit 1
fi

# Create a new release
echo -e "${YELLOW}📦 Creating Sentry release: ${RELEASE_VERSION}...${NC}"
sentry-cli releases new "$RELEASE_VERSION" \
    --org "$SENTRY_ORG" \
    --project "$SENTRY_PROJECT" \
    --auth-token "$SENTRY_AUTH_TOKEN"

# Upload source maps
echo -e "${YELLOW}📤 Uploading source maps...${NC}"
sentry-cli releases files "$RELEASE_VERSION" upload-sourcemaps dist \
    --org "$SENTRY_ORG" \
    --project "$SENTRY_PROJECT" \
    --auth-token "$SENTRY_AUTH_TOKEN" \
    --url-prefix "~/"

# Set commits (if git is available)
if command -v git &> /dev/null; then
    echo -e "${YELLOW}🔗 Setting commits...${NC}"
    sentry-cli releases set-commits "$RELEASE_VERSION" \
        --org "$SENTRY_ORG" \
        --project "$SENTRY_PROJECT" \
        --auth-token "$SENTRY_AUTH_TOKEN" \
        --auto
fi

# Finalize the release
echo -e "${YELLOW}✅ Finalizing release...${NC}"
sentry-cli releases finalize "$RELEASE_VERSION" \
    --org "$SENTRY_ORG" \
    --project "$SENTRY_PROJECT" \
    --auth-token "$SENTRY_AUTH_TOKEN"

# Deploy the release
echo -e "${YELLOW}🚀 Deploying release to ${ENVIRONMENT}...${NC}"
sentry-cli releases deploys "$RELEASE_VERSION" new \
    --org "$SENTRY_ORG" \
    --project "$SENTRY_PROJECT" \
    --auth-token "$SENTRY_AUTH_TOKEN" \
    --env "$ENVIRONMENT"

echo -e "${GREEN}🎉 Source map upload completed successfully!${NC}"
echo -e "${GREEN}📊 Release: ${RELEASE_VERSION}${NC}"
echo -e "${GREEN}🌍 Environment: ${ENVIRONMENT}${NC}"
echo -e "${GREEN}🔗 View at: https://sentry.io/organizations/${SENTRY_ORG}/releases/${RELEASE_VERSION}/${NC}" 