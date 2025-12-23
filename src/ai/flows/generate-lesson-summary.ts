'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a summary of a completed lesson.
 *
 * The flow takes lesson content as input and uses an AI model to generate a concise summary of the key concepts.
 *
 * @exports generateLessonSummary - The main function to generate the lesson summary.
 * @exports GenerateLessonSummaryInput - The input type for the generateLessonSummary function.
 * @exports GenerateLessonSummaryOutput - The output type for the generateLessonSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLessonSummaryInputSchema = z.object({
  lessonContent: z.string().describe('The content of the completed lesson.'),
});
export type GenerateLessonSummaryInput = z.infer<typeof GenerateLessonSummaryInputSchema>;

const GenerateLessonSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the key concepts from the lesson.'),
});
export type GenerateLessonSummaryOutput = z.infer<typeof GenerateLessonSummaryOutputSchema>;

export async function generateLessonSummary(input: GenerateLessonSummaryInput): Promise<GenerateLessonSummaryOutput> {
  return generateLessonSummaryFlow(input);
}

const generateLessonSummaryPrompt = ai.definePrompt({
  name: 'generateLessonSummaryPrompt',
  input: {schema: GenerateLessonSummaryInputSchema},
  output: {schema: GenerateLessonSummaryOutputSchema},
  prompt: `Summarize the following lesson content, focusing on the key concepts and takeaways:\n\n{{{lessonContent}}}`,
});

const generateLessonSummaryFlow = ai.defineFlow(
  {
    name: 'generateLessonSummaryFlow',
    inputSchema: GenerateLessonSummaryInputSchema,
    outputSchema: GenerateLessonSummaryOutputSchema,
  },
  async input => {
    const {output} = await generateLessonSummaryPrompt(input);
    return output!;
  }
);
