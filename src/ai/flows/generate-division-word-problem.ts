'use server';
/**
 * @fileOverview A Genkit flow for generating unique division math word problems.
 *
 * This flow creates 3rd-grade appropriate word problems for division,
 * ensuring the numbers result in a whole number answer.
 *
 * @exports generateDivisionWordProblem - The main function to generate a word problem.
 * @exports GenerateDivisionWordProblemOutput - The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateDivisionWordProblemOutputSchema = z.object({
  problem: z.string().describe('The generated division word problem text.'),
  answer: z.number().describe('The correct numerical answer to the problem.'),
});
export type GenerateDivisionWordProblemOutput = z.infer<typeof GenerateDivisionWordProblemOutputSchema>;

export async function generateDivisionWordProblem(): Promise<GenerateDivisionWordProblemOutput> {
  return generateDivisionWordProblemFlow();
}

const generateDivisionWordProblemPrompt = ai.definePrompt({
  name: 'generateDivisionWordProblemPrompt',
  output: { schema: GenerateDivisionWordProblemOutputSchema },
  prompt: `
    You are an expert in creating engaging, 3rd-grade appropriate math word problems with a cool sci-fi theme.

    Your task is to generate a unique division word problem.
    The problem must use a 3 or 4-digit dividend and a 1-digit divisor.
    CRUCIAL: The problem must result in a whole number answer (no remainders).

    The scenarios should be creative and fit a futuristic, space-adventure theme (e.g., distributing power cells, sorting data chips, assigning crew to shuttles).

    Return ONLY the problem text and the calculated numerical answer.

    Example:
    Problem: "A freighter arrives with 840 resource crates to be distributed equally among 7 colonies. How many crates does each colony get?"
    Answer: 120
  `,
});

const generateDivisionWordProblemFlow = ai.defineFlow(
  {
    name: 'generateDivisionWordProblemFlow',
    outputSchema: GenerateDivisionWordProblemOutputSchema,
  },
  async () => {
    const { output } = await generateDivisionWordProblemPrompt();
    return output!;
  }
);
