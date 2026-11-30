import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

function resolveApiKey(): string | null {
  const raw =
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY ||
    process.env.GOOGLE_API_KEY ||
    '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY' || trimmed === 'undefined') {
    return null;
  }
  return trimmed;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveApiKey();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health & Capability Check
app.get('/api/gemini/status', (_req, res) => {
  res.json({
    configured: Boolean(resolveApiKey()),
  });
});

// 1. Low-Latency Native TTS Endpoint (`gemini-3.8-flash-lite-tts`)
app.post('/api/gemini/tts', async (req, res) => {
  try {
    const { text, style, voiceName } = req.body as {
      text: string;
      style?: string;
      voiceName?: string;
    };

    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Return 200 with fallback flag so the client cleanly uses browser Web Speech API without console errors
      res.json({
        useBrowserTts: true,
        reason: 'API_KEY_NOT_SET',
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.slice(0, 800),
              speechMetadata: {
                style:
                  style ||
                  'Clear, natural, encouraging bilingual language tutor with crisp articulation',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voiceName || 'Kore',
            },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      res.json({ useBrowserTts: true });
      return;
    }

    res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (_err: unknown) {
    // Gracefully instruct client to use browser speech synthesis
    res.json({
      useBrowserTts: true,
    });
  }
});

// 2. Real-Time Audio Transcription & Pronunciation Diagnostics
app.post('/api/gemini/analyze-speech', async (req, res) => {
  try {
    const {
      audioBase64,
      mimeType,
      browserTranscript,
      targetText,
      targetLanguage,
      dialect,
    } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      browserTranscript?: string;
      targetText: string;
      targetLanguage: string;
      dialect: string;
    };

    if (!targetText) {
      res.status(400).json({ error: 'targetText is required for analysis.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        useLocalFallback: true,
        reason: 'API_KEY_NOT_SET',
      });
      return;
    }

    let recognizedTranscript = (browserTranscript || '').trim();

    if (audioBase64 && audioBase64.length > 100) {
      try {
        const transcribeRes = await ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || 'audio/webm',
                  data: audioBase64,
                },
              },
              {
                text: `Transcribe this spoken ${targetLanguage} (${dialect}) audio verbatim. Return only the spoken words without commentary.`,
              },
            ],
          },
        });
        const rawText = (transcribeRes.text || '').trim();
        if (rawText) {
          recognizedTranscript = rawText;
        }
      } catch {
        // Fallback to browserTranscript
      }
    }

    if (!recognizedTranscript) {
      res.json({
        useLocalFallback: true,
      });
      return;
    }

    const evalResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Evaluate the learner's spoken pronunciation against the target passage.
Target Language: ${targetLanguage}
Dialect / Register: ${dialect}
Target Passage: "${targetText}"
Learner Spoken Transcript: "${recognizedTranscript}"

Provide an encouraging, rigorous phonetic and prosody assessment.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: {
              type: Type.INTEGER,
              description: 'Overall pronunciation accuracy score from 0 to 100.',
            },
            cadenceScore: {
              type: Type.INTEGER,
              description: 'Rhythm, pacing, and intonation score from 0 to 100.',
            },
            clarityScore: {
              type: Type.INTEGER,
              description: 'Vowel/consonant articulation score from 0 to 100.',
            },
            mascotEncouragement: {
              type: Type.STRING,
              description:
                'Warm, encouraging 1-2 sentence message from Arka the Royal Garuda mascot addressing the learner.',
            },
            phoneticTip: {
              type: Type.STRING,
              description:
                'Specific actionable tip on tongue placement, syllable stress, rolled R, glottal stop, or English dental fricatives.',
            },
            dialectNote: {
              type: Type.STRING,
              description:
                'Note on how this phrasing sounds in the selected regional dialect.',
            },
            wordBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  status: {
                    type: Type.STRING,
                    description: 'Must be one of: exact, close, missed',
                  },
                  tip: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((evalResponse.text ?? '{}').trim());
    res.json({
      recognizedTranscript,
      ...parsed,
    });
  } catch {
    res.json({
      useLocalFallback: true,
    });
  }
});

