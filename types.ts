
export interface SongOptions {
  genre: string;
  tempo: number;
  vocal: 'Male' | 'Female' | 'Mixed';
  vocalPitch: number;
  language: 'English' | 'Indonesian' | 'Arabic' | 'Hindi' | 'Banyuwangi' | 'Javanese';
  goldenRatio: boolean;
  catchyLyrics: boolean;
  humanize: boolean; // Adds [breath], [sigh], etc.
  melodyGuide: boolean; // New: Adds [rising melody], [falling melody], etc.
  productionQuality: 'Warm Analog' | 'Modern Studio' | 'Live Recording' | 'Lo-fi Organic';
  structure: string;
  mood: string;
  vocalEffects: string[];
}

export interface GeneratedContent {
  title: string;
  style: string;
  lyrics: string;
}

export interface AppState {
  options: SongOptions;
  isAnalyzing: boolean;
  isGenerating: boolean;
  isLiveMonitoring: boolean;
  liveBpm: number;
  audioBase64: string | null;
  fileName: string | null;
  originalLyrics: string | null; // New: Stores transcription from audio
  result: GeneratedContent | null;
  error: string | null;
  user: any | null;
  savedPrompts: any[];
  isSaving: boolean;
}
