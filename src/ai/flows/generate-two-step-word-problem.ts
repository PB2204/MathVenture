'use server';
/**
 * @fileOverview A Genkit flow for generating unique two-step math word problems.
 *
 * This flow creates 3rd-grade appropriate two-step word problems involving multiplication, division,
 * and either addition or subtraction.
 *
 * @exports generateTwoStepWordProblem - The main function to generate a word problem.
 * @exports GenerateTwoStepWordProblemOutput - The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateTwoStepWordProblemOutputSchema = z.object({
  problem: z.string().describe('The generated two-step word problem text.'),
  step1: z.string().describe('The first mathematical expression to solve (e.g., "7 x 50").'),
  step1_answer: z.number().describe('The numerical answer to the first step.'),
  step2: z.string().describe('The second mathematical expression to solve, using the result of the first step (e.g., "350 - 85").'),
  answer: z.number().describe('The correct final numerical answer to the problem.'),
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

    Your task is to generate a unique word problem that requires two steps to solve.
    The first step will be either multiplication or division.
    The second step will be either addition or subtraction.
    The final answer should be a 2 or 3-digit number.

    The scenarios should be creative and fit a futuristic, space-adventure theme (e.g., power cells, data chips, resource crates, starship shields).
    
    IMPORTANT: You must return the problem, BOTH steps of the solution as mathematical expressions, the intermediate answer, and the final answer.

    Example for (multiplication + addition):
    Problem: "A factory produces 8 batches of 60 drones each. If they start with 115 drones in the hangar, how many drones do they have in total?"
    step1: "8 x 60"
    step1_answer: 480
    step2: "480 + 115"
    answer: 595

    Example for (multiplication - subtraction):
    Problem: "A cargo ship has 7 crates, each holding 50 energy cells. After a delivery, only 85 cells are left. How many cells were delivered?"
    step1: "7 x 50"
    step1_answer: 350
    step2: "350 - 85"
    answer: 265
    
    Example for (division + addition):
    Problem: "A technician splits 120 power cells equally among 6 shield generators. If she then adds 15 more cells to one generator, how many cells does that one have?"
    step1: "120 / 6"
    step1_answer: 20
    step2: "20 + 15"
    answer: 35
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
