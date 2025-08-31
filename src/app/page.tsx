'use client';

import { useState, useRef, useEffect, type ChangeEvent } from 'react';
import Image from 'next/image';
import { Bot, Loader2, User } from 'lucide-react';
import type { Message } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { analyzeImageAction } from '@/app/actions';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { AnalysisCard } from '@/components/analysis-card';
import type { AnalyzeUploadedImageOutput } from '@/ai/flows/analyze-uploaded-image';
import { ImageUploader } from '@/components/image-uploader';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      type: 'bot',
      content:
        "Hello! I'm ChyzzyKnows. Upload an image of a plant, animal, or insect, and I'll tell you about it.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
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
        const botMessage: Message = {
          id: crypto.randomUUID(),
          type: 'bot',
          content: result.analysis,
        };
        setMessages((prev) => [...prev.slice(0, -1), botMessage]);
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Analysis Failed',
          description:
            'There was an error analyzing your image. Please try again.',
        });
        setMessages((prev) => prev.slice(0, -1)); // Remove loading indicator
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex h-screen flex-col">
      <header className="border-b bg-card p-4 shadow-sm">
        <h1 className="text-center text-2xl font-bold tracking-tight text-primary">
          ChyzzyKnows
        </h1>
      </header>

      <main className="flex-1 overflow-hidden">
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
                    className={`max-w-md rounded-xl px-4 py-3 ${
                      message.type === 'user'
                        ? 'rounded-br-none bg-primary text-primary-foreground'
                        : 'rounded-bl-none bg-card'
                    }`}
                  >
                    {message.type === 'loading' && (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Analyzing...</span>
                      </div>
                    )}
                    {message.type === 'user' && (
                      <Image
                        src={message.content}
                        alt="User upload"
                        width={200}
                        height={200}
                        className="rounded-lg"
                        data-ai-hint="user upload"
                      />
                    )}
                    {message.type === 'bot' && (
                      <>
                        {typeof message.content === 'string' ? (
                          <p>{message.content}</p>
                        ) : (
                          <AnalysisCard
                            analysis={
                              message.content as AnalyzeUploadedImageOutput['analysis']
                            }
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

      <footer className="border-t bg-card p-4">
        <div className="mx-auto max-w-4xl">
          <ImageUploader onImageSelect={handleImageUpload} disabled={isLoading} />
        </div>
      </footer>
    </div>
  );
}
