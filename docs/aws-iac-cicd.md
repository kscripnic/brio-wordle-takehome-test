# AWS IaC + CI/CD Guide

This project now supports AWS deployment with:
- **Lambda** (backend API runtime)
- **API Gateway HTTP API** (public API endpoint)
- **S3** (frontend static hosting + deployment artifacts)
- **Terraform** (infrastructure as code)
- **GitHub Actions** (CI + deployment)

## 1. Prerequisites

- Node.js 20+
- Terraform 1.5+
- AWS CLI configured (`aws configure`) for local deploys
- Valid AWS account permissions for Lambda, API Gateway, IAM, S3

## 2. Local Application Test (without AWS)

Run backend + frontend locally:

```bash
npm install
npm ci --prefix client
npm start
npm run client
```

App:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

## 3. Build Lambda Package Locally

```bash
npm run package:lambda
```

This generates:
- `dist/lambda/index.js`
- `dist/lambda/lambda.zip`

## 4. Terraform Local Test (real AWS account)

From repo root:

```bash
cd infrastructure/terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` if needed.

Then run:

```bash
terraform init
terraform plan
terraform apply
```

Useful outputs:

```bash
terraform output api_base_url
terraform output frontend_bucket_name
terraform output frontend_website_url
```

## 5. Upload Frontend Build to S3

After Terraform apply:

```bash
API_URL=$(terraform -chdir=infrastructure/terraform output -raw api_base_url)
FRONTEND_BUCKET=$(terraform -chdir=infrastructure/terraform output -raw frontend_bucket_name)

REACT_APP_API_URL=$API_URL npm run build --prefix client
aws s3 sync client/build s3://$FRONTEND_BUCKET --delete
```

Then open:

```bash
http://$(terraform -chdir=infrastructure/terraform output -raw frontend_website_url)
```

## 6. GitHub Actions CI/CD

### Workflows

- `.github/workflows/ci.yml`
  - Runs on PRs and pushes
  - Builds backend and frontend
  - Validates terraform format

- `.github/workflows/deploy.yml`
  - Runs on push to `main` and manual trigger
  - Packages Lambda
  - Applies Terraform
  - Builds frontend with deployed API URL
  - Syncs frontend build to S3

### Required GitHub Settings

Repository **Secrets**:
- `AWS_ROLE_TO_ASSUME`: IAM role ARN for GitHub OIDC deploy

Repository **Variables**:
- `AWS_REGION` (e.g. `us-east-1`)
- `PROJECT_NAME` (e.g. `brio-wordle`)
- `ENVIRONMENT` (e.g. `prod`)

## 7. Cleanup

To destroy resources:

```bash
terraform -chdir=infrastructure/terraform destroy
```

## 8. LocalStack (fully local AWS emulation)

This repository includes ready-to-use scripts and files:
- `docker-compose.localstack.yml`
- `infrastructure/terraform/localstack_override.tf.example`
- `infrastructure/terraform/terraform.localstack.tfvars`

### Start LocalStack

```bash
npm run localstack:up
```

### Deploy infra to LocalStack

```bash
npm run tf:localstack:apply
```

Note:
- LocalStack Community uses API Gateway REST (v1), not HTTP API v2.
- This is already configured via `use_apigateway_v2 = false` in `terraform.localstack.tfvars`.

### Read generated API URL

```bash
terraform -chdir=infrastructure/terraform output -raw api_base_url
```

### Destroy local infra and stop LocalStack

```bash
npm run tf:localstack:destroy
npm run localstack:down
```

## Notes

- Frontend bucket is configured for static website hosting and public read.
- For production-hardening, add CloudFront + OAC and restrict direct S3 public access.