// 3. Conversational Roleplay AI Agent (`gemini-4-hydrogen`)
app.post('/api/gemini/roleplay', async (req, res) => {
  try {
    const {
      scenarioTitle,
      scenarioIndustry,
      agentName,
      agentRole,
      dialect,
      history,
      userMessage,
    } = req.body as {
      scenarioTitle: string;
      scenarioIndustry: string;
      agentName: string;
      agentRole: string;
      dialect: string;
      history: Array<{ sender: 'user' | 'agent'; text: string }>;
      userMessage: string;
    };

    if (!userMessage) {
      res.status(400).json({ error: 'userMessage is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        useLocalFallback: true,
        reason: 'API_KEY_NOT_SET',
      });
      return;
    }

    const conversationContext = (history || [])
      .slice(-8)
      .map((m) => `${m.sender === 'user' ? 'Learner' : agentName}: ${m.text}`)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Scenario: ${scenarioTitle} (${scenarioIndustry})
Your Persona: ${agentName} (${agentRole})
Active Dialect & Register: ${dialect}

Recent Dialogue:
${conversationContext}
Learner: ${userMessage}

Respond in character to keep the real-world conversation flowing naturally. Include an English/Bahasa translation, a subtle vocabulary/grammar coaching feedback tip on the learner's message, and 2 natural suggested follow-up replies for the learner.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are an immersive bilingual language roleplay partner and coach specializing in English and Bahasa Indonesia across Business, Travel, and Casual Social settings, including regional dialects.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyTargetLang: {
              type: Type.STRING,
              description: 'In-character response in the target language/dialect.',
            },
            replyTranslation: {
              type: Type.STRING,
              description: 'Clear translation in the companion language.',
            },
            pronunciationGuide: {
              type: Type.STRING,
              description: 'Phonetic stress guide for key words in your reply.',
            },
            vocabularyCoaching: {
              type: Type.STRING,
              description:
                'Constructive feedback on the learner message with a more natural or dialect-authentic alternative.',
            },
            mascotPraise: {
              type: Type.STRING,
              description: 'Short celebratory note from Arka the Garuda mascot.',
            },
            suggestedReplies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phrase: { type: Type.STRING },
                  translation: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch {
    res.json({
      useLocalFallback: true,
    });
  }
});

// 4. AI Flashcard Generator & Personalized Vocabulary Coach (`gemini-4-hydrogen`)
app.post('/api/gemini/flashcards', async (req, res) => {
  try {
    const { industry, dialect, direction, weakWords, customTopic } = req.body as {
      industry: string;
      dialect: string;
      direction: 'EN_TO_ID' | 'ID_TO_EN';
      weakWords?: string[];
      customTopic?: string;
    };

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        useLocalFallback: true,
        reason: 'API_KEY_NOT_SET',
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate 4 high-impact bilingual flashcards and personalized vocabulary coaching.
Industry Track: ${industry}
Dialect / Register: ${dialect}
Learning Direction: ${direction === 'EN_TO_ID' ? 'English speaker learning Bahasa Indonesia' : 'Indonesian speaker learning English'}
Custom Focus Topic: ${customTopic || 'Essential high-frequency expressions'}
Learner Recent Review Queue: ${(weakWords || []).join(', ') || 'None yet'}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coachingSummary: {
              type: Type.STRING,
              description:
                'Personalized vocabulary coaching insight from Arka the Garuda mascot.',
            },
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  translation: { type: Type.STRING },
                  phonetic: { type: Type.STRING },
                  dialectVariant: {
                    type: Type.STRING,
                    description: 'How this term shifts in regional dialect vs formal standard.',
                  },
                  exampleSentence: { type: Type.STRING },
                  exampleTranslation: { type: Type.STRING },
                  usageNote: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch {
    res.json({
      useLocalFallback: true,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LearnLink Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
