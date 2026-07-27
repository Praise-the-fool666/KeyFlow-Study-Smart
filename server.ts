import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

// Lazy init for Gemini SDK
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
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

// System prompt for KeyFlow AI Material Analysis
const EXTRACTION_SYSTEM_PROMPT = `You are KeyFlow AI, an expert educational AI processor. Your task is to transform uploaded textbook pages, notes, worksheets, or study materials into structured, clear, and high-yield study materials.
Carefully analyze the input content (image or text) and extract/organize:
1. Title & Subject category (Biology & Medicine, Physics & Chemistry, Mathematics & Logic, History & Social Studies, Literature & Language, Computer Science & Tech, Business & Economics, General)
2. Comprehensive Overview (2-3 sentences summarizing core topic)
3. Key Points (5-8 clear, concise high-yield bullet points)
4. Definitions & Glossary (key terms with simple definitions and real-world examples)
5. Formulas & Equations (if relevant, otherwise empty array)
6. Keywords (list of core vocabulary terms)
7. Important Dates, People, Places, Events (entities with type and concise details)
8. Concept Diagram / Step-by-Step Flowchart (structured step breakdown of the primary process or concept)
9. Concise Summary Paragraph (30-40 words ideal for quick revision before exams)
10. Flashcards (4-6 flashcards with concise question/term on front and detailed answer on back)
11. Practice Quiz (3-4 questions covering multiple-choice, true/false, fill-in-blank, short answer)
12. Active Recall Drills (1-2 open-ended prompts testing core understanding)`;

// API: Analyze Study Material (Image or Text)
app.post('/api/study/analyze', async (req, res) => {
  try {
    const { textContent, base64Image, mimeType, subjectHint } = req.body;

    if (!textContent && !base64Image) {
      return res.status(400).json({ error: 'Please provide either text content or an image of study material.' });
    }

    const ai = getGeminiClient();

    const parts: any[] = [];
    if (base64Image) {
      parts.push({
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: base64Image.replace(/^data:image\/\w+;base64,/, ''),
        },
      });
    }

    let promptText = `Analyze this study material and produce a structured study breakdown.`;
    if (subjectHint) {
      promptText += ` The material is related to ${subjectHint}.`;
    }
    if (textContent) {
      promptText += `\n\nStudy Material Content:\n${textContent}`;
    }

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts },
      config: {
        systemInstruction: EXTRACTION_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            notes: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subject: { type: Type.STRING },
                overview: { type: Type.STRING },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                definitions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      definition: { type: Type.STRING },
                      example: { type: Type.STRING },
                    },
                    required: ['term', 'definition'],
                  },
                },
                formulas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      equation: { type: Type.STRING },
                      variables: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      explanation: { type: Type.STRING },
                    },
                    required: ['name', 'equation', 'explanation'],
                  },
                },
                keywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                entities: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      type: { type: Type.STRING, description: 'date, person, place, event, or term' },
                      details: { type: Type.STRING },
                    },
                    required: ['name', 'type', 'details'],
                  },
                },
                conceptDiagrams: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      steps: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            stepNumber: { type: Type.INTEGER },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                          },
                          required: ['stepNumber', 'title', 'description'],
                        },
                      },
                    },
                    required: ['title', 'steps'],
                  },
                },
                summaryParagraph: { type: Type.STRING },
              },
              required: ['title', 'subject', 'overview', 'keyPoints', 'definitions', 'keywords', 'summaryParagraph'],
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  category: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                },
                required: ['front', 'back'],
              },
            },
            quizQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: 'multiple-choice, true-false, fill-blank, or short-answer' },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['type', 'question', 'correctAnswer', 'explanation'],
              },
            },
            recallDrills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: { type: Type.STRING },
                  keyConceptsExpected: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  sampleAnswer: { type: Type.STRING },
                },
                required: ['prompt', 'keyConceptsExpected', 'sampleAnswer'],
              },
            },
          },
          required: ['notes', 'flashcards', 'quizQuestions', 'recallDrills'],
        },
      },
    });

    const jsonText = response.text || '{}';
    const parsedData = JSON.parse(jsonText);

    // Format IDs for frontend
    const timestamp = Date.now();
    const formattedNotes = {
      ...parsedData.notes,
      definitions: (parsedData.notes.definitions || []).map((d: any, idx: number) => ({
        ...d,
        id: `def-${timestamp}-${idx}`,
      })),
      formulas: (parsedData.notes.formulas || []).map((f: any, idx: number) => ({
        ...f,
        id: `form-${timestamp}-${idx}`,
      })),
      entities: (parsedData.notes.entities || []).map((e: any, idx: number) => ({
        ...e,
        id: `ent-${timestamp}-${idx}`,
      })),
      conceptDiagrams: (parsedData.notes.conceptDiagrams || []).map((cd: any, idx: number) => ({
        ...cd,
        id: `cd-${timestamp}-${idx}`,
      })),
    };

    const formattedFlashcards = (parsedData.flashcards || []).map((f: any, idx: number) => ({
      ...f,
      id: `fc-${timestamp}-${idx}`,
      difficulty: f.difficulty || 'medium',
      status: 'new',
    }));

    const formattedQuiz = (parsedData.quizQuestions || []).map((q: any, idx: number) => ({
      ...q,
      id: `qq-${timestamp}-${idx}`,
    }));

    const formattedDrills = (parsedData.recallDrills || []).map((rd: any, idx: number) => ({
      ...rd,
      id: `rd-${timestamp}-${idx}`,
    }));

    return res.json({
      success: true,
      data: {
        notes: formattedNotes,
        flashcards: formattedFlashcards,
        quizQuestions: formattedQuiz,
        recallDrills: formattedDrills,
      },
    });
  } catch (err: any) {
    console.error('Error analyzing study material:', err);
    return res.status(500).json({
      error: 'Failed to process study material.',
      details: err.message || String(err),
    });
  }
});

