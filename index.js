import {llm } from './llm.js';
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { add, multiply, subtract } from './tools.js';
import { ToolMessage, HumanMessage } from '@langchain/core/messages';

const tools = [multiply, add, subtract];
const toolsByName = Object.fromEntries(tools.map((tool) => [tool.name, tool]));
const llmWithTools = llm.bindTools(tools);

async function llmCallNode(state) {
    // llm decides whether to call a tool or not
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
    // Performs the tool call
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
    //if LLM message has tool calls, we should continue to perform action
    if(lastMessage?.tool_calls.length) {
        return 'Action';
    }
    // Otherwise we can stop and return the result to the user
    return '__end__';
}

//Building the graph
const agentBuilder = new StateGraph(MessagesAnnotation)
    .addNode('LLM Call', llmCallNode)
    .addNode('Tool Call', toolCallNode)
    .addEdge("__start__", 'LLM Call')
    .addConditionalEdges('LLM Call', shouldContinue, {
        'Action': 'Tool Call',
        '__end__': '__end__'
    })
    .addEdge('Tool Call', 'LLM Call') // after performing the tool action, we want to go back to the LLM to see if we need to perform more actions or return the final result
    .compile();

// Initial state with user input
const initialState = {
    messages: [
        new HumanMessage('What is 5 plus 3 and multiply that by 2 and divide by 5?')
    ]
}

// Run the graph
const result = await agentBuilder.invoke(initialState);
console.log(result.messages)