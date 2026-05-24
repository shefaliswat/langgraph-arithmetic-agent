import { z } from 'zod';

export const MultiplySchema = z.object({
    a: z.number().describe('The first number to multiply.'),
    b: z.number().describe('The second number to multiply.')
});

export const AddSchema = z.object({
    a: z.number().describe('The first number to add.'),
    b: z.number().describe('The second number to add.')
});

export const SubtractSchema = z.object({
    a: z.number().describe('The first number to subtract from.'),
    b: z.number().describe('The second number to subtract.')
});