# Deploy LangGraph to AWS Lambda (Free)

## Prerequisites

1. **AWS Account** - Sign up at https://aws.amazon.com (free tier includes Lambda + API Gateway)
2. **Node.js** - Installed on your machine (v18+)
3. **AWS CLI** - Install from https://aws.amazon.com/cli/
4. **Groq API Key** - Get from https://console.groq.com

## Step 1: Install Dependencies

```bash
npm install
npm install --save-dev serverless serverless-plugin-tracing
```

## Step 2: Configure AWS Credentials

```bash
aws configure
```

When prompted, enter:
- AWS Access Key ID
- AWS Secret Access Key
- Default region: `us-east-1`
- Default output format: `json`

[Get AWS credentials here](https://console.aws.amazon.com/iam/home?#/security_credentials)

## Step 3: Set Up Environment Variables

Copy `.env.example` to `.env` and add your Groq API key:

```bash
cp .env.example .env
```

Edit `.env`:
```
GROQ_API_KEY=your_actual_groq_api_key_here
```

## Step 4: Deploy to AWS Lambda

```bash
npx serverless deploy --param="groqApiKey=$GROQ_API_KEY"
```

Or update `serverless.yml` to read from your `.env`:

```bash
export GROQ_API_KEY=$(grep GROQ_API_KEY .env | cut -d '=' -f2)
npx serverless deploy
```

## Step 5: Test Your Deployment

After deployment, you'll see an endpoint URL like:
```
https://xxxxxxx.execute-api.us-east-1.amazonaws.com/dev
```

Test it:

```bash
curl -X POST https://xxxxxxx.execute-api.us-east-1.amazonaws.com/dev/invoke \
  -H "Content-Type: application/json" \
  -d '{"message": "What is 10 plus 5?"}'
```

## Local Testing (Before Deployment)

```bash
npm run dev
```

Then in another terminal:

```bash
curl -X POST http://localhost:3000/invoke \
  -H "Content-Type: application/json" \
  -d '{"message": "What is 10 plus 5?"}'
```

## API Endpoints

### Health Check
```
GET /health
```

Returns:
```json
{
  "status": "ok",
  "message": "LangGraph API is running"
}
```

### Invoke Graph
```
POST /invoke
```

Request body:
```json
{
  "message": "What is 5 plus 3 and multiply that by 2?"
}
```

Response:
```json
{
  "success": true,
  "input": "What is 5 plus 3 and multiply that by 2?",
  "output": [...],
  "finalAnswer": "The result is 16."
}
```

## AWS Free Tier Limits

- **Lambda**: 1M free requests/month + 400,000 GB-seconds compute
- **API Gateway**: 1M free calls/month
- **CloudWatch Logs**: 5GB free logs/month
- **No time limit** - these are permanent free tiers!

Your app should easily stay within these limits.

## Monitor Your Usage

Check CloudWatch logs:

```bash
npx serverless logs -f api --tail
```

Check AWS Console for costs:
https://console.aws.amazon.com/billing/home

## Update Your Deployment

After making changes:

```bash
npx serverless deploy
```

## Remove Deployment (Stop Charges)

If you want to delete everything:

```bash
npx serverless remove
```

## Common Issues

**Issue**: "GROQ_API_KEY is undefined"
- Solution: Make sure `.env` file exists and has the correct API key

**Issue**: "Cannot find module 'serverless-http'"
- Solution: Run `npm install serverless-http`

**Issue**: Lambda timeout
- Solution: Increase timeout in `serverless.yml` (currently 30 seconds, max 15 minutes for Lambda)

## Next Steps

- Add authentication to your API
- Set up CloudWatch alarms for errors
- Add request logging
- Implement rate limiting

For more info: https://www.serverless.com/framework/docs/getting-started
