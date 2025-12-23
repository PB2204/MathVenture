'use server';
/**
 * @fileOverview An AI agent that provides hints and guidance to students based on their current progress in a lesson.
 *
 * - getHintFromCyberBot - A function that retrieves relevant hints for a given lesson state.
 * - GetHintFromCyberBotInput - The input type for the getHintFromCyberBot function.
 * - GetHintFromCyberBotOutput - The return type for the getHintFromCyberBot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetHintFromCyberBotInputSchema = z.object({
  lessonName: z.string().describe('The name of the current lesson.'),
  studentProgress: z.string().describe('A description of the student\'s current progress in the lesson.'),
});
export type GetHintFromCyberBotInput = z.infer<typeof GetHintFromCyberBotInputSchema>;

const GetHintFromCyberBotOutputSchema = z.object({
  hint: z.string().describe('A hint or guidance message tailored to the student\'s progress.'),
});
export type GetHintFromCyberBotOutput = z.infer<typeof GetHintFromCyberBotOutputSchema>;

export async function getHintFromCyberBot(input: GetHintFromCyberBotInput): Promise<GetHintFromCyberBotOutput> {
  return getHintFromCyberBotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getHintFromCyberBotPrompt',
  input: {schema: GetHintFromCyberBotInputSchema},
  output: {schema: GetHintFromCyberBotOutputSchema},
  prompt: `You are a Cyber-Bot, a helpful AI assistant in a math learning application. Your task is to provide hints and guidance to students based on their current progress in the lesson.

  The student is currently in the "{{lessonName}}" lesson and their progress can be described as follows: "{{{studentProgress}}}".

  Based on this information, provide a relevant and helpful hint to guide the student forward. Be concise and encouraging. Format the output as a helpful hint. Do not include any introductory or concluding phrases. Just the hint itself.
  `,
});

const getHintFromCyberBotFlow = ai.defineFlow(
  {
    name: 'getHintFromCyberBotFlow',
    inputSchema: GetHintFromCyberBotInputSchema,
    outputSchema: GetHintFromCyberBotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
