'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import Image from 'next/image';
import { Bot, Loader2, Send, User, UploadCloud } from 'lucide-react';
import type { Message } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { analyzeImageAction, chatWithBotAction, readAloudAction } from '@/app/actions';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AnalysisCard } from '@/components/analysis-card';
import type { AnalyzeUploadedImageOutput } from '@/ai/flows/analyze-uploaded-image';
import { ImageUploader } from '@/components/image-uploader';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      type: 'bot',
      content:
        "Hello! I'm ChyzzyKnows. Upload an image of a plant, animal, or insect, and I'll tell you about it. You can also ask me questions!",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
          top: scrollAreaRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageUpload = async (file: File) => {
    if (isLoading) return;
    setIsLoading(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUri = e.target?.result as string;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        type: 'user',
        content: dataUri,
      };
      const loadingMessage: Message = {
        id: crypto.randomUUID(),
        type: 'loading',
      };

      setMessages((prev) => [...prev, userMessage, loadingMessage]);

      try {
        const result = await analyzeImageAction({ imageDataUri: dataUri });
        const botMessageId = crypto.randomUUID();
        const botMessage: Message = {
          id: botMessageId,
          type: 'bot',
          content: result.analysis,
        };
        setMessages((prev) => [...prev.slice(0, -1), botMessage]);

        const textToRead = createTextToRead(result.analysis);
        const { audioDataUri } = await readAloudAction({ textToRead });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId ? { ...m, audioDataUri, audioPlaying: true } : m
          )
        );
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Analysis Failed',
          description:
            'There was an error analyzing your image. Please try again.',
        });
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const query = inputValue.trim();
    if (!query || isLoading) return;

    setIsLoading(true);
    setInputValue('');

    const userMessage: Message = {
      id: crypto.randomUUID(),
      type: 'user',
      content: query,
    };
    const loadingMessage: Message = {
      id: crypto.randomUUID(),
      type: 'loading',
    };

    setMessages((prev) => [...prev, userMessage, loadingMessage]);

    try {
      // Create history for the AI
      const history = messages
        .filter((m) => m.type !== 'loading' && m.id !== 'init')
        .map((m) => {
          if (m.type === 'user') {
            const content = m.content.startsWith('data:image')
              ? [{ media: { url: m.content } }]
              : [{ text: m.content }];
            return { role: 'user' as const, content };
          }
          if (m.type === 'bot') {
            const text =
              typeof m.content === 'string'
                ? m.content
                : `This is my analysis of the previous image: ${JSON.stringify(m.content)}`;
            return { role: 'model' as const, content: [{ text }] };
          }
          return null;
        })
        .filter(Boolean) as { role: 'user' | 'model'; content: any[] }[];


      const { response } = await chatWithBotAction({ history, query });
      const botMessageId = crypto.randomUUID();

      const botMessage: Message = {
        id: botMessageId,
        type: 'bot',
        content: response,
      };
      setMessages((prev) => [...prev.slice(0, -1), botMessage]);

      const { audioDataUri } = await readAloudAction({ textToRead: response });
      setMessages((prev) =>
        prev.map((m) => (m.id === botMessageId ? { ...m, audioDataUri, audioPlaying: true } : m))
      );
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Chat Failed',
        description:
          'There was an error getting a response. Please try again.',
      });
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <header className="border-b bg-card p-4 shadow-sm">
        <h1 className="text-center text-2xl font-bold tracking-tight text-primary">
          ChyzzyKnows
        </h1>
      </header>

      <ImageUploader onImageSelect={handleImageUpload} disabled={isLoading}>
        {(isDragActive) => (
          <main className="flex-1 overflow-hidden">
             {isDragActive && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-4 rounded-lg border-2 border-dashed border-primary p-12">
                    <UploadCloud className="h-16 w-16 text-primary" />
                    <p className="text-2xl font-semibold text-primary">Drop image to analyze</p>
                  </div>
                </div>
              )}
            <ScrollArea className="h-full" ref={scrollAreaRef}>
              <div className="mx-auto max-w-4xl p-4 md:p-8">
                <div className="space-y-8">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex items-start gap-4 ${
                        message.type === 'user' ? 'justify-end' : ''
                      }`}
                    >
                      {message.type !== 'user' && (
                        <Avatar className="h-9 w-9 border">
                          <AvatarFallback>
                            <Bot className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                      )}

                      <div
                        className={`max-w-md rounded-xl px-4 py-3 shadow-md ${
                          message.type === 'user'
                            ? 'rounded-br-none bg-primary text-primary-foreground'
                            : 'rounded-bl-none bg-card'
                        }`}
                      >
                        {message.type === 'loading' && (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Thinking...</span>
                          </div>
                        )}
                        {message.type === 'user' &&
                          (message.content.startsWith('data:image') ? (
                            <Image
                              src={message.content}
                              alt="User upload"
                              width={200}
                              height={200}
                              className="rounded-lg"
                              data-ai-hint="user upload"
                            />
                          ) : (
                            <p>{message.content}</p>
                          ))}
                        {message.type === 'bot' && (
                          <>
                            {typeof message.content === 'string' ? (
                              <>
                               <p>{message.content}</p>
                               {message.audioDataUri && message.audioPlaying && <audio src={message.audioDataUri} autoPlay className="hidden" onEnded={() => setMessages(prev => prev.map(m => m.id === message.id ? {...m, audioPlaying: false} : m))} />}
                              </>
                            ) : (
                              <AnalysisCard
                                analysis={
                                  message.content as AnalyzeUploadedImageOutput['analysis']
                                }
                                audioDataUri={message.audioDataUri}
                                audioPlaying={message.audioPlaying}
                                onAudioEnd={() => setMessages(prev => prev.map(m => m.id === message.id ? {...m, audioPlaying: false} : m))}
                              />
                            )}
                          </>
                        )}
                      </div>

                      {message.type === 'user' && (
                        <Avatar className="h-9 w-9 border">
                          <AvatarFallback>
                            <User className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </main>
        )}
      </ImageUploader>

      <footer className="border-t bg-background p-4">
        <div className="mx-auto max-w-4xl">
          <div className="relative">
            <form onSubmit={handleSubmit}>
              <Textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Upload an image or ask a question..."
                className="resize-none rounded-full border-2 border-border bg-card pr-32"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e as unknown as FormEvent<HTMLFormElement>);
                  }
                }}
                disabled={isLoading}
              />
              <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
                 <ImageUploader onImageSelect={handleImageUpload} disabled={isLoading}>
                    {(isDragActive) => (
                        <UploadCloud className="h-5 w-5 text-muted-foreground transition-colors hover:text-primary" />
                    )}
                 </ImageUploader>
                <Button type="submit" size="icon" disabled={isLoading || !inputValue.trim()} className="h-8 w-8 rounded-full">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
}


function createTextToRead(analysis: AnalyzeUploadedImageOutput['analysis']) {
  let text = `It looks like you've found a ${analysis.commonName}. `;
  if ('scientificName' in analysis) {
    text += `Its scientific name is ${analysis.scientificName}. `;
  }
  text += `Here are some key features: ${analysis.keyFeatures.join(', ')}. `;
  if ('usesSignificance' in analysis && analysis.usesSignificance !== 'N/A') {
    text += `Uses and Significance: ${analysis.usesSignificance}. `;
  }
  text += `Here is an interesting fact: ${analysis.interestingFact}.`;
  return text;
}