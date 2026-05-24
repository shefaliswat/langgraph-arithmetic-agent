import { AddSchema, MultiplySchema, SubtractSchema } from "./schemas.js";
import {tool} from '@langchain/core/tools';


export const multiply = tool(
    async ({ a, b }) => {
        return a * b;
    },
    {
        name: 'multiply',
        description: 'Multiplies two numbers together.',
        schema: MultiplySchema
    }   
)

export const add = tool(
    async ({ a, b }) => {
        return a + b;
    },
    {
        name: 'add',
        description: 'Adds two numbers together.',
        schema: AddSchema
    }   
)

export const subtract = tool(
    async ({ a, b }) => {
        return a - b;
    },
    {
        name: 'subtract',
        description: 'Subtracts the second number from the first number.',
        schema: SubtractSchema
    }   
)