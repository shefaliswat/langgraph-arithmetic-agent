# LangGraph Arithmetic Agent

A LangGraph-based AI agent that uses an LLM to perform arithmetic operations. The agent intelligently decides when to use available tools (add, multiply, subtract) to answer mathematical questions.

## Project Overview

This project demonstrates a multi-turn agentic workflow where:
- An LLM receives user queries about arithmetic
- The LLM decides whether to invoke tools based on the question
- Tools execute the calculations
- Results are fed back to the LLM for final responses
- The cycle continues until a final answer is reached

## Architecture

```
User Input
    ↓
LLM Call Node (decides if tools needed)
    ↓
[Conditional]
    ├→ Tool Call Node (executes add/multiply/subtract)
    │   ↓
    └→ Back to LLM Call (until no more tools needed)
    ↓
Final Response
```

## Project Structure

### Core Files

| File | Purpose |
|------|---------|
| **index.js** | CLI entry point - runs a predefined arithmetic query and outputs results to console |
| **server.js** | Express HTTP server with `/invoke` endpoint for API requests; wraps for AWS Lambda deployment |
| **graph.js** | Graph definition (currently empty) |

### Configuration & Tools

| File | Purpose |
|------|---------|
| **llm.js** | Configures the Groq LLM (qwen3-32b model) with API key and parameters |
| **tools.js** | Defines three arithmetic tools: `add`, `multiply`, `subtract` with LangChain tool wrappers |
| **schemas.js** | Zod schemas for validating input parameters to each tool |
| **package.json** | Dependencies and npm scripts for running the app |

### Deployment

| File | Purpose |
|------|---------|
| **serverless.yml** | AWS Lambda/Serverless Framework configuration for cloud deployment |
| **DEPLOY.md** | Deployment instructions and documentation |

## File Descriptions

### index.js
- **Purpose**: Command-line interface for testing the agent
- **Flow**: 
  1. Imports LLM, graph building utilities, and tools
  2. Creates tool bindings and state graph
  3. Defines `llmCallNode()` - invokes LLM with tools available
  4. Defines `toolCallNode()` - executes tool calls from LLM
  5. Defines `shouldContinue()` - conditional routing logic
  6. Compiles the StateGraph with nodes and edges
  7. Invokes with a sample query and logs results

### server.js
- **Purpose**: Express server for HTTP API interface
- **Key Features**:
  - `/health` endpoint for status checks
  - `/invoke` POST endpoint accepts JSON with `message` field
  - Same graph logic as index.js but wrapped for Express
  - Wrapped with `serverless-http` for Lambda deployment
  - Converts agent output to readable JSON response

### llm.js
- **Purpose**: Initializes and exports the Groq LLM instance
- **Configuration**:
  - Model: `qwen3-32b` (Qwen's 32B parameter model)
  - Temperature: 0.9 (higher creativity/randomness)
  - Max Tokens: 2048
  - API Key: Read from `GROQ_API_KEY` environment variable

### tools.js
- **Purpose**: Defines three LangChain tools for arithmetic operations
- **Tools**:
  - `multiply` - Multiplies two numbers (a × b)
  - `add` - Adds two numbers (a + b)
  - `subtract` - Subtracts two numbers (a - b)
- **Each tool includes**: function logic, name, description, and Zod schema

### schemas.js
- **Purpose**: Input validation schemas for each tool
- **Schemas**:
  - `MultiplySchema` - validates two numbers `a` and `b` for multiplication
  - `AddSchema` - validates two numbers `a` and `b` for addition
  - `SubtractSchema` - validates two numbers `a` and `b` for subtraction

### serverless.yml
- **Purpose**: Infrastructure configuration for AWS Lambda deployment
- **Configuration**:
  - AWS provider with Node.js 18 runtime
  - Lambda function handler: `server.handler`
  - HTTP proxy routes for any path with CORS enabled
  - 30-second timeout, 512MB memory
  - Includes serverless plugin for X-Ray tracing
  - Environment variable: `GROQ_API_KEY`

## How It Works

1. **User submits a query** (e.g., "What is 5 plus 3?")
2. **LLM Call Node** receives the query and invokes the LLM with available tools
3. **LLM decides** if it needs to use tools or can answer directly
4. **Conditional Router** checks if the LLM message contains tool calls
5. **Tool Call Node** (if needed) executes the requested tools and returns results
6. **Loop back** to LLM Call Node with tool results for next decision
7. **Process repeats** until LLM indicates no more tools are needed
8. **Final response** is returned to user

## Setup & Usage

### Installation
```bash
npm install
```

### Environment Variables
Create a `.env` file with:
```
GROQ_API_KEY=your_groq_api_key_here
```

### Run CLI
```bash
npm start
```
Executes the predefined query and logs results to console.

### Run Development Server
```bash
npm run dev
```
Starts Express server on port 3000 (development mode).

### Deploy to AWS Lambda
```bash
npm run deploy
```
Deploys to AWS using Serverless Framework.

### View Logs
```bash
npm run logs
```
Tail logs from AWS Lambda.

## API Usage Example

```bash
curl -X POST http://localhost:3000/invoke \
  -H "Content-Type: application/json" \
  -d '{"message": "What is 10 multiplied by 5?"}'
```

**Response**:
```json
{
  "success": true,
  "input": "What is 10 multiplied by 5?",
  "output": [
    {
      "type": "human",
      "content": "What is 10 multiplied by 5?"
    },
    {
      "type": "ai",
      "content": "..."
    }
  ]
}
```

## Dependencies

- **@langchain/core** - Core LangChain utilities
- **@langchain/groq** - Groq LLM integration
- **@langchain/langgraph** - Agentic graph framework
- **express** - HTTP server framework
- **serverless-http** - AWS Lambda adapter for Express
- **dotenv** - Environment variable management
- **zod** - Schema validation
