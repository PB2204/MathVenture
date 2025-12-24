'use server';
/**
 * @fileOverview A Genkit flow for generating unique math word problems.
 *
 * This flow creates 3rd-grade appropriate word problems for addition or subtraction
 * involving two 3-digit numbers, returning the problem and the answer.
 *
 * @exports generateWordProblem - The main function to generate a word problem.
 * @exports GenerateWordProblemInput - The input type for the flow.
 * @exports GenerateWordProblemOutput - The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateWordProblemInputSchema = z.object({
  operation: z.enum(['addition', 'subtraction']).describe('The mathematical operation for the problem.'),
});
export type GenerateWordProblemInput = z.infer<typeof GenerateWordProblemInputSchema>;

const GenerateWordProblemOutputSchema = z.object({
  problem: z.string().describe('The generated word problem text.'),
  answer: z.number().describe('The correct numerical answer to the problem.'),
});
export type GenerateWordProblemOutput = z.infer<typeof GenerateWordProblemOutputSchema>;

export async function generateWordProblem(input: GenerateWordProblemInput): Promise<GenerateWordProblemOutput> {
  return generateWordProblemFlow(input);
}

const generateWordProblemPrompt = ai.definePrompt({
  name: 'generateWordProblemPrompt',
  input: { schema: GenerateWordProblemInputSchema },
  output: { schema: GenerateWordProblemOutputSchema },
  prompt: `
    You are an expert in creating engaging, 3rd-grade appropriate math word problems with a cool sci-fi theme.

    Your task is to generate a unique word problem based on the requested operation: {{{operation}}}.

    The problem must involve two different numbers between 3 and 5 digits long.
    For subtraction, ensure the first number is larger than the second to result in a positive answer.
    The numbers should feel random and not always be multiples of 10 or 100.
    The scenarios should be creative and fit a futuristic, space-adventure theme (e.g., power cells, data chips, resource crates, starship shields).

    Return ONLY the problem text and the calculated numerical answer.

    Example for addition:
    Problem: "Squad Alpha collects 2451 data chips. Squad Beta collects 312. How many chips do they have in total?"
    Answer: 2763

    Example for subtraction:
    Problem: "A cargo ship starts with 9870 resource crates. It delivers 2510 to Sector 5. How many crates are left?"
    Answer: 7360
  `,
});

const generateWordProblemFlow = ai.defineFlow(
  {
    name: 'generateWordProblemFlow',
    inputSchema: GenerateWordProblemInputSchema,
    outputSchema: GenerateWordProblemOutputSchema,
  },
  async input => {
    const { output } = await generateWordProblemPrompt(input);
    return output!;
  }
);
