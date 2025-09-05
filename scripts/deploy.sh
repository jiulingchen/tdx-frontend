#!/bin/bash

set -e

ENVIRONMENT=${1:-development}
API_URL=${2:-http://127.0.0.1:8000}
SENTRY_DSN=${3:-""}

echo "Building and deploying tdx-frontend for $ENVIRONMENT environment..."

# Build Docker image
docker build \
  --build-arg NODE_ENV=production \
  --build-arg VITE_APP_ENV=$ENVIRONMENT \
  --build-arg VITE_API_BASE_URL=$API_URL \
  --build-arg VITE_SENTRY_DSN=$SENTRY_DSN \
  -t tdx-frontend:$ENVIRONMENT .

# Stop existing container if running
docker stop tdx-frontend-$ENVIRONMENT 2>/dev/null || true
docker rm tdx-frontend-$ENVIRONMENT 2>/dev/null || true

# Run new container
case $ENVIRONMENT in
  "development")
    PORT=5174
    ;;
  "staging")
    PORT=5175
    ;;
  "production")
    PORT=5176
    ;;
  *)
    echo "Unknown environment: $ENVIRONMENT"
    exit 1
    ;;
esac

echo "Starting container on port $PORT..."
docker run -d \
  --name tdx-frontend-$ENVIRONMENT \
  -p $PORT:80 \
  tdx-frontend:$ENVIRONMENT

echo "✅ tdx-frontend-$ENVIRONMENT deployed successfully!"
echo "🌐 Access at: http://localhost:$PORT"
echo "🔍 Health check: http://localhost:$PORT/health.html"

# Wait for health check
echo "Waiting for service to be healthy..."
for i in {1..30}; do
  if curl -sSf http://localhost:$PORT/health.html >/dev/null 2>&1; then
    echo "✅ Service is healthy!"
    break
  fi
  echo "Waiting... ($i/30)"
  sleep 1
done 