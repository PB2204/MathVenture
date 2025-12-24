'use client';

import { config } from 'dotenv';
config();

import '@/ai/flows/generate-lesson-summary.ts';
import '@/ai/flows/get-hint-from-cyber-bot.ts';
import '@/ai/flows/generate-word-problem.ts';
import '@/ai/flows/generate-two-step-word-problem.ts';
import '@/ai/flows/generate-division-word-problem.ts';
