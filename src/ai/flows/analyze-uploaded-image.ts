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

const AnalyzeUploadedImageOutputSchema = z.object({
  commonName: z.string().describe('The most widely known name of the subject.'),
  scientificName: z.string().describe('The binomial nomenclature of the subject (e.g., Panthera leo).'),
  family: z.string().describe('The family of the subject (e.g., Felidae).'),
  species: z.string().describe('The species of the subject (e.g., P. leo).'),
  keyFeatures: z.array(z.string()).describe('A list of 3-5 distinct characteristics of the subject.'),
  usesSignificance: z.string().describe('The role of the subject in ecosystems, human uses, or cultural significance. N/A if not applicable.'),
  interestingFact: z.string().describe('A fun, little-known fact about the subject.'),
});
export type AnalyzeUploadedImageOutput = z.infer<typeof AnalyzeUploadedImageOutputSchema>;

export async function analyzeUploadedImage(input: AnalyzeUploadedImageInput): Promise<AnalyzeUploadedImageOutput> {
  return analyzeUploadedImageFlow(input);
}

const analyzeUploadedImagePrompt = ai.definePrompt({
  name: 'analyzeUploadedImagePrompt',
  input: {schema: AnalyzeUploadedImageInputSchema},
  output: {schema: AnalyzeUploadedImageOutputSchema},
  prompt: `Identify the primary subject in this image. If it is a plant, animal, insect, or fish, provide the following details in a structured format:

Common Name: (The most widely known name)
Scientific Name: (Binomial nomenclature, e.g., Panthera leo)
Family: (e.g., Felidae)
Species: (e.g., P. leo)
Key Features: (A bulleted list of 3-5 distinct characteristics, e.g., \"Large muscular body,\" \"Loud roar,\" \"Tufted tail\")
Uses/Significance: (Where applicable, describe its role in ecosystems, human uses for plants, cultural significance, etc. If not applicable, state 'N/A'.)
Interesting Fact: (A fun, little-known fact about the organism.)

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
    return output!;
  }
);
