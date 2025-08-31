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
import { MessageData } from 'genkit';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.array(
    z.object({
      text: z.string().optional(),
      media: z.object({ url: z.string() }).optional(),
    })
  ),
});

const ChatWithBotInputSchema = z.object({
  history: z
    .array(ChatMessageSchema)
    .optional()
    .describe('The chat history.'),
  query: z.string().describe("The user's question about an organism."),
});
export type ChatWithBotInput = z.infer<typeof ChatWithBotInputSchema>;

const ChatWithBotOutputSchema = z.object({
  response: z.string().describe("The bot's answer to the user's question."),
});
export type ChatWithBotOutput = z.infer<typeof ChatWithBotOutputSchema>;

export async function chatWithBot(
  input: ChatWithBotInput
): Promise<ChatWithBotOutput> {
  return chatWithBotFlow(input);
}

const chatWithBotFlow = ai.defineFlow(
  {
    name: 'chatWithBotFlow',
    inputSchema: ChatWithBotInputSchema,
    outputSchema: ChatWithBotOutputSchema,
  },
  async (input) => {
    const { history, query } = input;

    // Convert our simplified history format to what Genkit expects for `generate`.
    const genkitHistory = (history || []).map((message) => ({
      role: message.role,
      content: message.content,
    }));

    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      prompt: query,
      history: genkitHistory as MessageData[],
      system: `You are an expert biologist and nature guide.
Your name is ChyzzyKnows.
Answer the user's question about plants, animals, insects, or fish.
You can see the history of the conversation, including images the user has uploaded and the analysis you have provided. Use that context to answer follow-up questions.
If you are asked a question about a previous image, use the information from the history to answer.
Keep your answers concise, informative, and engaging.`,
      output: {
        schema: ChatWithBotOutputSchema,
      },
    });

    if (!output) {
      throw new Error('Chat failed to return a result.');
    }
    return output;
  }
);