import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import path from "path";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Helper to get GoogleGenAI
const getAI = () => {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("Missing GEMINI_API_KEY environment variable");
    }
    return new GoogleGenAI({ apiKey: apiKey || 'dummy-key-to-prevent-crash' });
};

// --- API Routes ---
app.post("/api/analyze", async (req, res) => {
    try {
        const { audioBase64 } = req.body;
        if (!audioBase64) {
            return res.status(400).json({ error: "No audio data provided" });
        }

        const model = "gemini-3-flash-preview";
        const prompt = `Listen to this audio clip and analyze its musical characteristics and transcribe the lyrics.
        
        Return a JSON object with:
        1. "genre": A short, descriptive genre name.
        2. "tempo": An estimated integer BPM.
        3. "vocal": "Male", "Female", or "Mixed".
        4. "language": "English", "Indonesian", "Arabic", "Hindi", "Banyuwangi", or "Javanese".
        5. "originalLyrics": A clean, well-structured transcription of the lyrics heard in this audio. 
           - FORMATTING REQUIREMENT: Organize the lyrics into logical sections using structural tags like [Verse], [Chorus], [Bridge], [Outro].
           - Use line breaks and stanzas so the layout looks like a professional song sheet.
           - If no lyrics are found, return "[No lyrics detected]".
        `;

        const response = await getAI().models.generateContent({
            model,
            contents: {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            mimeType: "audio/mpeg",
                            data: audioBase64.split(',')[1] || audioBase64
                        }
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        genre: { type: Type.STRING },
                        tempo: { type: Type.INTEGER },
                        vocal: { type: Type.STRING, enum: ["Male", "Female", "Mixed"] },
                        language: { type: Type.STRING, enum: ["English", "Indonesian", "Arabic", "Hindi", "Banyuwangi", "Javanese"] },
                        originalLyrics: { type: Type.STRING }
                    },
                    required: ["genre", "tempo", "vocal", "language", "originalLyrics"]
                }
            }
        });

        res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
        console.error("Error analyzing audio:", err);
        res.status(500).json({ error: err.message || "Failed to analyze audio" });
    }
});

