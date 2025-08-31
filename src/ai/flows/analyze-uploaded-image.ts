'use server';

/**
 * @fileOverview Image analysis flow that identifies the subject of an uploaded image and provides detailed information.
 *
 * - analyzeUploadedImage - A function that handles the image analysis process.
 * - AnalyzeUploadedImageInput - The input type for the analyzeUploadedImage function.
 * - AnalyzeUploadedImageOutput - The return type for the analyzeUploadedImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUploadedImageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of a subject, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeUploadedImageInput = z.infer<typeof AnalyzeUploadedImageInputSchema>;

const OrganismSchema = z.object({
  subjectType: z.literal('organism').describe('The type of subject identified.'),
  commonName: z.string().describe('The most widely known name of the subject.'),
  scientificName: z.string().describe('The binomial nomenclature of the subject (e.g., Panthera leo).'),
  family: z.string().describe('The family of the subject (e.g., Felidae).'),
  species: z.string().describe('The species of the subject (e.g., P. leo).'),
  keyFeatures: z.array(z.string()).describe('A list of 3-5 distinct characteristics of the subject.'),
  usesSignificance: z.string().describe('The role of the subject in ecosystems, human uses, or cultural significance. N/A if not applicable.'),
  interestingFact: z.string().describe('A fun, little-known fact about the subject.'),
});

const CarSchema = z.object({
  subjectType: z.literal('car').describe('The type of subject identified.'),
  commonName: z.string().describe('The make and model of the car (e.g., Ford Mustang).'),
  keyFeatures: z.array(z.string()).describe('A list of 3-5 distinct characteristics of the car.'),
  interestingFact: z.string().describe('A fun, little-known fact about the car.'),
});

const HumanSchema = z.object({
  subjectType: z.literal('human').describe('The type of subject identified.'),
  commonName: z.literal('Human').describe('The common name for the subject.'),
  keyFeatures: z.array(z.string()).describe('A list of 3-5 general observations about the person or people in the image (e.g., "Wearing a hat", "Smiling"). Do not guess names or identities.'),
  interestingFact: z.string().describe('A general interesting fact about humans.'),
});

const OtherSchema = z.object({
  subjectType: z.literal('other').describe('The type of subject identified.'),
  commonName: z.string().describe('A name or description of the subject.'),
  keyFeatures: z.array(z.string()).describe('A list of 3-5 distinct characteristics of the subject.'),
  interestingFact: z.string().describe('An interesting fact about the subject.'),
});

const AnalyzeUploadedImageOutputSchema = z.object({
  analysis: z.union([OrganismSchema, CarSchema, HumanSchema, OtherSchema])
});
export type AnalyzeUploadedImageOutput = z.infer<typeof AnalyzeUploadedImageOutputSchema>;

export async function analyzeUploadedImage(input: AnalyzeUploadedImageInput): Promise<AnalyzeUploadedImageOutput> {
  return analyzeUploadedImageFlow(input);
}

const analyzeUploadedImagePrompt = ai.definePrompt({
  name: 'analyzeUploadedImagePrompt',
  input: {schema: AnalyzeUploadedImageInputSchema},
  output: {schema: AnalyzeUploadedImageOutputSchema},
  prompt: `You are an expert at identifying subjects in an image. Your task is to analyze the provided image and determine the primary subject.

Based on the subject, you will format your response into one of the following categories: 'organism' (for plants, animals, insects, fish, etc.), 'car', 'human', or 'other'.

- If the subject is an 'organism', you MUST provide its commonName, scientificName, family, species, a list of 3-5 keyFeatures, its usesSignificance, and one interestingFact.
- If the subject is a 'car', you MUST identify its make and model as the commonName, provide 3-5 keyFeatures, and one interestingFact.
- If the subject is a 'human', you MUST use "Human" as the commonName, list 3-5 general and respectful observations as keyFeatures (e.g., "wearing glasses," "smiling"), and provide a general interestingFact about humans. Do not attempt to identify, name, or make assumptions about the person.
- If the subject does not fit into the above categories, you MUST classify it as 'other' and provide a descriptive commonName, 3-5 keyFeatures, and an interestingFact.

Analyze the following image:
Image: {{media url=imageDataUri}}`,
});

const analyzeUploadedImageFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedImageFlow',
    inputSchema: AnalyzeUploadedImageInputSchema,
    outputSchema: AnalyzeUploadedImageOutputSchema,
  },
  async input => {
    const {output} = await analyzeUploadedImagePrompt(input);
    if (!output) {
      throw new Error('Analysis returned no output.');
    }
    return output;
  }
);
