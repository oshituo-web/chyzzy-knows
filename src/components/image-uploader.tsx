'use client';

import { useRef, type DragEvent, type ChangeEvent, type ReactNode, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  disabled?: boolean;
  children: (isDragActive: boolean) => ReactNode;
  className?: string;
}

const SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];

export function ImageUploader({ onImageSelect, disabled, children, className }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [isDragActive, setIsDragActive] = useState(false);

  const handleFileValidation = (file: File): boolean => {
    if (!SUPPORTED_FORMATS.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Unsupported File Type',
        description: 'Please upload a JPEG, PNG, or WEBP image.',
      });
      return false;
    }
    return true;
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file && handleFileValidation(file)) {
      onImageSelect(file);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && handleFileValidation(file)) {
      onImageSelect(file);
    }
    // Reset file input to allow uploading the same file again
    if(e.target) {
        e.target.value = '';
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      className={cn('relative', {'cursor-pointer': !isDragActive}, className)}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept={SUPPORTED_FORMATS.join(',')}
        disabled={disabled}
      />
      {children(isDragActive)}
    </div>
  );
}