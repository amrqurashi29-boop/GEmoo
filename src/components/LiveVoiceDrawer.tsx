import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Volume2, X } from 'lucide-react';

interface LiveVoiceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TranscriptEntry {
  id: string;
  role: 'user' | 'model';
  text: string;
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const len = float32.length;
  const bytes = new Uint8Array(len * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < len; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToPcmFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const float32 = new Float32Array(bytes.byteLength / 2);
  for (let i = 0; i < float32.length; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

export const LiveVoiceDrawer: React.FC<LiveVoiceDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [textInput, setTextInput] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopSession = () => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped source
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus('idle');
  };

  useEffect(() => {
    if (!isOpen) {
      stopSession();
    }
    return () => {
      stopSession();
    };
  }, [isOpen]);

  const schedulePlayback = (base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const samples = base64ToPcmFloat32(base64Audio);
    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startTime = Math.max(now, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  };

  const startSession = async () => {
    setErrorMsg('');
    setStatus('connecting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const channelData = event.inputBuffer.getChannelData(0);
          const base64 = pcmFloat32ToBase64(channelData);
          ws.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            status?: string;
            audio?: string;
            interrupted?: boolean;
            inputTranscript?: string;
            outputTranscript?: string;
            error?: string;
          };

          if (msg.status === 'connected') {
            setStatus('live');
          } else if (msg.error) {
            setErrorMsg(msg.error);
            setStatus('error');
          }
          if (msg.audio) {
            schedulePlayback(msg.audio);
          }
          if (msg.interrupted) {
            activeSourcesRef.current.forEach((src) => {
              try {
                src.stop();
              } catch {
                // Ignore
              }
            });
            activeSourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
          if (msg.inputTranscript) {
            setTranscripts((prev) => [
              ...prev.slice(-18),
              { id: `u-${Date.now()}-${Math.random()}`, role: 'user', text: msg.inputTranscript! },
            ]);
          }
          if (msg.outputTranscript) {
            setTranscripts((prev) => [
              ...prev.slice(-18),
              { id: `m-${Date.now()}-${Math.random()}`, role: 'model', text: msg.outputTranscript! },
            ]);
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onerror = () => {
        setErrorMsg('تعذر فتح اتصال الصوت المباشر (Live API).');
        setStatus('error');
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          setStatus('idle');
        }
      };
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'يرجى السماح بالوصول للميكروفون لبدء المحادثة الصوتية.'
      );
      setStatus('error');
      stopSession();
    }
  };

  const handleSendText = () => {
    const trimmed = textInput.trim();
    if (!trimmed || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ text: trimmed }));
    setTranscripts((prev) => [
      ...prev.slice(-18),
      { id: `ut-${Date.now()}`, role: 'user', text: trimmed },
    ]);
    setTextInput('');
  };

  if (!isOpen) return null;

  return (
    <aside
      aria-label="المساعد الصوتي الفوري Gemini Live"
      className="fixed bottom-12 left-4 z-40 w-[min(420px,calc(100vw-2rem))] bg-[var(--surface)] border border-[var(--ink-faint)] rounded-[2px] shadow-2xl overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[var(--ink-faint)] bg-[var(--bg)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <div>
            <div className="text-xs font-semibold text-[var(--ink)]">
              المحادثة الصوتية الحية (Gemini Live)
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">
              {status === 'live'
                ? 'متصل — تحدث لتصميم الوكلاء أو توجيه النظام'
                : status === 'connecting'
                  ? 'جاري تهيئة قناة الصوت...'
                  : 'تحدث مباشرة لبناء القوالب والموصلات'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الصوت"
          className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        {errorMsg && (
          <div className="p-2.5 border border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="h-44 overflow-y-auto border border-[var(--ink-faint)] bg-[var(--bg)] p-3 space-y-2 text-xs">
          {transcripts.length === 0 ? (
            <p className="text-[var(--ink-muted)] leading-relaxed">
              اضغط على «بدء المحادثة الصوتية» واشرح بصوتك فكرة الوكيل أو التطبيق أو الربط بين Google و Microsoft ليقترح عليك التصميم الفوري.
            </p>
          ) : (
            transcripts.map((entry) => (
              <div
                key={entry.id}
                className={`p-2 border ${
                  entry.role === 'user'
                    ? 'border-[var(--accent)] bg-[var(--surface-active)] text-[var(--ink)]'
                    : 'border-[var(--ink-faint)] bg-[var(--paper)] text-[var(--ink)]'
                }`}
              >
                <span className="font-mono text-[10px] text-[var(--ink-muted)] block mb-0.5">
                  {entry.role === 'user' ? 'أنت' : 'Gemini Live'}
                </span>
                <span>{entry.text}</span>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-2">
          {status === 'live' || status === 'connecting' ? (
            <button
              type="button"
              onClick={stopSession}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold bg-rose-700 hover:bg-rose-800 text-white transition-colors"
            >
              <MicOff className="w-4 h-4" />
              <span>إنهاء المحادثة</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startSession}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors"
            >
              <Mic className="w-4 h-4" />
              <span>بدء المحادثة الصوتية</span>
            </button>
          )}
        </div>

        {status === 'live' && (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendText();
              }}
              placeholder="أو اكتب رسالة سريعة أثناء الجلسة..."
              className="editorial-input-line flex-1 px-1 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={handleSendText}
              aria-label="إرسال نص للجلسة"
              className="p-2 bg-[var(--ink)] text-[var(--bg)]"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