app.post("/api/generate", async (req, res) => {
    try {
        const { options, audioBase64, originalLyrics } = req.body;
        
        const model = "gemini-3-pro-preview";
        const genreLower = options.genre.toLowerCase();
        const isGothicTarget = genreLower.includes("gothic") || genreLower.includes("evanescence");
        const isJavaneseTarget = options.language === 'Javanese' || genreLower.includes("jawa") || genreLower.includes("javanese") || genreLower.includes("campursari");
        const isEdmTarget = genreLower.includes("edm") || genreLower.includes("trap") || genreLower.includes("future bass") || genreLower.includes("dj");
        const isTripleFusion = isGothicTarget && isJavaneseTarget && isEdmTarget;

        let pitchTag = "";
        if (options.vocalPitch > 7) pitchTag = "Soprano, Piercing High";
        else if (options.vocalPitch > 3) pitchTag = "High Tenor, Bright";
        else if (options.vocalPitch < -7) pitchTag = "Deep Bass, Rumbling";
        else if (options.vocalPitch < -3) pitchTag = "Baritone, Low";
        else pitchTag = "Natural Resonance";

        const qualityMap: Record<string, string> = {
            'Warm Analog': "Vintage Tube Preamp, Warm Saturation, 1970s Console, Analog Tape, High Dynamic Range",
            'Modern Studio': "High Fidelity, Mastered for Vinyl, Studio Room, Crisp Transients, No Digital Clipping",
            'Live Recording': "Live Room, Authentic Performance, Real Acoustics, Natural Ambience, Audience Presence",
            'Lo-fi Organic': "Dusty, Vinyl Crackle, Raw Performance, Imperfect, Atmospheric, Tape Warble"
        };

        const systemPrompt = \`You are a world-class Music Producer and Suno AI Engineer. 
Your MISSION: Create Suno prompts that DO NOT sound like AI. Avoid the "metallic" and "thin" digital artifacts common in AI music.

GUIDELINES FOR STYLE (ANTI-ARTIFACT):
- Use specific production tags: \${qualityMap[options.productionQuality] || qualityMap['Modern Studio']}.
- Instead of generic genres, use detailed textures.
- Incorporate Vocal Textures: \${options.vocal} vocals should be human and expressive.

\${isTripleFusion ? \`
TRIPLE FUSION SPECIAL (Gothic + Javanese + EDM Metal):
- Elemen Gothic: Piano melankolis, orkestra string yang megah, atmosfer gelap.
- Elemen Javanese: Melodi Suling Jawa, Saron Gamelan, vokal gaya Sinden (Cengkok Jawa).
- Elemen EDM/Metal: Drop Future Bass yang kuat, distorsi gitar metal yang tebal, 808 sub-bass.
- Keywords: "Haunting Piano Intro", "Gamelan Plucks", "Heavy Trap Drop", "Gothic Orchestral Metal", "Sinden Vocals with Cengkok".
\` : ''}

\${options.humanize ? \`
- INSERT HUMAN CUES: Sprinkle cues like [breath], [sigh], [chuckle], [clears throat], or [emotional break] inside the lyrics.
\` : ''}

\${options.melodyGuide ? \`
- MELODY GUIDE CUES: Insert melodic contour cues like [rising melody], [falling melody], [vocal run], [high note], [staccato] or [legato].
\` : ''}

FORMATTING REQUIREMENT:
- ALWAYS organize the lyrics into logical sections using structural tags like [Intro], [Verse], [Pre-Chorus], [Chorus], [Bridge], [Outro].
- Use line breaks and stanzas so the layout looks like a professional song sheet.
- IMPORTANT: Put cues on their own lines before the lyrics they apply to, or inline as needed, but prioritize a clean, vertical layout.

Output JSON:
{
  "title": "Title",
  "style": "Genre, Mood, BPM, Vocal Texture, \${pitchTag}, \${qualityMap[options.productionQuality] || qualityMap['Modern Studio']}, \${(options.vocalEffects || []).join(', ')}",
  "lyrics": "Lyrics with [Cues] and [Structure]"
}\`;

        const userPrompt = \`Generate a Suno Blueprint:
- Language: \${options.language}
- Genre: \${options.genre}
- Quality Mode: \${options.productionQuality}
- Humanize Mode: \${options.humanize ? 'EXTREME' : 'OFF'}
- Melody Guide: \${options.melodyGuide ? 'ON' : 'OFF'}
- Pitch: \${pitchTag}
- Effects: \${(options.vocalEffects || []).join(', ')}
\${audioBase64 
  ? \`- CRITICAL AUDIO REFERENCE: An audio file is provided. You MUST analyze its musical structure (Intros, Verses, Choruses, Bridges, Drops, Outros, etc.) AND its specific sonic characteristics in each section.
  - PRESERVE THE MUSICAL DNA: It is CRITICAL that you do not lose the "Music DNA" of the reference track. Your generated lyrics MUST perfectly match the syllable count, phonetic rhythm, meter, and exact flow of the vocals in the reference audio.
  - SECTION TAGS WITH DESCRIPTORS: When formatting the lyrics, use section tags that include descriptive musical arrangements derived directly from the audio (e.g., [Verse 1: Quirky Electronic Texture], [Chorus: Infectious Earworm Melody], [Outro: Fading Synth Hook]).
  - If we are generating new lyrics in a different language or style, the syllabic structure must still be identical so it can be sung over the exact same melody without breaking the rhythm.\` + (originalLyrics ? \`\\n  - ORIGINAL LYRICS TRANSCRIBED FOR REFERENCE:\\n    \${originalLyrics}\\n\` : '') 
  : \`- Structure: \${options.structure}\`}\`;

        const contents: any[] = [{ text: userPrompt }];
        if (audioBase64) {
            contents.push({
                inlineData: {
                    mimeType: "audio/mpeg", 
                    data: audioBase64.split(',')[1] || audioBase64
                }
            });
        }

        const response = await getAI().models.generateContent({
            model,
            contents: { parts: contents },
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        style: { type: Type.STRING },
                        lyrics: { type: Type.STRING }
                    },
                    required: ["title", "style", "lyrics"]
                }
            }
        });

        res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
        console.error("Error generating blueprint:", err);
        res.status(500).json({ error: err.message || "Failed to generate blueprint" });
    }
});

// --- Server Setup ---
async function startServer() {
    if (process.env.NODE_ENV !== "production") {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: "spa",
        });
        app.use(vite.middlewares);
    } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }

    app.listen(PORT, "0.0.0.0", () => {
        console.log(\`Server running on http://localhost:\${PORT}\`);
    });
}

startServer();
