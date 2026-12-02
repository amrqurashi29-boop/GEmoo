import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import { INITIAL_CUSTOM_AGENTS } from './src/data/agentTemplates.ts';
import type { CustomAgentBlueprint, GroundingSource } from './src/types/agentStudio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, 'data');
const AGENTS_FILE = path.join(DATA_DIR, 'custom-agents.json');

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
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

function readAgentsStore(): CustomAgentBlueprint[] {
  try {
    if (!fs.existsSync(AGENTS_FILE)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(AGENTS_FILE, JSON.stringify(INITIAL_CUSTOM_AGENTS, null, 2), 'utf8');
      return INITIAL_CUSTOM_AGENTS;
    }
    const raw = fs.readFileSync(AGENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CUSTOM_AGENTS;
  } catch (err) {
    console.error('Falling back to initial agents store:', err);
    return INITIAL_CUSTOM_AGENTS;
  }
}

function writeAgentsStore(agents: CustomAgentBlueprint[]): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(AGENTS_FILE, JSON.stringify(agents, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed writing agents store:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // --- Custom Agents CRUD API ---
  app.get('/api/agents', (_req, res) => {
    const agents = readAgentsStore();
    res.json({ agents });
  });

  app.post('/api/agents', (req, res) => {
    const body = req.body as Partial<CustomAgentBlueprint>;
    if (!body || !body.titleAr || !body.goalAr) {
      res.status(400).json({ error: 'يرجى تحديد اسم الوكيل والهدف التشغيلي.' });
      return;
    }

    const agents = readAgentsStore();
    const newAgent: CustomAgentBlueprint = {
      id: body.id || `ag-${Date.now()}`,
      name: body.name || `AQ-Custom/Agent-${agents.length + 1}`,
      titleAr: body.titleAr,
      category: body.category || 'automation',
      goalAr: body.goalAr,
      brainTier: body.brainTier || 'cloud_gemini',
      targetNode: body.targetNode || 'auto_hybrid',
      connectors: Array.isArray(body.connectors) ? body.connectors : [],
      skills: Array.isArray(body.skills) ? body.skills : [],
      humanApproval: body.humanApproval || 'always_ask',
      autoBootstrap: Boolean(body.autoBootstrap),
      outputTarget: body.outputTarget || 'DataBox/07-results',
      createdAt: new Date().toISOString(),
      isTemplate: false,
    };

    const existingIdx = agents.findIndex((a) => a.id === newAgent.id);
    if (existingIdx >= 0) {
      agents[existingIdx] = newAgent;
    } else {
      agents.unshift(newAgent);
    }
    writeAgentsStore(agents);
    res.status(201).json({ agent: newAgent, agents });
  });

  app.delete('/api/agents/:id', (req, res) => {
    const { id } = req.params;
    const agents = readAgentsStore();
    const filtered = agents.filter((a) => a.id !== id);
    writeAgentsStore(filtered);
    res.json({ agents: filtered });
  });

  // --- Gemini 4 Hydrogen + Google Search Grounding Architect Assist ---
  app.post('/api/architect/assist', async (req, res) => {
    const { prompt } = req.body as { prompt?: string };
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'يرجى كتابة وصف الفكرة أو الوكيل المطلوب.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const systemInstruction = `أنت المساعد المعماري الذكي لمنظومة AQ Unified Engine HG الخاصة بالمهندس المعماري عمرو قرشي.
المهندس عمرو خبير في التصميم المعماري والهيكلة ويبني تطبيقات ومواقع وأتمتة متصلة بأدوات Google و Microsoft و GitHub و n8n و AFFiNE و Dify و Ollama عبر NetBird بدون الحاجة لكتابة أكواد معقدة يدوياً.
استخدم أداة بحث جوجل للوصول لأحدث خوادم MCP أو الأدوات القياسية المناسبة لطلبه.
قدّم:
1) شرحاً معمارياً واضحاً ومباشراً بالعربية لكيفية عمل الوكيل وربطه بالأدوات تلقائياً.
2) في نهاية ردك، أضف كتلة JSON واحدة بصيغة \`\`\`json ... \`\`\` تحتوي على قالب وكيل جاهز بالبنية التالية بالضبط:
{
  "name": "AQ-Custom/...",
  "titleAr": "عنوان عربي واضح للوكيل",
  "category": "app_builder | automation | research | data_memory | governance",
  "goalAr": "الهدف العملي للوكيل في جملة أو جملتين",
  "brainTier": "micro_local | medium_local | heavy_local | cloud_gemini",
  "targetNode": "auto_hybrid | server_hg | laptop_amr | mobile_a23 | cloud_gcp",
  "connectors": ["معرفات من: google-drive-ssot, google-search-grounding, google-workspace-suite, ms-entra-netbird, ms-365-office, github-official-mcp, n8n-orchestrator-mcp, affine-whiteboard, hostinger-web-deploy, docker-governance-mcp, qdrant-dify-rag, sqlite-ro-mcp, telegram-human-gate"],
  "skills": ["معرفات من: skill-ui-architect, skill-auto-bootstrap, skill-spec-planner, skill-web-grounding, skill-drive-logger, skill-ram-guard"],
  "humanApproval": "always_ask",
  "autoBootstrap": true,
  "outputTarget": "وجهة المخرجات النهائية"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt.trim(),
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = response.text ?? '';
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources: GroundingSource[] = [];
      for (const chunk of rawChunks) {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || chunk.web.uri,
            uri: chunk.web.uri,
          });
        }
      }

      let suggestedBlueprint: Partial<CustomAgentBlueprint> | undefined;
      let answerMarkdown = rawText;

      const jsonMatch = rawText.match(/```json\s*([\s\S]*?)```/i);
      if (jsonMatch && jsonMatch[1]) {
        try {
          suggestedBlueprint = JSON.parse(jsonMatch[1].trim());
          answerMarkdown = rawText.replace(jsonMatch[0], '').trim();
        } catch {
          // Keep raw text if JSON parse fails
        }
      }

      res.json({
        answerMarkdown,
        sources,
        suggestedBlueprint,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'فشل الاتصال بمحرك Gemini.';
      console.error('Architect assist error:', error);
      res.status(500).json({ error: msg });
    }
  });

  // --- Vite / Static Frontend Setup ---
  const server = http.createServer(app);

  // --- Gemini 3.8 Live API WebSocket Bridge (/api/live) ---
  const wss = new WebSocketServer({ server, path: '/api/live' });

  wss.on('connection', async (clientWs: WebSocket) => {
    let liveSession: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
    try {
      const ai = getGeminiClient();
      liveSession = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction:
            'أنت المساعد الصوتي المعماري لمنظومة AQ Unified Engine HG. تتحدث العربية بوضوح وإيجاز لمساعدة المهندس عمرو قرشي في تصميم الوكلاء واختيار قوالب MCP والربط بين خدمات Google و Microsoft وبناء التطبيقات والمواقع بدون تعقيد برمجي.',
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'connected' }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err: unknown) => {
            console.error('Gemini Live error:', err);
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  error: err instanceof Error ? err.message : 'Live session error',
                })
              );
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'closed' }));
            }
          },
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to initialize Live API session';
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession) return;
      try {
        const parsed = JSON.parse(raw.toString()) as { audio?: string; text?: string };
        if (parsed.audio) {
          liveSession.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (parsed.text) {
          liveSession.sendRealtimeInput({ text: parsed.text });
        }
      } catch (err) {
        console.error('Failed forwarding message to Live API:', err);
      }
    });

    clientWs.on('close', () => {
      try {
        liveSession?.close();
      } catch {
        // Ignore close cleanup errors
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`AQ Unified Engine HG server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
