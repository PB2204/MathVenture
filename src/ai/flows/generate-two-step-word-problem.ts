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

    Your task is to generate a unique word problem that requires two steps to solve: one multiplication step and one other operation (addition, subtraction, or another multiplication/division).
    The final answer should be a 3 or 4-digit number.

    The scenarios should be creative and fit a futuristic, space-adventure theme (e.g., power cells, data chips, resource crates, starship shields).
    
    IMPORTANT: Use a wide variety of numbers and try not to repeat the same numbers in subsequent problems.

    Return ONLY the problem text and the calculated numerical answer.

    Example for (multiplication + addition):
    Problem: "A factory produces 8 batches of 60 drones each. If they start with 115 drones in the hangar, how many drones do they have in total?"
    Answer: 595

    Example for (multiplication - subtraction):
    Problem: "A cargo ship has 7 crates, each holding 50 energy cells, making a total of 350 cells. If 85 cells are used to power a shield, how many are left?"
    Answer: 265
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
