'use client';

import type { AnalyzeUploadedImageOutput } from '@/ai/flows/analyze-uploaded-image';
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { readAloudAction } from '@/app/actions';
import { Loader2, Pause, Volume2 } from 'lucide-react';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

interface AnalysisCardProps {
  analysis: AnalyzeUploadedImageOutput['analysis'];
}

const createTextToRead = (analysis: AnalyzeUploadedImageOutput['analysis']) => {
  let text = `It looks like you\'ve found a ${analysis.commonName}. `;
  if ('scientificName' in analysis) {
     text += `Its scientific name is ${analysis.scientificName}. `;
  }
  text += `Here are some key features: ${analysis.keyFeatures.join(', ')}. `;
  if ('usesSignificance' in analysis && analysis.usesSignificance !== 'N/A') {
    text += `Uses and Significance: ${analysis.usesSignificance}. `;
  }
  text += `Here is an interesting fact: ${analysis.interestingFact}.`;
  return text;
};


export function AnalysisCard({ analysis }: AnalysisCardProps) {
  const [isPreparingAudio, setIsPreparingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const textToRead = createTextToRead(analysis);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const handleToggleReadAloud = async () => {
    if (isPlaying) {
      audioRef.current?.pause();
      return;
    }

    if (audioRef.current?.src) {
      audioRef.current.play();
      return;
    }

    setIsPreparingAudio(true);
    try {
      const { audioDataUri } = await readAloudAction({ textToRead });
      if (audioRef.current) {
        audioRef.current.src = audioDataUri;
        audioRef.current.play();
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Text-to-Speech Failed',
        description: 'Could not generate audio. Please try again.',
      });
    } finally {
      setIsPreparingAudio(false);
    }
  };

  return (
    <div className="flex flex-col space-y-3 text-sm">
      <audio ref={audioRef} className="hidden" />
      <p>
        It looks like you've found a{' '}
        <strong className="font-semibold text-primary">
          {analysis.commonName}
        </strong>
        ! Here's what I know:
      </p>
      
      {'scientificName' in analysis && (
         <div className="space-y-2 rounded-lg border bg-background/50 p-3">
         <p>
           <strong className="font-semibold">Scientific Name:</strong>{' '}
           <em className="text-muted-foreground">{analysis.scientificName}</em>
         </p>
         <div className="flex flex-wrap gap-2">
           <Badge variant="secondary">Family: {analysis.family}</Badge>
           <Badge variant="secondary">Species: {analysis.species}</Badge>
         </div>
       </div>
      )}


      <div>
        <h4 className="font-semibold">Key Features:</h4>
        <ul className="mt-1 list-disc list-inside space-y-1 text-muted-foreground">
          {analysis.keyFeatures.map((feature, i) => (
            <li key={i}>{feature}</li>
          ))}
        </ul>
      </div>

      <Separator />
      
      {'usesSignificance' in analysis && analysis.usesSignificance && analysis.usesSignificance !== 'N/A' && (
        <>
          <div>
            <h4 className="font-semibold">Uses/Significance:</h4>
            <p className="mt-1 text-muted-foreground">{analysis.usesSignificance}</p>
          </div>
          <Separator />
        </>
      )}


      <div>
        <h4 className="font-semibold">Interesting Fact:</h4>
        <p className="mt-1 text-muted-foreground">{analysis.interestingFact}</p>
      </div>

      <div className="pt-2">
        <Button onClick={handleToggleReadAloud} size="sm" variant="outline" disabled={isPreparingAudio}>
          {isPreparingAudio ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : isPlaying ? (
            <Pause className="mr-2 h-4 w-4" />
          ) : (
            <Volume2 className="mr-2 h-4 w-4" />
          )}
          {isPreparingAudio ? 'Preparing...' : isPlaying ? 'Pause' : 'Read Aloud'}
        </Button>
      </div>
    </div>
  );
}
