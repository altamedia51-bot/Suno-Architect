import { SongOptions, GeneratedContent } from "../types";

export const analyzeAudioConfig = async (audioBase64: string): Promise<Partial<SongOptions> & { originalLyrics?: string }> => {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64 })
  });
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || 'Failed to analyze audio');
  }
  
  return response.json();
};

export const analyzeAndGenerate = async (
  options: SongOptions,
  audioBase64: string | null,
  originalLyrics?: string | null
): Promise<GeneratedContent> => {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ options, audioBase64, originalLyrics })
  });
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || 'Failed to generate blueprint');
  }
  
  return response.json();
};
