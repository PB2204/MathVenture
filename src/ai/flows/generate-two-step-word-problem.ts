'use server';
/**
 * @fileOverview A Genkit flow for generating unique two-step math word problems.
 *
 * This flow creates 3rd-grade appropriate two-step word problems involving multiplication
 * and either addition or subtraction.
 *
 * @exports generateTwoStepWordProblem - The main function to generate a word problem.
 * @exports GenerateTwoStepWordProblemOutput - The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateTwoStepWordProblemOutputSchema = z.object({
  problem: z.string().describe('The generated two-step word problem text.'),
  answer: z.number().describe('The correct numerical answer to the problem.'),
});
export type GenerateTwoStepWordProblemOutput = z.infer<typeof GenerateTwoStepWordProblemOutputSchema>;

export async function generateTwoStepWordProblem(): Promise<GenerateTwoStepWordProblemOutput> {
  return generateTwoStepWordProblemFlow();
}

const generateTwoStepWordProblemPrompt = ai.definePrompt({
  name: 'generateTwoStepWordProblemPrompt',
  output: { schema: GenerateTwoStepWordProblemOutputSchema },
  prompt: `
    You are an expert in creating engaging, 3rd-grade appropriate, two-step math word problems with a cool sci-fi theme.

    Your task is to generate a unique word problem that requires two steps to solve: one multiplication step and one addition or subtraction step.

    The multiplication step should involve a single-digit number and a multiple of 10 (e.g., 4 x 30).
    The second step should be adding or subtracting a two-digit number.
    The scenarios should be creative and fit a futuristic, space-adventure theme (e.g., power cells, data chips, resource crates, starship shields).
    
    IMPORTANT: Use a wide variety of numbers and try not to repeat the same numbers in subsequent problems. For example, use different single-digit numbers, different multiples of 10, and different two-digit numbers for the second step.

    Return ONLY the problem text and the calculated numerical answer.

    Example for (multiplication + addition):
    Problem: "A factory produces 4 batches of 30 drones each. If they start with 15 drones in the hangar, how many drones do they have in total?"
    Answer: 135

    Example for (multiplication - subtraction):
    Problem: "A cargo ship has 5 crates, each holding 20 energy cells, making a total of 100 cells. If 25 cells are used to power a shield, how many are left?"
    Answer: 75
  `,
});

const generateTwoStepWordProblemFlow = ai.defineFlow(
  {
    name: 'generateTwoStepWordProblemFlow',
    outputSchema: GenerateTwoStepWordProblemOutputSchema,
  },
  async () => {
    const { output } = await generateTwoStepWordProblemPrompt();
    return output!;
  }
);
