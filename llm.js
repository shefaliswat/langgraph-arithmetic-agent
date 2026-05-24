    import { ChatGroq } from "@langchain/groq";
import dotenv from 'dotenv';

dotenv.config();

export const llm = new ChatGroq({
    model: "qwen/qwen3-32b",
    temperature: 0.9,
    maxTokens: 2048,
    apiKey: process.env.GROQ_API_KEY,
    
});
