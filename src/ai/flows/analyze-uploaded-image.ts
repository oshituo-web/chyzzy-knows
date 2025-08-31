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

const subjectIdentifierPrompt = ai.definePrompt({
  name: 'subjectIdentifierPrompt',
  input: { schema: AnalyzeUploadedImageInputSchema },
  output: { schema: z.object({ subject: z.enum(['organism', 'car', 'human', 'other']) }) },
  prompt: `You are an expert at identifying the primary subject in an image. Look at the provided image and classify the main subject into one of the following categories: 'organism' (for plants, animals, insects, fish, etc.), 'car', 'human', or 'other'. If a person is clearly the main subject, you MUST classify it as 'human'.

Analyze the following image:
Image: {{media url=imageDataUri}}`
});

const organismAnalysisPrompt = ai.definePrompt({
  name: 'organismAnalysisPrompt',
  input: { schema: AnalyzeUploadedImageInputSchema },
  output: { schema: OrganismSchema },
  prompt: `You are an expert botanist and zoologist. Analyze the provided image of an organism and return the required information.

- You MUST provide its commonName, scientificName, family, species, a list of 3-5 keyFeatures, its usesSignificance, and one interestingFact.

Analyze the following image:
Image: {{media url=imageDataUri}}`
});

const carAnalysisPrompt = ai.definePrompt({
  name: 'carAnalysisPrompt',
  input: { schema: AnalyzeUploadedImageInputSchema },
  output: { schema: CarSchema },
  prompt: `You are a car expert. Analyze the provided image of a car and return the required information.

- You MUST identify its make and model as the commonName, provide 3-5 keyFeatures, and one interestingFact.

Analyze the following image:
Image: {{media url=imageDataUri}}`
});

const humanAnalysisPrompt = ai.definePrompt({
  name: 'humanAnalysisPrompt',
  input: { schema: AnalyzeUploadedImageInputSchema },
  output: { schema: HumanSchema },
  prompt: `You are an expert at observing people. Analyze the provided image of a person or people and return the required information.

- You MUST return general observations as keyFeatures. Do not guess names or identities.
- You MUST return a general interesting fact about humans.
- The commonName MUST be 'Human'.
- The subjectType MUST be 'human'.

Analyze the following image:
Image: {{media url=imageDataUri}}`
});


const otherAnalysisPrompt = ai.definePrompt({
  name: 'otherAnalysisPrompt',
  input: { schema: AnalyzeUploadedImageInputSchema },
  output: { schema: OtherSchema },
  prompt: `You are an expert at identifying random objects. Analyze the provided image and return the required information.

- You MUST provide a descriptive commonName, 3-5 keyFeatures, and an interestingFact.

Analyze the following image:
Image: {{media url=imageDataUri}}`
});


const analyzeUploadedImageFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedImageFlow',
    inputSchema: AnalyzeUploadedImageInputSchema,
    outputSchema: AnalyzeUploadedImageOutputSchema,
  },
  async (input) => {
    const { output: subjectOutput } = await subjectIdentifierPrompt(input);
    if (!subjectOutput) {
      throw new Error('Could not identify the subject type.');
    }

    const { subject } = subjectOutput;
    let analysis;

    try {
      if (subject === 'organism') {
        const { output } = await organismAnalysisPrompt(input);
        analysis = output;
      } else if (subject === 'car') {
        const { output } = await carAnalysisPrompt(input);
        analysis = output;
      } else if (subject === 'human') {
        const { output } = await humanAnalysisPrompt(input);
        analysis = output;
      } else {
        const { output } = await otherAnalysisPrompt(input);
        analysis = output;
      }
    } catch (e) {
      // If a specific analysis fails, fall back to 'other'
      console.error(`Analysis for subject '${subject}' failed, falling back to 'other'.`, e);
      const { output } = await otherAnalysisPrompt(input);
      analysis = output;
    }


    if (!analysis) {
      throw new Error('Analysis returned no output.');
    }

    return { analysis };
  }
);
