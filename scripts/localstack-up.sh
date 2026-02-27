#!/usr/bin/env bash
set -euo pipefail

docker compose -f docker-compose.localstack.yml up -d

echo "LocalStack is starting on http://localhost:4566"
