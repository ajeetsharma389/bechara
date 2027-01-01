import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { DisclaimerBanner } from './DisclaimerBanner';
import { MediaEmbed } from './MediaEmbed';
import { RichText } from './RichText';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  urgentNotice?: string;
}

const SESSION_KEY = 'mif_chat_session_id_v1';

function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = `sess_${Math.random().toString(36).slice(2, 12)}_${Date.now().toString(36)}`;
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return 'anonymous';
  }
}

export function AssistantView() {
  const { content } = useSiteContent();
  const a = content.assistant;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number>(15);
  const [limit, setLimit] = useState<number>(15);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const sessionIdRef = useRef<string>('anonymous');

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();
    fetch('/api/chat/quota', {
      headers: { 'X-Session-Id': sessionIdRef.current },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.remaining === 'number') {
          setRemaining(data.remaining);
          if (typeof data.limit === 'number') setLimit(data.limit);
        }
      })
      .catch(() => {
        // Keep default display gracefully
      });
  }, []);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading || remaining <= 0) return;

    setError(null);
    setInput('');

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: question,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Id': sessionIdRef.current,
        },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (typeof data.remaining === 'number') {
        setRemaining(data.remaining);
      }

      if (!response.ok) {
        setError(
          typeof data.error === 'string'
            ? data.error
            : 'Unable to get an answer right now. Please try again.'
        );
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: typeof data.reply === 'string' ? data.reply : '',
        urgentNotice: typeof data.urgentNotice === 'string' ? data.urgentNotice : undefined,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError('Network error while contacting the assistant. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-8">
      <header className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[13px] font-medium text-[#0D7A67]">
              {a.kicker}
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#122621]">
              <RichText text={a.title} />
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-[#435A53]">
              <RichText text={a.subtitle} />
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p
              data-testid="chat-quota"
              className="font-mono text-[14px] font-semibold text-[#0B4639] tabular-nums"
            >
              {remaining} / {limit} left today
            </p>
            <p className="text-[12px] text-[#516861]">Resets daily</p>
          </div>
        </div>

        <DisclaimerBanner
          title={a.disclaimerTitle}
          body={a.disclaimerBody}
        />
        <MediaEmbed media={a.heroMedia} />
      </header>

      {/* Main chat shell */}
      <section className="rounded-2xl border border-[#DCE6E2] bg-white overflow-hidden flex flex-col min-h-[520px]">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-[#E5EDE9] bg-[#F3F8F6] px-5 py-3.5">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[#122621]">
            <MessageSquare className="h-4 w-4 text-[#0D7A67]" />
            <span>Male Infertility First Assistant</span>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#516861] hover:text-[#122621]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New thread</span>
            </button>
          )}
        </div>

        {/* Messages area */}
        <div className="flex-1 space-y-5 p-5 sm:p-7 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="space-y-6 py-4">
              <div className="max-w-lg space-y-2">
                <h2 className="font-serif text-[22px] font-bold text-[#122621]">
                  What would you like to understand today?
                </h2>
                <p className="text-[14px] leading-relaxed text-[#435A53]">
                  Pick a starting question below, or type in your own words. There are no awkward questions here.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {a.starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendQuestion(prompt)}
                    disabled={loading || remaining <= 0}
                    className="rounded-xl border border-[#DCE6E2] bg-[#F8FBFA] px-4 py-3.5 text-left text-[14px] leading-snug text-[#122621] hover:border-[#0D7A67] hover:bg-[#EFF6F3] transition-colors disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.urgentNotice && (
                  <div className="mb-2.5 max-w-[88%] rounded-xl border border-[#EED592] bg-[#FFF7DC] px-4 py-3 text-[13px] text-[#7C4A00] flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#965B00]" />
                    <span className="font-medium">{msg.urgentNotice}</span>
                  </div>
                )}
                <div
                  className={`max-w-[88%] rounded-2xl px-5 py-3.5 text-[15px] leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0B4639] text-white'
                      : 'border border-[#DCE6E2] bg-[#F7FAF8] text-[#122621]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-2.5 text-[14px] text-[#516861]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0D7A67]" />
              <span>Preparing a calm, brief answer…</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#EED592] bg-[#FFF7DC] px-4 py-3.5 text-[14px] text-[#7C4A00] flex items-start gap-2.5"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#965B00]" />
              <span>{error}</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#E5EDE9] bg-[#F9FCFB] p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label htmlFor="assistant-question" className="sr-only">
              Ask a question about male infertility or IVF
            </label>
            <textarea
              id="assistant-question"
              rows={2}
              maxLength={1200}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuestion(input);
                }
              }}
              placeholder={
                remaining <= 0
                  ? 'Daily free limit reached — explore the guides above or return tomorrow.'
                  : 'Ask about diagnosis, sperm reports, IVF steps, costs in ₹, or clinic checks…'
              }
              disabled={loading || remaining <= 0}
              className="flex-1 resize-none rounded-xl border border-[#DCE6E2] bg-white px-4 py-3 text-[15px] text-[#122621] placeholder:text-[#789188] focus:border-[#0D5B4B] focus:outline-none focus:ring-2 focus:ring-[#0D5B4B]/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading || remaining <= 0}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#0B4639] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#0D5B4B] transition-colors disabled:opacity-45 whitespace-nowrap"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-[12px] text-[#5B736B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0D7A67]" />
            <span><RichText text={a.privacyNote} /></span>
          </p>
        </form>
      </section>
    </div>
  );
}
