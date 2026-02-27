output "api_base_url" {
  description = "Base URL for API Gateway (v2 HTTP API or v1 REST API)"
  value       = var.use_apigateway_v2 ? aws_apigatewayv2_api.http_api[0].api_endpoint : "http://localhost:4566/_aws/execute-api/${aws_api_gateway_rest_api.rest_api[0].id}/${aws_api_gateway_stage.rest_stage[0].stage_name}"
}

output "frontend_bucket_name" {
  description = "S3 bucket used to host frontend static files"
  value       = aws_s3_bucket.frontend.bucket
}

output "frontend_website_url" {
  description = "Public S3 website URL"
  value       = aws_s3_bucket_website_configuration.frontend.website_endpoint
}

output "artifacts_bucket_name" {
  description = "S3 bucket used for deployment artifacts"
  value       = aws_s3_bucket.artifacts.bucket
}

output "lambda_function_name" {
  description = "Deployed Lambda function name"
  value       = aws_lambda_function.wordle_api.function_name
}
