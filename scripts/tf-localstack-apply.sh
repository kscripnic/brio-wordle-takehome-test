#!/usr/bin/env bash
set -euo pipefail

if ! command -v terraform >/dev/null 2>&1; then
  echo "terraform is required but was not found in PATH"
  exit 1
fi

if [[ -f infrastructure/terraform/localstack.override.tf ]]; then
  echo "Found legacy localstack.override.tf; renaming to localstack_override.tf to avoid duplicate provider errors."
  mv infrastructure/terraform/localstack.override.tf infrastructure/terraform/localstack_override.tf
fi

# Always sync with current example to avoid stale endpoint config.
cp infrastructure/terraform/localstack_override.tf.example infrastructure/terraform/localstack_override.tf

export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test
export AWS_DEFAULT_REGION=us-east-1
export AWS_SESSION_TOKEN=test

unset AWS_PROFILE
unset AWS_WEB_IDENTITY_TOKEN_FILE
unset AWS_ROLE_ARN
unset AWS_ROLE_SESSION_NAME

npm run package:lambda
terraform -chdir=infrastructure/terraform init
terraform -chdir=infrastructure/terraform apply -auto-approve -var-file=terraform.localstack.tfvars

echo "Local API URL:"
terraform -chdir=infrastructure/terraform output -raw api_base_url || true
