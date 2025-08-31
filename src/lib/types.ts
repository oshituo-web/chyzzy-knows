import type { AnalyzeUploadedImageOutput } from '@/ai/flows/analyze-uploaded-image';

export type UserMessage = {
  id: string;
  type: 'user';
  content: string; // Image data URI or text query
};

export type BotMessage = {
  id: string;
  type: 'bot';
  content: AnalyzeUploadedImageOutput['analysis'] | string; // Analysis object or a simple string
  audioDataUri?: string; // Optional audio data for TTS
  audioPlaying?: boolean;
};

export type LoadingMessage = {
  id: string;
  type: 'loading';
};

export type Message = UserMessage | BotMessage | LoadingMessage;