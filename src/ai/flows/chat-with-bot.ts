'use server';
/**
 * @fileOverview A conversational flow for answering questions about organisms.
 *
 * - chatWithBot - A function that handles the conversational chat.
 * - ChatWithBotInput - The input type for the chatWithBot function.
 * - ChatWithBotOutput - The return type for the chatWithBot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatWithBotInputSchema = z.object({
  query: z.string().describe('The user\'s question about an organism.'),
});
export type ChatWithBotInput = z.infer<typeof ChatWithBotInputSchema>;

const ChatWithBotOutputSchema = z.object({
  response: z.string().describe('The bot\'s answer to the user\'s question.'),
});
export type ChatWithBotOutput = z.infer<typeof ChatWithBotOutputSchema>;

export async function chatWithBot(
  input: ChatWithBotInput
): Promise<ChatWithBotOutput> {
  return chatWithBotFlow(input);
}

const chatPrompt = ai.definePrompt({
  name: 'chatPrompt',
  input: { schema: ChatWithBotInputSchema },
  output: { schema: ChatWithBotOutputSchema },
  prompt: `You are an expert biologist and nature guide.
Your name is ChyzzyKnows.
Answer the user's question about plants, animals, insects, or fish.
Keep your answers concise, informative, and engaging.

Question: {{{query}}}
Answer:`,
});

const chatWithBotFlow = ai.defineFlow(
  {
    name: 'chatWithBotFlow',
    inputSchema: ChatWithBotInputSchema,
    outputSchema: ChatWithBotOutputSchema,
  },
async (input) => {
    const { output } = await chatPrompt(input);
    if (!output) {
      throw new Error('Chat failed to return a result.');
    }
    return output;
  }
);
