'use client';

import type { AnalyzeUploadedImageOutput } from '@/ai/flows/analyze-uploaded-image';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

interface AnalysisCardProps {
  analysis: AnalyzeUploadedImageOutput['analysis'];
  audioDataUri?: string;
  audioPlaying?: boolean;
  onAudioEnd?: () => void;
}

export function AnalysisCard({ analysis, audioDataUri, audioPlaying, onAudioEnd }: AnalysisCardProps) {
  return (
    <div className="flex flex-col space-y-3 text-sm">
      {audioDataUri && audioPlaying && <audio src={audioDataUri} autoPlay className="hidden" onEnded={onAudioEnd} />}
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

      {'usesSignificance' in analysis &&
        analysis.usesSignificance &&
        analysis.usesSignificance !== 'N/A' && (
          <>
            <div>
              <h4 className="font-semibold">Uses/Significance:</h4>
              <p className="mt-1 text-muted-foreground">
                {analysis.usesSignificance}
              </p>
            </div>
            <Separator />
          </>
        )}

      <div>
        <h4 className="font-semibold">Interesting Fact:</h4>
        <p className="mt-1 text-muted-foreground">{analysis.interestingFact}</p>
      </div>
    </div>
  );
}