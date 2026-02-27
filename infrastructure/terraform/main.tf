locals {
  name_prefix = "${var.project_name}-${var.environment}"
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
  lambda_invoke_arn = "arn:aws:lambda:${var.aws_region}:${data.aws_caller_identity.current.account_id}:function:${aws_lambda_function.wordle_api.function_name}"
}

data "aws_caller_identity" "current" {}

resource "aws_s3_bucket" "frontend" {
  bucket_prefix = "${local.name_prefix}-frontend-"
  force_destroy = true

  tags = local.common_tags
}

resource "aws_s3_bucket_ownership_controls" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  rule {
    object_ownership = "BucketOwnerPreferred"
  }
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_acl" "frontend" {
  depends_on = [
    aws_s3_bucket_ownership_controls.frontend,
    aws_s3_bucket_public_access_block.frontend,
  ]

  bucket = aws_s3_bucket.frontend.id
  acl    = "public-read"
}

resource "aws_s3_bucket_policy" "frontend_public_read" {
  bucket = aws_s3_bucket.frontend.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "PublicReadGetObject"
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.frontend.arn}/*"
      }
    ]
  })
}

resource "aws_s3_bucket_website_configuration" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "index.html"
  }
}

resource "aws_s3_bucket" "artifacts" {
  bucket_prefix = "${local.name_prefix}-artifacts-"
  force_destroy = true

  tags = local.common_tags
}

resource "aws_s3_object" "lambda_zip" {
  bucket = aws_s3_bucket.artifacts.id
  key    = "lambda/lambda.zip"
  source = var.lambda_package_path
  etag   = filemd5(var.lambda_package_path)
}

data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }

    actions = ["sts:AssumeRole"]
  }
}

resource "aws_iam_role" "lambda_execution_role" {
  name_prefix        = "${local.name_prefix}-lambda-"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json

  tags = local.common_tags
}

resource "aws_iam_role_policy_attachment" "lambda_basic_execution" {
  role       = aws_iam_role.lambda_execution_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_lambda_function" "wordle_api" {
  function_name = "${local.name_prefix}-api"
  role          = aws_iam_role.lambda_execution_role.arn
  runtime       = "nodejs20.x"
  handler       = "index.handler"

  s3_bucket = aws_s3_object.lambda_zip.bucket
  s3_key    = aws_s3_object.lambda_zip.key

  source_code_hash = filebase64sha256(var.lambda_package_path)
  timeout          = 15
  memory_size      = 512

  environment {
    variables = {
      NODE_ENV = "production"
    }
  }

  depends_on = [aws_iam_role_policy_attachment.lambda_basic_execution]
  tags       = local.common_tags
}

resource "aws_apigatewayv2_api" "http_api" {
  count = var.use_apigateway_v2 ? 1 : 0

  name          = "${local.name_prefix}-http-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_headers = ["content-type", "authorization"]
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_origins = var.cors_allowed_origins
    max_age       = 300
  }

  tags = local.common_tags
}

resource "aws_apigatewayv2_integration" "lambda_integration" {
  count = var.use_apigateway_v2 ? 1 : 0

  api_id                 = aws_apigatewayv2_api.http_api[0].id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.wordle_api.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "proxy" {
  count = var.use_apigateway_v2 ? 1 : 0

  api_id    = aws_apigatewayv2_api.http_api[0].id
  route_key = "ANY /{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda_integration[0].id}"
}

resource "aws_apigatewayv2_route" "root" {
  count = var.use_apigateway_v2 ? 1 : 0

  api_id    = aws_apigatewayv2_api.http_api[0].id
  route_key = "GET /"
  target    = "integrations/${aws_apigatewayv2_integration.lambda_integration[0].id}"
}

resource "aws_apigatewayv2_stage" "default" {
  count = var.use_apigateway_v2 ? 1 : 0

  api_id      = aws_apigatewayv2_api.http_api[0].id
  name        = "$default"
  auto_deploy = true

  tags = local.common_tags
}

resource "aws_lambda_permission" "allow_apigw_v2" {
  count = var.use_apigateway_v2 ? 1 : 0

  statement_id  = "AllowExecutionFromAPIGatewayV2"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.wordle_api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http_api[0].execution_arn}/*/*"
}

resource "aws_api_gateway_rest_api" "rest_api" {
  count = var.use_apigateway_v2 ? 0 : 1

  name = "${local.name_prefix}-rest-api"
  tags = local.common_tags
}

resource "aws_api_gateway_resource" "proxy" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id = aws_api_gateway_rest_api.rest_api[0].id
  parent_id   = aws_api_gateway_rest_api.rest_api[0].root_resource_id
  path_part   = "{proxy+}"
}

resource "aws_api_gateway_method" "proxy_any" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id   = aws_api_gateway_rest_api.rest_api[0].id
  resource_id   = aws_api_gateway_resource.proxy[0].id
  http_method   = "ANY"
  authorization = "NONE"
}

resource "aws_api_gateway_method" "root_any" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id   = aws_api_gateway_rest_api.rest_api[0].id
  resource_id   = aws_api_gateway_rest_api.rest_api[0].root_resource_id
  http_method   = "ANY"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "proxy" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id             = aws_api_gateway_rest_api.rest_api[0].id
  resource_id             = aws_api_gateway_resource.proxy[0].id
  http_method             = aws_api_gateway_method.proxy_any[0].http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${local.lambda_invoke_arn}/invocations"
}

resource "aws_api_gateway_integration" "root" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id             = aws_api_gateway_rest_api.rest_api[0].id
  resource_id             = aws_api_gateway_rest_api.rest_api[0].root_resource_id
  http_method             = aws_api_gateway_method.root_any[0].http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${local.lambda_invoke_arn}/invocations"
}

resource "aws_api_gateway_deployment" "rest_deployment" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id = aws_api_gateway_rest_api.rest_api[0].id
  triggers = {
    redeployment = sha1(jsonencode([
      aws_api_gateway_integration.proxy[0].uri,
      aws_api_gateway_integration.root[0].uri,
      aws_api_gateway_method.proxy_any[0].id,
      aws_api_gateway_method.root_any[0].id,
    ]))
  }

  depends_on = [
    aws_api_gateway_integration.proxy,
    aws_api_gateway_integration.root,
  ]
}

resource "aws_api_gateway_stage" "rest_stage" {
  count = var.use_apigateway_v2 ? 0 : 1

  rest_api_id   = aws_api_gateway_rest_api.rest_api[0].id
  deployment_id = aws_api_gateway_deployment.rest_deployment[0].id
  stage_name    = "prod"
  tags          = local.common_tags
}

resource "aws_lambda_permission" "allow_apigw_v1" {
  count = var.use_apigateway_v2 ? 0 : 1

  statement_id  = "AllowExecutionFromAPIGatewayV1"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.wordle_api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.rest_api[0].execution_arn}/*/*"
}
