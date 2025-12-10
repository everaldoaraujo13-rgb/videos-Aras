export type AspectRatio = '16:9' | '9:16';

export interface VideoGenerationState {
  status: 'idle' | 'generating' | 'downloading' | 'completed' | 'error';
  videoUrl: string | null;
  error: string | null;
  progressMessage?: string;
}

export interface VideoConfig {
  prompt: string;
  aspectRatio: AspectRatio;
}
