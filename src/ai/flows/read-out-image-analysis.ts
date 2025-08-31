'use server';
/**
 * @fileOverview Reads out the image analysis information using Text-to-Speech.
 *
 * - readOutImageAnalysis - A function that reads out the image analysis information.
 * - ReadOutImageAnalysisInput - The input type for the readOutImageAnalysis function.
 * - ReadOutImageAnalysisOutput - The return type for the readOutImageAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const ReadOutImageAnalysisInputSchema = z.object({
  textToRead: z.string().describe('The text to be read out.'),
});
export type ReadOutImageAnalysisInput = z.infer<typeof ReadOutImageAnalysisInputSchema>;

const ReadOutImageAnalysisOutputSchema = z.object({
  audioDataUri: z.string().describe('The audio data URI of the spoken text.'),
});
export type ReadOutImageAnalysisOutput = z.infer<typeof ReadOutImageAnalysisOutputSchema>;

export async function readOutImageAnalysis(input: ReadOutImageAnalysisInput): Promise<ReadOutImageAnalysisOutput> {
  return readOutImageAnalysisFlow(input);
}

const readOutImageAnalysisFlow = ai.defineFlow(
  {
    name: 'readOutImageAnalysisFlow',
    inputSchema: ReadOutImageAnalysisInputSchema,
    outputSchema: ReadOutImageAnalysisOutputSchema,
  },
  async (input) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: input.textToRead,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      audioDataUri: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
