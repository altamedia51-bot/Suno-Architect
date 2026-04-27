
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { 
  Music, 
  Upload, 
  Play, 
  Settings, 
  Sparkles, 
  Copy, 
  Download, 
  RefreshCcw, 
  Trash2,
  AlertCircle,
  Layers,
  Mic2,
  Wand2,
  Heart,
  Frown,
  Zap,
  Coffee,
  Flame,
  CloudRain,
  Edit3,
  Info,
  Waves,
  Activity,
  AudioLines,
  Microscope,
  Cpu,
  Cloud,
  Users,
  Target,
  Radio,
  Power,
  ChevronUp,
  ChevronDown,
  Layout,
  Languages,
  Wind,
  Ghost,
  Smile,
  Moon,
  Sun,
  Star,
  Pause,
  Square,
  Type as TypeIcon,
  Check,
  UserCheck,
  Dna,
  Volume2,
  TrendingUp,
  BookOpen,
  HelpCircle,
  MessageSquare,
  ChevronRight,
  Headphones,
  Disc,
  FileText,
  Save,
  LogIn,
  LogOut,
  FolderOpen
} from 'lucide-react';
import { analyzeAndGenerate, analyzeAudioConfig } from './services/geminiService';
import { SongOptions, GeneratedContent, AppState } from './types';
import { auth } from './services/firebase';
import { savePromptToFirebase, getSavedPrompts, deleteSavedPrompt, SavedPrompt } from './services/db';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';


const GENRE_PRESETS = [
  { name: "Gothic Javanese EDM Metal (Lathi x Evanescence)", bpm: 140 },
  { name: "Gothic Symphonic Metal (Evanescence Style)", bpm: 95 },
  { name: "Symphonic Dangdut Metal (Epic)", bpm: 145 },
  { name: "DJ Breakbeat (Indo Style)", bpm: 130 },
  { name: "DJ Funkot (Non-stop)", bpm: 180 },
  { name: "DJ Slow Bass (Deep House)", bpm: 124 },
  { name: "DJ Remix (Club Energy)", bpm: 128 },
  { name: "Pop Rock / Power Ballad", bpm: 108 },
  { name: "Cinematic Soul Pop", bpm: 92 },
  { name: "Slow Rock Melayu (Cengkok)", bpm: 68 },
  { name: "Pop Minang Emosional", bpm: 72 },
  { name: "Budots + Ska", bpm: 155 },
  { name: "Pop Melayu (Arief Putra Style)", bpm: 70 },
  { name: "Melayu Asli (Tradisional)", bpm: 90 },
  { name: "Dangdut Koplo + Future Bass", bpm: 145 },
  { name: "Indo Pop + City Pop", bpm: 110 },
  { name: "Campursari + Trap", bpm: 130 },
  { name: "Cyberpunk Phonk", bpm: 120 },
  { name: "Ethereal Drum & Bass", bpm: 174 },
  { name: "Lo-Fi Jazz Hop", bpm: 85 },
  { name: "Synthwave Retrowave", bpm: 100 },
  { name: "Heavy Metal + Orchestral", bpm: 150 },
  { name: "K-Pop + Future Bass", bpm: 130 },
  { name: "Afrobeat + Amapiano", bpm: 112 },
  { name: "Trap + Country", bpm: 140 },
  { name: "Glitch Hop", bpm: 105 },
  { name: "Baroque Pop", bpm: 120 },
  { name: "UK Garage + Grime", bpm: 135 },
  { name: "Latin Trap + Reggaeton", bpm: 95 },
  { name: "Dream Pop + Shoegaze", bpm: 115 },
  { name: "Hardstyle + lifestyle", bpm: 165 },
  { name: "Math Rock + Emo", bpm: 140 },
  { name: "Darkwave + Industrial", bpm: 110 },
  { name: "Electro Swing + Dubstep", bpm: 125 },
  { name: "Hyperpop + Bubblegum Bass", bpm: 150 },
  { name: "Ambient + IDM", bpm: 80 }
];

const STRUCTURE_PRESETS = [
  "Intro - Verse - Chorus - Verse - Chorus - Bridge - Chorus - Outro",
  "Intro - Verse - PreChorus - Chorus - Verse - PreChorus - Chorus - Bridge - Chorus - Outro",
  "Verse - Chorus - Verse - Chorus - Solo - Chorus - Outro",
  "Intro - Build-up - Drop - Verse - Chorus - Build-up - Drop - Outro",
  "Verse - Chorus - Verse - Chorus - Outro",
  "Intro - Verse - Hook - Drop - Verse - Hook - Drop - Outro",
  "Intro - Build - Drop - Break - Build - Drop - Outro"
];

const MOOD_PRESETS = [
  { label: "Galau (Heartbreak)", value: "Sangat Sedih, Menyayat Hati, Putus Cinta", icon: CloudRain },
  { label: "Romantis (In Love)", value: "Romantis, Jatuh Cinta, Berbunga-bunga", icon: Heart },
  { label: "Party (Energy)", value: "Pesta, Berenergi, Lantai Dansa, Euforia", icon: Zap },
  { label: "Marah (Angry)", value: "Marah, Kecewa Berat, Agresif", icon: Flame },
  { label: "Santai (Chill)", value: "Santai, Tenang, Damai", icon: Coffee },
  { label: "Gelap (Dark)", value: "Misterius, Gelap, Hampa", icon: Moon },
];

const VOCAL_EFFECTS = [
  { label: "Reverb", value: "Large Hall Reverb", icon: Waves, description: "Adds space and depth, making the voice sound like it's in a large room." },
  { label: "Delay", value: "Syncopated Delay", icon: Activity, description: "Creates rhythmic repetitions of the voice for a modern, textured feel." },
  { label: "Autotune", value: "Pitch Correction", icon: Cpu, description: "Corrects pitch perfectly to be in key, often used for a polished modern sound." },
  { label: "Harmonizer", value: "Multi-part Harmony", icon: AudioLines, description: "Generates additional vocal layers to create a rich choir-like effect." },
  { label: "Echo", value: "Slapback Echo", icon: Microscope, description: "A quick repetition that adds vintage character and vocal presence." },
  { label: "Distortion", value: "Grit and Drive", icon: Flame, description: "Adds grit, warmth, or aggression by overdriving the vocal signal." },
  { label: "Phaser", value: "Swirling Phaser", icon: Cloud, description: "Creates a swirling, sweeping sound for psychedelic or electronic movement." },
  { label: "Chorus", value: "Rich Stereo Chorus", icon: Users, description: "Thickens the voice by layering slightly detuned copies for richness and width." },
];