// API: AI Tutor Chat Endpoint
app.post('/api/tutor/chat', async (req, res) => {
  try {
    const { userMessage, studyNotesContext, history } = req.body;

    if (!userMessage) {
      return res.status(400).json({ error: 'User message is required.' });
    }

    const ai = getGeminiClient();

    const tutorSystemInstruction = `You are KeyFlow AI Tutor, an encouraging, patient, and intellectually engaging tutor for students.
Your mission is to help students truly understand complex topics rather than giving flat answers.
When answering:
1. Explain concepts simply using vivid analogies and step-by-step breakdowns.
2. Refer directly to the student's study material context when applicable.
3. Keep answers clear, beautifully formatted with markdown lists and bold keywords.
4. End your message with 2-3 short, relevant suggested follow-up questions or prompts the student might ask next.

Context of student's current study material:
Title: ${studyNotesContext?.title || 'General Study Session'}
Subject: ${studyNotesContext?.subject || 'General'}
Overview: ${studyNotesContext?.overview || ''}
Summary: ${studyNotesContext?.summaryParagraph || ''}
Key Points: ${(studyNotesContext?.keyPoints || []).join('; ')}
`;

    // Construct conversation messages
    const formattedHistory = (history || []).map((h: any) => ({
      role: h.sender === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }],
    }));

    // Generate response using generateContent with system instruction & history
    const contents = [
      ...formattedHistory,
      { role: 'user', parts: [{ text: userMessage }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction: tutorSystemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyText: { type: Type.STRING },
            suggestedFollowups: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 quick followup question prompts for the student',
            },
          },
          required: ['replyText', 'suggestedFollowups'],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');

    return res.json({
      success: true,
      replyText: result.replyText || "I'm here to help you understand this topic! What specifically would you like to explore?",
      suggestedFollowups: result.suggestedFollowups || [
        'Can you give me a real-world example?',
        'Can you test my understanding with a practice question?',
        'How does this connect to other topics?'
      ],
    });
  } catch (err: any) {
    console.error('Error in AI Tutor Chat:', err);
    return res.status(500).json({
      error: 'Tutor service error.',
      details: err.message || String(err),
    });
  }
});

// API: Generate Additional Flashcards / Practice
app.post('/api/practice/generate', async (req, res) => {
  try {
    const { studyNotesContext, count } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Based on this study material, generate ${count || 4} new flashcards and 3 new quiz questions to deepen active recall.
Material Title: ${studyNotesContext?.title}
Overview: ${studyNotesContext?.overview}
Key Points: ${(studyNotesContext?.keyPoints || []).join(', ')}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  category: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                },
                required: ['front', 'back'],
              },
            },
            quizQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['type', 'question', 'correctAnswer', 'explanation'],
              },
            },
          },
          required: ['flashcards', 'quizQuestions'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const timestamp = Date.now();

    const flashcards = (parsed.flashcards || []).map((f: any, idx: number) => ({
      ...f,
      id: `fc-gen-${timestamp}-${idx}`,
      difficulty: f.difficulty || 'medium',
      status: 'new',
    }));

    const quizQuestions = (parsed.quizQuestions || []).map((q: any, idx: number) => ({
      ...q,
      id: `qq-gen-${timestamp}-${idx}`,
    }));

    return res.json({ success: true, flashcards, quizQuestions });
  } catch (err: any) {
    console.error('Error generating practice items:', err);
    return res.status(500).json({ error: 'Failed to generate practice items.', details: err.message });
  }
});

// API: Generate Audio Speech using Gemini TTS
app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text required for speech generation.' });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: `Say clearly and eloquently: ${text.slice(0, 400)}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return res.json({ success: true, audioBase64: base64Audio });
    }
    return res.json({ success: false, message: 'Audio generation unavailable.' });
  } catch (err: any) {
    console.error('TTS error:', err);
    // Return non-fatal fallback
    return res.json({ success: false, fallbackToBrowser: true });
  }
});

// Serve frontend with Vite middleware or static files
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KeyFlow AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
