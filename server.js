import express from 'express';
import serverless from 'serverless-http';
import { llm } from './llm.js';
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { add, multiply, subtract } from './tools.js';
import { ToolMessage, HumanMessage } from '@langchain/core/messages';

// Initialize Express app
const app = express();
app.use(express.json());

// Set up the LangGraph
const tools = [multiply, add, subtract];
const toolsByName = Object.fromEntries(tools.map((tool) => [tool.name, tool]));
const llmWithTools = llm.bindTools(tools);

async function llmCallNode(state) {
    const result = await llmWithTools.invoke([
        {
            role: 'system',
            content: 'You are a helpful assistant that can perform basic arithmetic operations like addition, multiplication, and subtraction. You have access to the following tools: add, multiply, subtract. Use these tools to perform calculations when necessary.'
        },
        ...state.messages
    ])

    return {
        messages: [result]
    }
}

async function toolCallNode(state) {
    const results = [];
    const lastMessage = state.messages.at(-1);

    if(lastMessage?.tool_calls.length) {
        for(const toolCall of lastMessage.tool_calls) {
            const tool = toolsByName[toolCall.name];
            if(tool) {
                const result = await tool.invoke(toolCall.args);
                results.push(new ToolMessage({
                    tool_call_id: toolCall.id,
                    content: String(result),
                    role: 'tool'
                }));
            }
        }
    }
    return {
        messages: results
    }
}

function shouldContinue(state) {
    const lastMessage = state.messages.at(-1);
    if(lastMessage?.tool_calls.length) {
        return 'Action';
    }
    return '__end__';
}

const agentBuilder = new StateGraph(MessagesAnnotation)
    .addNode('LLM Call', llmCallNode)
    .addNode('Tool Call', toolCallNode)
    .addEdge("__start__", 'LLM Call')
    .addConditionalEdges('LLM Call', shouldContinue, {
        'Action': 'Tool Call',
        '__end__': '__end__'
    })
    .addEdge('Tool Call', 'LLM Call')
    .compile();

// Routes
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'LangGraph API is running' });
});

app.post('/invoke', async (req, res) => {
    try {
        const userMessage = req.body.message;
        
        if (!userMessage) {
            return res.status(400).json({ error: 'Missing "message" field in request body' });
        }

        const initialState = {
            messages: [new HumanMessage(userMessage)]
        };

        const result = await agentBuilder.invoke(initialState);
        
        // Extract readable response
        const responseMessages = result.messages.map(msg => ({
            type: msg._getType ? msg._getType() : typeof msg,
            content: msg.content || msg
        }));

        res.json({
            success: true,
            input: userMessage,
            output: responseMessages,
            finalAnswer: result.messages[result.messages.length - 1].content
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// For local testing
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

// Export Lambda handler
export const handler = serverless(app);
