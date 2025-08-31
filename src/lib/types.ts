import type { AnalyzeUploadedImageOutput } from '@/ai/flows/analyze-uploaded-image';

export type UserMessage = {
  id: string;
  type: 'user';
  content: string; // Image data URI
};

export type BotMessage = {
  id: string;
  type: 'bot';
  content: AnalyzeUploadedImageOutput['analysis'] | string; // Analysis object or a simple string
};

export type LoadingMessage = {
  id: string;
  type: 'loading';
};

export type Message = UserMessage | BotMessage | LoadingMessage;
