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
  commonName: z.string().describe('The most widely known name of the subject.'),
  scientificName: z.string().describe('The binomial nomenclature of the subject (e.g., Panthera leo).'),
  family: z.string().describe('The family of the subject (e.g., Felidae).'),
  species: z.string().describe('The species of the subject (e.g., P. leo).'),
  keyFeatures: z.array(z.string()).describe('A list of 3-5 distinct characteristics of the subject.'),
  usesSignificance: z.string().describe("The role of the subject in ecosystems, human uses, or cultural significance. Should be 'N/A' if not applicable."),
  interestingFact: z.string().describe('A fun, little-known fact about the subject.'),
});

const OtherSubjectSchema = z.object({
    commonName: z.string().describe('A name or description of the subject.'),
    keyFeatures: z.array(z.string()).describe('A list of 3-5 distinct characteristics of the subject.'),
    interestingFact: z.string().describe('An interesting fact about the subject.'),
});

const AnalyzeUploadedImageOutputSchema = z.object({
  analysis: z.union([OrganismSchema, OtherSubjectSchema])
});
export type AnalyzeUploadedImageOutput = z.infer<typeof AnalyzeUploadedImageOutputSchema>;

export async function analyzeUploadedImage(input: AnalyzeUploadedImageInput): Promise<AnalyzeUploadedImageOutput> {
  return analyzeUploadedImageFlow(input);
}

const analysisPrompt = ai.definePrompt({
  name: 'analysisPrompt',
  input: { schema: AnalyzeUploadedImageInputSchema },
  output: { schema: AnalyzeUploadedImageOutputSchema },
  prompt: `You are an expert at identifying the primary subject in an image. Analyze the provided image.

If the primary subject is a plant, animal, insect, or fish, you MUST provide its commonName, scientificName, family, species, a list of 3-5 keyFeatures, its usesSignificance ('N/A' if not applicable), and one interestingFact.

If the subject is anything else, you MUST provide a descriptive commonName, 3-5 keyFeatures, and an interestingFact.

Analyze the following image:
Image: {{media url=imageDataUri}}`,
});


const analyzeUploadedImageFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedImageFlow',
    inputSchema: AnalyzeUploadedImageInputSchema,
    outputSchema: AnalyzeUploadedImageOutputSchema,
  },
  async (input) => {
    const { output } = await analysisPrompt(input);
    if (!output) {
      throw new Error('Analysis failed to return a result.');
    }
    return output;
  }
);
