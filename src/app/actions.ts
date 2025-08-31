'use server';

import {
  analyzeUploadedImage,
  type AnalyzeUploadedImageInput,
  type AnalyzeUploadedImageOutput,
} from '@/ai/flows/analyze-uploaded-image';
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
