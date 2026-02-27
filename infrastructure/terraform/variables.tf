variable "aws_region" {
  description = "AWS region for deployment"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name prefix for resources"
  type        = string
  default     = "brio-wordle"
}

variable "environment" {
  description = "Deployment environment name"
  type        = string
  default     = "prod"
}

variable "lambda_package_path" {
  description = "Path to the zipped Lambda artifact"
  type        = string
  default     = "../../dist/lambda/lambda.zip"
}

variable "cors_allowed_origins" {
  description = "Allowed origins for API Gateway CORS"
  type        = list(string)
  default     = ["*"]
}

variable "use_apigateway_v2" {
  description = "Use API Gateway v2 HTTP API (set false for LocalStack Community)"
  type        = bool
  default     = true
}