const VOCAL_PRESETS = [
  { name: "Dramatic Power", effects: ["Large Hall Reverb", "Rich Stereo Chorus", "Multi-part Harmony"], icon: Star },
  { name: "80s Chorus", effects: ["Rich Stereo Chorus", "Large Hall Reverb"], icon: Users },
  { name: "Vintage Delay", effects: ["Slapback Echo", "Syncopated Delay"], icon: Microscope },
  { name: "Modern Tuned", effects: ["Pitch Correction", "Rich Stereo Chorus"], icon: Cpu },
  { name: "Raw Vocal", effects: [], icon: Mic2 }
];

const CUE_CATEGORIES = [
  {
    name: "DJ & Club Performance",
    icon: Disc,
    color: "text-red-400",
    cues: [
      { tag: "[Build-up]", desc: "Increases tension before a drop." },
      { tag: "[The Drop]", desc: "The main energetic climax." },
      { tag: "[Bass Boost]", desc: "Instantly emphasizes low-end energy." },
      { tag: "[Transition]", desc: "Smooth bridge between sections." },
      { tag: "[Airhorn]", desc: "Classic energetic DJ sound effect." }
    ]
  },
  {
    name: "Humanization",
    icon: UserCheck,
    color: "text-blue-400",
    cues: [
      { tag: "[breath]", desc: "Adds a natural inhalation sound." },
      { tag: "[sigh]", desc: "Expresses exhaustion or deep emotion." },
      { tag: "[emotional break]", desc: "Forces a crack or hitch in the voice." },
      { tag: "[chuckle]", desc: "Inserts a brief, light laughter." },
      { tag: "[clears throat]", desc: "Adds a realistic vocal reset." }
    ]
  },
  {
    name: "Melody Guide",
    icon: TrendingUp,
    color: "text-purple-400",
    cues: [
      { tag: "[rising melody]", desc: "Directs pitch to climb higher." },
      { tag: "[falling melody]", desc: "Directs pitch to descend." },
      { tag: "[vocal run]", desc: "Suggests intricate Melismas." },
      { tag: "[high note]", desc: "Targets a peak powerful note." },
      { tag: "[staccato]", desc: "Forces short, detached notes." }
    ]
  },
  {
    name: "Cultural / Specific",
    icon: Zap,
    color: "text-amber-400",
    cues: [
      { tag: "[Cengkok Maut]", desc: "Advanced Melayu ornamentation." },
      { tag: "[Sinden Style]", desc: "Traditional Javanese vocal technique." },
      { tag: "[Kendang Kempul Beat]", desc: "High-energy Banyuwangi rhythm." },
      { tag: "[Pelog Scale]", desc: "Javanese musical scale (heptatonic)." },
      { tag: "[Slendro Scale]", desc: "Javanese musical scale (pentatonic)." }
    ]
  }
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    options: {
      genre: 'Slow Rock Melayu (Cengkok)',
      tempo: 68,
      vocal: 'Male',
      vocalPitch: 0,
      language: 'Indonesian',
      goldenRatio: true,
      catchyLyrics: true,
      humanize: true,
      melodyGuide: true,
      productionQuality: 'Warm Analog',
      structure: "Verse - Chorus - Verse - Chorus - Bridge - Chorus - Outro",
      mood: "Sangat Sedih, Menyayat Hati, Putus Cinta",
      vocalEffects: ["Large Hall Reverb"]
    },
    isAnalyzing: false, 
    isGenerating: false, 
    isLiveMonitoring: false,
    liveBpm: 0,
    audioBase64: null,
    fileName: null,
    originalLyrics: null,
    result: null,
    error: null,
    user: null,
    savedPrompts: [],
    isSaving: false
  });

  const [showSavedList, setShowSavedList] = useState(false);

  // Auth Listener & Initial Fetch
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setState(prev => ({ ...prev, user: currentUser }));
      if (currentUser) {
        const prompts = await getSavedPrompts();
        setState(prev => ({ ...prev, savedPrompts: prompts }));
      } else {
        setState(prev => ({ ...prev, savedPrompts: [] }));
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      if (e.message?.includes('cross-origin')) {
        setState(prev => ({ ...prev, error: "Authentication inside this preview pane is restricted by the browser. Please open the app in a new tab to log in." }));
      } else {
        setState(prev => ({ ...prev, error: e.message || 'Login failed.' }));
      }
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const handleSavePrompt = async () => {
    if (!state.result || !state.user) return;
    setState(prev => ({ ...prev, isSaving: true }));
    try {
      const fullPromptText = `Genre: ${state.options.genre}\nTempo: ${state.options.tempo}\nQuality: ${state.options.productionQuality}\nMood: ${state.options.mood}\nEffects: ${state.options.vocalEffects.join(', ')}`;
      const newPromptId = await savePromptToFirebase({
        title: state.result.title,
        lyrics: state.result.lyrics,
        styleTags: state.result.style, // Suno format Style Tags
        prompt: fullPromptText,
      });
      if (newPromptId) {
        const prompts = await getSavedPrompts();
        setState(prev => ({ ...prev, savedPrompts: prompts, isSaving: false }));
      } else {
        setState(prev => ({ ...prev, isSaving: false }));
      }
    } catch (err: any) {
      setState(prev => ({ ...prev, isSaving: false, error: 'Failed to save prompt.' }));
    }
  };

  // UI State
  const [activeTab, setActiveTab] = useState<'vibe' | 'vocals' | 'arrangement'>('vibe');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [copiedStyle, setCopiedStyle] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [lyricView, setLyricView] = useState<'generated' | 'original'>('generated');
  
  const previewTimerRef = useRef<number | null>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Audio Context Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastPeakTimeRef = useRef<number>(0);
  const bpmIntervalsRef = useRef<number[]>([]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveMonitoring();
      if (previewTimerRef.current) clearInterval(previewTimerRef.current);
    };
  }, []);

  const startLiveMonitoring = async () => {
    setState(prev => ({ ...prev, error: null }));
    
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone API is not supported in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass();
      }

      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      
      const filter = audioContextRef.current.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, audioContextRef.current.currentTime);
      filter.Q.setValueAtTime(1, audioContextRef.current.currentTime);

      source.connect(filter);
      filter.connect(analyserRef.current);
      
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      setState(prev => ({ ...prev, isLiveMonitoring: true }));

      const detectBeat = () => {
        if (!analyserRef.current || !state.isLiveMonitoring) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let lowEnergy = 0;
        for (let i = 0; i < 10; i++) {
          lowEnergy += dataArray[i];
        }
        lowEnergy /= 10;

        const threshold = 180; 
        const now = performance.now();

        if (lowEnergy > threshold && now - lastPeakTimeRef.current > 250) {
          const interval = now - lastPeakTimeRef.current;
          lastPeakTimeRef.current = now;

          if (interval > 300 && interval < 1500) {
            bpmIntervalsRef.current.push(60000 / interval);
            if (bpmIntervalsRef.current.length > 10) bpmIntervalsRef.current.shift();
            
            const avgBpm = Math.round(
              bpmIntervalsRef.current.reduce((a, b) => a + b, 0) / bpmIntervalsRef.current.length
            );
            setState(prev => ({ ...prev, liveBpm: avgBpm }));
          }
        }
        animationFrameRef.current = requestAnimationFrame(detectBeat);
      };

      detectBeat();
    } catch (err: any) {
      console.error("Live BPM Error:", err);
      let errorMessage = "Microphone access failed.";
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = "Microphone permission denied. Please allow microphone access in your browser settings to use the BPM monitor.";
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = "No microphone found. Please connect an audio input device.";
      } else {
        errorMessage = `Live BPM Error: ${err.message || 'Permission denied by system.'}`;
      }
      setState(prev => ({ ...prev, isLiveMonitoring: false, error: errorMessage }));
    }
  };

  const stopLiveMonitoring = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setState(prev => ({ ...prev, isLiveMonitoring: false, liveBpm: 0 }));
    bpmIntervalsRef.current = [];
  };

  // Karaoke Engine Logic
  const lyricLines = useMemo(() => {
    const source = lyricView === 'original' ? state.originalLyrics : state.result?.lyrics;
    if (!source) return [];
    return source.split('\n').filter(line => line.trim() !== '');
  }, [state.result?.lyrics, state.originalLyrics, lyricView]);

  const startPreviewPlayback = () => {
    if (isPlayingPreview) {
      setIsPlayingPreview(false);
      if (previewTimerRef.current) clearInterval(previewTimerRef.current);
      return;
    }

    setIsPlayingPreview(true);
    const lineInterval = (60 / (state.options.tempo || 120)) * 4 * 1000;
    
    previewTimerRef.current = window.setInterval(() => {
      setCurrentLineIndex(prev => {
        const next = prev + 1;
        if (next >= lyricLines.length) {
          stopPreviewPlayback();
          return 0;
        }
        return next;
      });
    }, lineInterval);
  };

  const stopPreviewPlayback = () => {
    setIsPlayingPreview(false);
    setCurrentLineIndex(0);
    if (previewTimerRef.current) clearInterval(previewTimerRef.current);
  };

  useEffect(() => {
    if (isPlayingPreview && lineRefs.current[currentLineIndex]) {
      lineRefs.current[currentLineIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [currentLineIndex, isPlayingPreview]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const audioData = event.target?.result as string;
      setState(prev => ({ ...prev, audioBase64: audioData, fileName: file.name, isAnalyzing: true, originalLyrics: null, error: null }));
      try {
        const detectedConfig = await analyzeAudioConfig(audioData);
        setState(prev => ({
          ...prev,
          isAnalyzing: false,
          originalLyrics: detectedConfig.originalLyrics || null,
          options: {
            ...prev.options,
            genre: detectedConfig.genre || prev.options.genre,
            tempo: detectedConfig.tempo || prev.options.tempo,
            vocal: (detectedConfig.vocal as any) || prev.options.vocal,
            language: (detectedConfig.language as any) || prev.options.language
          }
        }));
        // Auto-switch to original view to show what was found
        if (detectedConfig.originalLyrics) setLyricView('original');
      } catch (err: any) {
        let msg = "Failed to analyze audio.";
        if (err.message) msg += " " + err.message;
        setState(prev => ({ ...prev, isAnalyzing: false, error: msg }));
      }
    };
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    stopPreviewPlayback();
    setLyricView('generated');
    try {
      const result = await analyzeAndGenerate(state.options, state.audioBase64, state.originalLyrics);
      setState(prev => ({ ...prev, result, isGenerating: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isGenerating: false, error: 'Generation failed. Try again.' }));
    }
  };

  const handleCopyStyle = useCallback(() => {
    if (state.result?.style) {
      navigator.clipboard.writeText(state.result.style);
      setCopiedStyle(true);
      setTimeout(() => setCopiedStyle(false), 2000);
    }
  }, [state.result?.style]);

  const getPitchLabel = (val: number) => {
    if (val === 0) return "Natural";
    if (val > 7) return "Very High (Soprano)";
    if (val > 3) return "High";
    if (val < -7) return "Very Deep (Bass)";
    if (val < -3) return "Deep";
    return val > 0 ? "Slightly High" : "Slightly Deep";
  };

  const updateResultTitle = (newTitle: string) => {
    setState(p => p.result ? ({ ...p, result: { ...p.result!, title: newTitle } }) : p);
  };

  const updateResultStyle = (newStyle: string) => {
    setState(p => p.result ? ({ ...p, result: { ...p.result!, style: newStyle } }) : p);
  };

  const updateResultLyrics = (newLyrics: string) => {
    if (lyricView === 'original') {
      setState(p => ({ ...p, originalLyrics: newLyrics }));
    } else {
      setState(p => p.result ? ({ ...p, result: { ...p.result!, lyrics: newLyrics } }) : p);
    }
  };

  const downloadTxt = useCallback(() => {
    if (!state.result) return;
    const { title, style, lyrics } = state.result;
    const text = `TITLE: ${title}\nSTYLE: ${style}\n\nORIGINAL LYRICS:\n${state.originalLyrics || '[None Detected]'}\n\nGENERATED LYRICS:\n${lyrics}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_blueprint.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state.result, state.originalLyrics]);

  const toggleHumanize = () => {
    setState(p => ({
      ...p,
      options: { ...p.options, humanize: !p.options.humanize }
    }));
  };

  const toggleMelodyGuide = () => {
    setState(p => ({
      ...p,
      options: { ...p.options, melodyGuide: !p.options.melodyGuide }
    }));
  };

  const toggleCatchyLyrics = () => {
    setState(p => ({
      ...p,
      options: { ...p.options, catchyLyrics: !p.options.catchyLyrics }
    }));
  };

  const applyVocalPreset = (preset: typeof VOCAL_PRESETS[0]) => {
    setState(p => ({
      ...p,
      options: { ...p.options, vocalEffects: preset.effects }
    }));
  };

  const toggleVocalEffect = (effectValue: string) => {
    setState(p => {
      const current = p.options.vocalEffects;
      const isSelected = current.includes(effectValue);
      const updated = isSelected 
        ? current.filter(e => e !== effectValue)
        : [...current, effectValue];
      return {
        ...p,
        options: { ...p.options, vocalEffects: updated }
      };
    });
  };

  const StructuredLyrics: React.FC<{ content: string; onEdit: (val: string) => void }> = ({ content, onEdit }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(content);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    };
    
    if (isEditing) {
      return (
        <div className="h-full flex flex-col">
          <div className="flex justify-end p-2 border-b border-zinc-800/50 bg-zinc-900/20 gap-4">
            <button onClick={handleCopy} className="text-[10px] font-bold text-zinc-500 hover:text-white flex items-center gap-1">
              {isCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />} 
              {isCopied ? 'COPIED' : 'COPY'}
            </button>
            <button onClick={() => setIsEditing(false)} className="text-[10px] font-bold text-zinc-500 hover:text-white flex items-center gap-1">
              <Check className="w-3 h-3" /> DONE EDITING
            </button>
          </div>
          <textarea
            value={content}
            onChange={(e) => onEdit(e.target.value)}
            className="flex-1 bg-transparent p-6 mono text-zinc-300 text-sm focus:outline-none resize-none custom-scrollbar"
          />
        </div>
      );
    }

    const lines = content.split('\n');
    
    return (
      <div className="h-full overflow-y-auto custom-scrollbar p-6 space-y-2 group/lyrics relative">
        <div className="absolute top-4 right-4 opacity-0 group-hover/lyrics:opacity-100 transition-opacity z-20 flex gap-2">
          <button onClick={handleCopy} className="p-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-400 hover:text-white flex items-center gap-2 text-[10px] font-bold shadow-lg">
            {isCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
            {isCopied ? 'COPIED' : 'COPY'}
          </button>
          <button onClick={() => setIsEditing(true)} className="p-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-400 hover:text-white flex items-center gap-2 text-[10px] font-bold shadow-lg">
            <Edit3 className="w-3 h-3" /> EDIT
          </button>
        </div>
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={idx} className="h-4" />;
          
          // Detect headers [Verse], [Chorus], [Polished Electronic Intro] etc - more loose regex to catch variations
          const isHeader = /^\[.*(Verse|Chorus|Intro|Bridge|Outro|Hook|Drop|Build|Pre-Chorus|Sinden|Cengkok|Melody|Musical).*\]$/i.test(trimmed);
          
          // Detect performance cues [breath], [sigh] etc
          const isCue = /^\[[^\]]+\]$/.test(trimmed) && !isHeader;

          if (isHeader) {
            return (
              <div key={idx} className="mt-8 mb-4">
                <div className="inline-block px-4 py-1.5 bg-blue-600/20 border border-blue-500/30 rounded text-blue-300 font-bold text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                  {trimmed}
                </div>
              </div>
            );
          }

          if (isCue) {
            return (
              <div key={idx} className="my-1">
                <span className="inline-block px-2 py-0.5 bg-amber-600/10 border border-amber-500/20 rounded text-amber-400 font-mono text-[10px] italic">
                  {trimmed}
                </span>
              </div>
            );
          }

          return (
            <div key={idx} className="text-zinc-200 text-lg leading-relaxed font-medium">
              {trimmed.split(/(\[[^\]]+\])/g).map((part, pIdx) => {
                if (part.startsWith('[') && part.endsWith(']')) {
                  return (
                    <span key={pIdx} className="text-amber-500/80 font-mono text-[11px] px-1 bg-zinc-800/50 rounded mx-1 align-middle border border-zinc-700/50">
                      {part}
                    </span>
                  );
                }
                return part;
              })}
            </div>
          );
        })}
        <div className="h-20" /> {/* Spacer */}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row p-4 md:p-8 gap-6 max-w-[1600px] mx-auto">
      <aside className="w-full md:w-96 flex flex-col gap-6 shrink-0 h-fit pb-12">
        <header className="flex flex-col gap-4 mb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center neon-accent shadow-lg shadow-purple-900/50">
                <Music className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400 tracking-tight leading-tight">Suno Architect</h1>
                <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">PRO ENGINE v2.0</p>
              </div>
            </div>
            <div className="flex gap-2">
              {state.user ? (
                <>
                  <button 
                    onClick={() => setShowSavedList(!showSavedList)}
                    className={`p-2 rounded-lg transition-all border ${showSavedList ? 'bg-amber-600/20 text-amber-400 border-amber-500/50' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}
                  >
                    <FolderOpen className="w-4 h-4" />
                  </button>
                  <button onClick={handleLogout} className="p-2 bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-red-400 rounded-lg">
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button onClick={handleLogin} className="p-2 bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-blue-400 rounded-lg">
                  <LogIn className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          
          <button 
            onClick={generate}
            disabled={state.isGenerating}
            className="w-full py-3 mt-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center gap-2 font-bold text-sm shadow-lg disabled:opacity-50 uppercase tracking-widest hover:brightness-110 transition-all font-mono"
          >
            {state.isGenerating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /> GENERATE BLUEPRINT</>}
          </button>
          
          <div className="flex gap-1 bg-zinc-900/80 border border-zinc-800 rounded-xl p-1.5 shadow-inner hidden">
            <button onClick={() => setActiveTab('vibe')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${activeTab === 'vibe' ? 'bg-zinc-800 text-purple-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>VIBE</button>
            <button onClick={() => setActiveTab('vocals')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${activeTab === 'vocals' ? 'bg-zinc-800 text-blue-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>VOCALS</button>
            <button onClick={() => setActiveTab('arrangement')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${activeTab === 'arrangement' ? 'bg-zinc-800 text-amber-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>ARRANGE</button>
          </div>
        </header>

        <div className="flex gap-1 bg-zinc-900/80 border border-zinc-800 rounded-xl p-1.5 shadow-inner">
          <button onClick={() => setActiveTab('vibe')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${activeTab === 'vibe' ? 'bg-zinc-800 text-purple-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>VIBE</button>
          <button onClick={() => setActiveTab('vocals')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${activeTab === 'vocals' ? 'bg-zinc-800 text-blue-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>VOCALS</button>
          <button onClick={() => setActiveTab('arrangement')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${activeTab === 'arrangement' ? 'bg-zinc-800 text-amber-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>ARRANGE</button>
        </div>

        {activeTab === 'vibe' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Upload Area */}
            <section className="canvas-card p-5 rounded-2xl flex flex-col gap-4">
              <div className="flex items-center gap-2 text-zinc-400 font-medium text-xs uppercase tracking-widest">
                <Mic2 className="w-4 h-4 text-purple-400" /> <span>AUDIO REFERENCE</span>
              </div>
              {!state.fileName ? (
                <label className={`border-2 border-dashed border-zinc-700 hover:border-purple-500/50 hover:bg-zinc-800/50 transition-all cursor-pointer rounded-xl p-6 flex flex-col items-center gap-3 group relative overflow-hidden ${state.isAnalyzing ? 'pointer-events-none' : ''}`}>
                  <input type="file" className="hidden" onChange={handleFileUpload} accept="audio/*" />
                  <Upload className="w-6 h-6 text-zinc-400 group-hover:text-purple-400" />
                  <div className="text-center">
                    <p className="text-sm text-zinc-300 font-medium">{state.isAnalyzing ? 'Extracting DNA & Lyrics...' : 'Click to upload reference'}</p>
                  </div>
                </label>
              ) : (
                <div className="flex items-center justify-between p-4 bg-purple-900/20 border border-purple-500/30 rounded-xl relative overflow-hidden group">
                  <div className="flex items-center gap-3 z-10 w-full">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                      <Music className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="flex flex-col truncate flex-1">
                      <span className="text-sm font-bold text-purple-200 truncate">{state.fileName}</span>
                      <span className="text-[10px] text-purple-400 font-mono">DNA Extracted Successfully</span>
                    </div>
                    <button 
                      onClick={(e) => { e.preventDefault(); setState(prev => ({ ...prev, audioBase64: null, fileName: null, originalLyrics: null })); setLyricView('generated'); }}
                      className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                </div>
              )}
            </section>

            {/* Live BPM Monitor */}
            <section className={`canvas-card p-5 rounded-2xl border-l-4 overflow-hidden relative transition-colors ${state.isLiveMonitoring ? 'border-l-green-500' : 'border-l-zinc-800 border-zinc-800/50'}`}>
              <div className="flex items-center justify-between mb-4">
                 <div className="flex items-center gap-2 text-zinc-400 font-medium text-xs uppercase tracking-widest">
                    <Radio className={`w-4 h-4 ${state.isLiveMonitoring ? 'text-green-500 animate-pulse' : 'text-zinc-600'}`} />
                    <span>LIVE PULSE MONITOR</span>
                 </div>
                 <button 
                    onClick={state.isLiveMonitoring ? stopLiveMonitoring : startLiveMonitoring}
                    className={`p-2 rounded-lg transition-all ${state.isLiveMonitoring ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'}`}
                 >
                    <Power className="w-4 h-4" />
                 </button>
              </div>
              <div className="flex items-center justify-center gap-6">
                 <div className="relative">
                    <div className={`w-20 h-20 rounded-full border flex items-center justify-center transition-all duration-300 ${state.isLiveMonitoring ? 'border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'border-zinc-800 bg-zinc-900/50'}`}>
                       {state.isLiveMonitoring && (
                          <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-ping opacity-20" style={{ animationDuration: `${60 / (state.liveBpm || 120)}s` }}></div>
                       )}
                       <span className={`text-3xl font-black ${state.isLiveMonitoring && state.liveBpm > 0 ? 'text-green-400' : 'text-zinc-600'}`}>
                          {state.isLiveMonitoring ? (state.liveBpm || '...') : '--'}
                       </span>
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-zinc-900 px-1 text-[8px] font-bold text-zinc-500 rounded border border-zinc-800">BPM</div>
                 </div>
                 <div className="flex flex-col gap-2 flex-1">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Environmental Feed</p>
                    {state.isLiveMonitoring && state.liveBpm > 0 ? (
                       <button onClick={() => setState(p => ({ ...p, options: { ...p.options, tempo: p.liveBpm }}))} className="text-[10px] font-bold bg-green-500/10 hover:bg-green-500/20 text-green-400 py-1.5 px-2 rounded-lg border border-green-500/30 transition-all flex items-center justify-center gap-1 shadow-sm">
                          <Target className="w-3 h-3" /> APPLY TO PROJECT
                       </button>
                    ) : (
                       <p className="text-[10px] text-zinc-600 italic leading-tight">Click the power button to detect BPM from your microphone.</p>
                    )}
                 </div>
              </div>
            </section>

            <section className="canvas-card p-5 rounded-2xl flex flex-col gap-5">
              <div>
                <label className="text-xs text-zinc-500 block mb-2 uppercase tracking-wider font-bold">Genre & Style</label>
                <select
                  value={GENRE_PRESETS.some(g => g.name === state.options.genre) ? state.options.genre : ""}
                  onChange={(e) => {
                    const preset = GENRE_PRESETS.find(g => g.name === e.target.value);
                    setState(p => ({ ...p, options: { ...p.options, genre: e.target.value, tempo: preset ? preset.bpm : p.options.tempo }}));
                  }}
                  className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 mb-2 appearance-none"
                >
                  <option value="" disabled>Select a preset...</option>
                  {GENRE_PRESETS.map(g => <option key={g.name} value={g.name}>{g.name}</option>)}
                </select>
                <input 
                  type="text" 
                  value={state.options.genre}
                  onChange={(e) => setState(p => ({ ...p, options: { ...p.options, genre: e.target.value }}))}
                  className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500"
                  placeholder="Or type a custom genre..."
                />
              </div>

              {/* Mood Selector (Compact) */}
              <div className="space-y-2">
                <label className="text-xs text-zinc-500 block uppercase tracking-wider font-bold">Mood Core</label>
                <div className="grid grid-cols-3 gap-2">
                  {MOOD_PRESETS.map((mood) => {
                    const isActive = state.options.mood === mood.value;
                    return (
                      <button
                        key={mood.label}
                        onClick={() => setState(p => ({ ...p, options: { ...p.options, mood: mood.value } }))}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-[10px] hover:scale-[1.02] active:scale-95 transition-all ${
                          isActive ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-lg shadow-purple-900/20' : 'bg-zinc-900/80 border-zinc-800 text-zinc-500 hover:bg-zinc-800'
                        }`}
                      >
                        <mood.icon className={`w-4 h-4 mb-1.5 ${isActive ? 'text-purple-400' : 'text-zinc-600'}`} />
                        <span className="font-medium tracking-tight">{mood.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'vocals' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <section className="canvas-card p-5 rounded-2xl flex flex-col gap-5">
              <div className="flex items-center gap-2 text-zinc-400 font-medium text-xs uppercase tracking-widest mb-1">
                <Mic2 className="w-4 h-4 text-blue-400" /> <span>VOCAL IDENTITY</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1.5 uppercase tracking-widest font-bold">Language</label>
                  <select
                    value={state.options.language}
                    onChange={(e) => setState(p => ({ ...p, options: { ...p.options, language: e.target.value as any }}))}
                    className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="English">English</option>
                    <option value="Indonesian">Indonesian</option>
                    <option value="Arabic">Arabic (العربية)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="Banyuwangi">Banyuwangi (Osing)</option>
                    <option value="Javanese">Javanese (Jawa)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1.5 uppercase tracking-widest font-bold">Vocal</label>
                  <select 
                    value={state.options.vocal}
                    onChange={(e) => setState(p => ({ ...p, options: { ...p.options, vocal: e.target.value as any }}))}
                    className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Mixed</option>
                  </select>
                </div>
              </div>

              {/* Vocal Pitch */}
              <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Pitch Offset</label>
                  <span className="text-[10px] font-bold text-blue-400 uppercase bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{getPitchLabel(state.options.vocalPitch)}</span>
                </div>
                <input 
                  type="range" min="-10" max="10" step="1"
                  value={state.options.vocalPitch}
                  onChange={(e) => setState(p => ({ ...p, options: { ...p.options, vocalPitch: parseInt(e.target.value) }}))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500 mix-blend-screen"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-2 mt-2">
                <div className="flex items-center justify-between p-3 bg-blue-900/10 rounded-xl border border-blue-500/20 hover:border-blue-500/40 transition-colors">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-bold text-zinc-200">Humanize Vocals</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">Injects breaths & imperfections</span>
                  </div>
                  <button onClick={toggleHumanize} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${state.options.humanize ? 'bg-blue-600' : 'bg-zinc-700'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${state.options.humanize ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-purple-900/10 rounded-xl border border-purple-500/20 hover:border-purple-500/40 transition-colors">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                      <span className="text-sm font-bold text-zinc-200">Melody Guide</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">Insert melodic contour cues</span>
                  </div>
                  <button onClick={toggleMelodyGuide} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${state.options.melodyGuide ? 'bg-purple-600' : 'bg-zinc-700'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${state.options.melodyGuide ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>
            </section>

            <section className="canvas-card p-5 rounded-2xl flex flex-col gap-5">
               <div className="flex items-center gap-2 text-zinc-400 font-medium text-xs uppercase tracking-widest">
                <Volume2 className="w-4 h-4 text-blue-400" /> <span>VOCAL FX & LAYERING</span>
              </div>
              
              <div>
                <label className="text-[10px] text-zinc-500 block mb-2.5 uppercase tracking-widest font-bold">Quick Style (Macro)</label>
                <div className="grid grid-cols-3 gap-2">
                  {VOCAL_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyVocalPreset(preset)}
                      className="flex flex-col items-center justify-center p-2 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 hover:border-blue-500/50 transition-all group"
                    >
                      <preset.icon className="w-4 h-4 mb-1 text-zinc-500 group-hover:text-blue-400 transition-colors" />
                      <span className="text-[9px] font-bold text-zinc-400 text-center leading-tight truncate w-full group-hover:text-zinc-300 transition-colors">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 block mb-2.5 uppercase tracking-widest font-bold">FX Checklist (Micro)</label>
                <div className="space-y-1">
                  {VOCAL_EFFECTS.map((fx) => {
                    const isSelected = state.options.vocalEffects.includes(fx.value);
                    return (
                      <div key={fx.value} className="relative group/fx">
                        <label
                          className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all border ${
                            isSelected 
                              ? 'bg-blue-600/10 border-blue-500/40 text-blue-200 shadow-inner' 
                              : 'bg-zinc-900/50 border-transparent text-zinc-500 hover:bg-zinc-800'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <fx.icon className={`w-4 h-4 ${isSelected ? 'text-blue-400' : 'text-zinc-600'}`} />
                            <span className="text-xs font-semibold">{fx.label}</span>
                          </div>
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                            isSelected ? 'bg-blue-500 border-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]' : 'border-zinc-700 bg-zinc-900'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 text-white stroke-[3px]" />}
                          </div>
                          <input type="checkbox" className="hidden" checked={isSelected} onChange={() => toggleVocalEffect(fx.value)} />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'arrangement' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <section className="canvas-card p-5 rounded-2xl flex flex-col gap-5">
              <div className="flex items-center gap-2 text-zinc-400 font-medium text-xs uppercase tracking-widest">
                <Layout className="w-4 h-4 text-amber-400" /> <span>ARRANGEMENT</span>
              </div>
              
              <div>
                <label className="text-[10px] text-zinc-500 block mb-2 uppercase tracking-widest font-bold flex items-center gap-1">
                  <Layers className="w-3 h-3" /> Structure Blueprint
                </label>
                <select
                  value={STRUCTURE_PRESETS.includes(state.options.structure) ? state.options.structure : ""}
                  onChange={(e) => setState(p => ({ ...p, options: { ...p.options, structure: e.target.value }}))}
                  className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-amber-500 mb-2 appearance-none shadow-inner"
                >
                  <option value="" disabled>Select a template...</option>
                  {STRUCTURE_PRESETS.map(s => (
                    <option key={s} value={s}>
                      {s.length > 40 ? s.substring(0, 40) + '...' : s}
                    </option>
                  ))}
                </select>
                <textarea 
                  value={state.options.structure}
                  onChange={(e) => setState(p => ({ ...p, options: { ...p.options, structure: e.target.value }}))}
                  rows={2}
                  className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2.5 text-xs font-mono focus:outline-none focus:border-amber-500 resize-none shadow-inner text-zinc-300"
                  placeholder="Custom structure..."
                />
              </div>

              {/* Tempo */}
              <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Tempo</label>
                  <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{state.options.tempo} BPM</span>
                </div>
                <input 
                  type="range" min="40" max="220" step="1"
                  value={state.options.tempo}
                  onChange={(e) => setState(p => ({ ...p, options: { ...p.options, tempo: parseInt(e.target.value) }}))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500 mix-blend-screen"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-amber-900/10 rounded-xl border border-amber-500/20 hover:border-amber-500/40 transition-colors">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-bold text-zinc-200">Earworm Mode</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">Repetitive & catchy hooks</span>
                  </div>
                  <button onClick={toggleCatchyLyrics} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${state.options.catchyLyrics ? 'bg-amber-600' : 'bg-zinc-700'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${state.options.catchyLyrics ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 block mb-1.5 uppercase tracking-widest font-bold flex items-center gap-1 mt-2">
                    <Dna className="w-3 h-3 text-zinc-400" /> Production Texture
                  </label>
                  <select
                    value={state.options.productionQuality}
                    onChange={(e) => setState(p => ({ ...p, options: { ...p.options, productionQuality: e.target.value as any }}))}
                    className="w-full bg-zinc-900/80 border border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-500 appearance-none shadow-inner"
                  >
                    <option value="Warm Analog">Warm Analog (Anti-Metallic)</option>
                    <option value="Modern Studio">Modern Studio (Hi-Fi)</option>
                    <option value="Live Recording">Live Recording (Natural Acoustics)</option>
                    <option value="Lo-fi Organic">Lo-fi Organic (Raw & Dusty)</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Lyric Cue Guide (Reference Section) */}
            <section className="canvas-card rounded-2xl overflow-hidden border-zinc-700/50">
              <button 
                onClick={() => setShowGuide(!showGuide)}
                className="w-full p-4 flex items-center justify-between hover:bg-zinc-800/50 transition-colors"
              >
                <div className="flex items-center gap-2 text-zinc-400 font-medium text-xs uppercase tracking-widest">
                  <BookOpen className="w-4 h-4 text-emerald-500" /> <span>LYRIC CUE GLOSSARY</span>
                </div>
                {showGuide ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
              </button>
              
              {showGuide && (
                <div className="p-4 pt-0 space-y-5 border-t border-zinc-800/50 mt-2">
                  <div className="p-3 bg-emerald-900/10 rounded-xl border border-emerald-500/20 text-[10px] text-emerald-300/80 leading-relaxed italic shadow-inner">
                    <Info className="w-3 h-3 mb-1 text-emerald-400 inline mr-1" />
                    These tags are interpreted by the AI engine as performance instructions. Insert them manually or let the engine do it.
                  </div>
                  {CUE_CATEGORIES.map((cat) => (
                    <div key={cat.name} className="space-y-3">
                      <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-1">
                        <cat.icon className={`w-3.5 h-3.5 ${cat.color}`} />
                        <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">{cat.name}</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {cat.cues.map((cue) => (
                          <div key={cue.tag} className="flex flex-col gap-0.5 bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/50">
                            <span className="mono text-[10px] font-bold text-zinc-300 w-fit text-amber-400/90">{cue.tag}</span>
                            <span className="text-[10px] text-zinc-500 leading-tight">{cue.desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}



        {state.error && <div className="p-4 bg-red-900/20 border border-red-800/50 rounded-xl text-xs text-red-400 text-center flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{state.error}</span>
        </div>}
      </aside>

      <main className="flex-1 flex flex-col gap-6 overflow-hidden">
        {showSavedList ? (
          <div className="flex-1 canvas-card rounded-3xl p-8 flex flex-col gap-6 overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2 text-zinc-100">
                <FolderOpen className="w-5 h-5 text-amber-400" /> Saved Blueprints
              </h2>
              <button onClick={() => setShowSavedList(false)} className="text-zinc-500 hover:text-white">Back to Editor</button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pr-2">
              {state.savedPrompts.length === 0 ? (
                <div className="text-center text-zinc-500 py-10 text-sm">
                  No saved blueprints found.
                </div>
              ) : (
                state.savedPrompts.map(p => (
                  <div key={p.id} className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-zinc-700 transition flex flex-col gap-2 group">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-zinc-200">{p.title}</h3>
                      <button 
                        onClick={async () => {
                          if (confirm('Delete this prompt?')) {
                            await deleteSavedPrompt(p.id);
                            setState(prev => ({ ...prev, savedPrompts: prev.savedPrompts.filter(sp => sp.id !== p.id) }));
                          }
                        }}
                        className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-[10px] text-purple-400 font-mono line-clamp-1">{p.styleTags}</div>
                    <div className="flex justify-end mt-2">
                       <button onClick={() => {
                         setState(prev => ({ ...prev, result: { title: p.title, lyrics: p.lyrics, style: p.styleTags } }));
                         setShowSavedList(false);
                       }} className="text-xs bg-zinc-800 text-zinc-300 hover:bg-zinc-700 px-3 py-1.5 rounded-lg flex items-center gap-1">
                         <Play className="w-3 h-3" /> LOAD IN EDITOR
                       </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : !state.result && !state.isGenerating ? (
          <div className="flex-1 canvas-card rounded-3xl flex flex-col items-center justify-center text-center p-12 border-dashed border-2 border-zinc-800">
            <Sparkles className="w-12 h-12 text-zinc-700 mb-4" />
            <h2 className="text-2xl font-bold text-zinc-300 mb-2">Humanized Blueprint Engine</h2>
            <p className="text-zinc-500 max-w-sm">Anti-metallic technology enabled. We use high-fidelity tags and performance cues to make Suno sound like a real person.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-6 overflow-hidden">
            <div className="flex items-center justify-between">
              <input 
                type="text" value={state.result?.title || ''} 
                onChange={(e) => updateResultTitle(e.target.value)}
                className="text-xl font-bold text-zinc-100 bg-transparent border-none focus:outline-none"
              />
              <div className="flex gap-2">
                {state.user && (
                   <button 
                     onClick={handleSavePrompt} 
                     disabled={state.isSaving}
                     className="p-2.5 bg-green-600/20 text-green-400 border border-green-500/30 rounded-xl hover:bg-green-600/30 disabled:opacity-50"
                     title="Save to Firebase"
                   >
                     {state.isSaving ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                   </button>
                )}
                <button 
                  onClick={() => {
                    setIsPreviewMode(!isPreviewMode);
                    stopPreviewPlayback();
                  }} 
                  className={`p-2.5 rounded-xl border transition-all ${isPreviewMode ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}
                >
                  {isPreviewMode ? <Edit3 className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                <button onClick={downloadTxt} title="Download blueprint text" className="p-2.5 bg-zinc-800 border border-zinc-700 rounded-xl hover:bg-zinc-700"><Download className="w-5 h-5" /></button>
                <button onClick={generate} title="Regenerate" className="p-2.5 bg-purple-600/20 text-purple-400 border border-purple-500/30 rounded-xl hover:bg-purple-600/30"><RefreshCcw className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="flex-1 grid grid-rows-[auto_1fr] gap-6 overflow-hidden">
              <div className="canvas-card rounded-2xl p-6 relative group">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-purple-400 flex items-center gap-1">
                    <Layout className="w-3 h-3" /> SUNO STYLE (ANTI-METALLIC)
                  </h3>
                  {!state.isGenerating && state.result && (
                    <button
                      onClick={handleCopyStyle}
                      className="p-1.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-purple-400 transition-all flex items-center gap-1 text-[10px] font-bold"
                    >
                      {copiedStyle ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedStyle ? 'COPIED' : 'COPY'}
                    </button>
                  )}
                </div>
                {state.isGenerating ? (
                   <div className="h-12 bg-zinc-800/50 animate-pulse rounded-lg"></div>
                ) : (
                  <textarea
                    value={state.result?.style || ''}
                    onChange={(e) => updateResultStyle(e.target.value)}
                    className="w-full bg-transparent text-lg font-medium text-purple-300 italic focus:outline-none resize-none"
                    rows={2}
                  />
                )}
              </div>

              <div className="canvas-card rounded-2xl flex flex-col overflow-hidden relative border-t-2 border-t-purple-500/20">
                <div className="p-4 border-b border-zinc-800 flex flex-col gap-4 bg-zinc-900/40 backdrop-blur-sm z-10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                      {isPreviewMode ? <Play className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                      {isPreviewMode ? 'HUMAN PERFORMANCE PREVIEW' : 'LYRICS ENGINE'}
                    </h3>
                    
                    {isPreviewMode && (
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={startPreviewPlayback}
                            className={`p-1.5 rounded-lg transition-all ${isPlayingPreview ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'}`}
                          >
                            {isPlayingPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={stopPreviewPlayback}
                            className="p-1.5 bg-zinc-800 text-zinc-400 rounded-lg"
                          >
                            <Square className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tabs Logic */}
                  {!isPreviewMode && (
                    <div className="flex gap-2 p-1 bg-zinc-950/50 rounded-xl border border-zinc-800/50 w-fit">
                      <button 
                        onClick={() => setLyricView('generated')}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all ${lyricView === 'generated' ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                        <Sparkles className="w-3 h-3" /> GENERATED BLUEPRINT
                      </button>
                      <button 
                        onClick={() => setLyricView('original')}
                        disabled={!state.originalLyrics && !state.isAnalyzing}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all disabled:opacity-30 ${lyricView === 'original' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                        <FileText className="w-3 h-3" /> ORIGINAL FROM AUDIO {state.isAnalyzing && '...'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex-1 relative overflow-hidden">
                  {state.isGenerating ? (
                    <div className="p-8 space-y-4">
                      <div className="h-4 bg-zinc-800/50 animate-pulse rounded w-3/4"></div>
                      <div className="h-4 bg-zinc-800/50 animate-pulse rounded w-1/2"></div>
                      <div className="h-4 bg-zinc-800/50 animate-pulse rounded w-5/6"></div>
                    </div>
                  ) : isPreviewMode ? (
                    <div className="h-full overflow-y-auto custom-scrollbar p-8 pb-32 flex flex-col items-center text-center gap-8">
                      {lyricLines.map((line, idx) => {
                        const isTag = line.startsWith('[') && line.endsWith(']');
                        const isActive = idx === currentLineIndex;
                        const isPassed = idx < currentLineIndex;

                        return (
                          <div
                            key={idx}
                            ref={el => lineRefs.current[idx] = el}
                            className={`transition-all duration-500 max-w-2xl w-full ${
                              isActive 
                                ? 'scale-110 opacity-100 text-purple-200' 
                                : isPassed 
                                  ? 'opacity-20 scale-95' 
                                  : 'opacity-40 scale-100'
                            }`}
                          >
                            {isTag ? (
                              <span className={`text-xs font-bold uppercase tracking-[0.3em] px-3 py-1 rounded bg-zinc-800/50 ${isActive ? 'text-blue-400 border border-blue-500/30' : 'text-zinc-600'}`}>
                                {line}
                              </span>
                            ) : (
                              <p className={`text-2xl md:text-3xl font-bold leading-relaxed tracking-tight ${isActive ? 'drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]' : ''}`}>
                                {line}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <StructuredLyrics 
                      content={(lyricView === 'original' ? state.originalLyrics : state.result?.lyrics) || ''}
                      onEdit={updateResultLyrics}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}} />
    </div>
  );
};

export default App;
