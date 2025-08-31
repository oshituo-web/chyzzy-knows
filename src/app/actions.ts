'use server';

import {
  analyzeUploadedImage,
  type AnalyzeUploadedImageInput,
  type AnalyzeUploadedImageOutput,
} from '@/ai/flows/analyze-uploaded-image';
import {
  chatWithBot,
  type ChatWithBotInput,
  type ChatWithBotOutput,
} from '@/ai/flows/chat-with-bot';
import {
  readOutImageAnalysis,
  type ReadOutImageAnalysisInput,
  type ReadOutImageAnalysisOutput,
} from '@/ai/flows/read-out-image-analysis';
import { z } from 'zod';

const analyzeImageSchema = z.object({
  imageDataUri: z.string().startsWith('data:image/'),
});

export async function analyzeImageAction(
  input: AnalyzeUploadedImageInput
): Promise<AnalyzeUploadedImageOutput> {
  const validatedInput = analyzeImageSchema.safeParse(input);
  if (!validatedInput.success) {
    throw new Error('Invalid input for image analysis.');
  }

  try {
    const output = await analyzeUploadedImage(validatedInput.data);
    return output;
  } catch (error) {
    console.error('Error in analyzeImageAction:', error);
    throw new Error('Failed to analyze the image. Please try again.');
  }
}

const readAloudSchema = z.object({
  textToRead: z.string().min(1),
});

export async function readAloudAction(
  input: ReadOutImageAnalysisInput
): Promise<ReadOutImageAnalysisOutput> {
  const validatedInput = readAloudSchema.safeParse(input);
  if (!validatedInput.success) {
    throw new Error('Invalid input for text-to-speech.');
  }

  try {
    const output = await readOutImageAnalysis(validatedInput.data);
    return output;
  } catch (error) {
    console.error('Error in readAloudAction:', error);
    throw new Error('Failed to generate audio. Please try again.');
  }
}

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.array(
    z.object({
      text: z.string().optional(),
      media: z.object({ url: z.string() }).optional(),
    })
  ),
});


const chatSchema = z.object({
  history: z.array(ChatMessageSchema).optional(),
  query: z.string().min(1),
});

export async function chatWithBotAction(
  input: ChatWithBotInput
): Promise<ChatWithBotOutput> {
  const validatedInput = chatSchema.safeParse(input);
  if (!validatedInput.success) {
    throw new Error('Invalid input for chat.');
  }

  try {
    const output = await chatWithBot(validatedInput.data);
    return output;
  } catch (error) {
    console.error('Error in chatWithBotAction:', error);
    throw new Error('Failed to get a response from the bot.');
  }
}
