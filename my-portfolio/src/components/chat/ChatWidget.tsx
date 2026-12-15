import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Send, X } from 'lucide-react';
import Jamelet from '../mascot/Jamelet';
import ChatMessage from './ChatMessage';
import { suggestedQuestions } from '../../../shared/portfolio';
import type { JameletChatController } from '../../hooks/useJameletChat';

interface ChatWidgetProps {
  controller: JameletChatController;
}

/**
 * Floating companion: a squared launcher plate, an invitation note on every
 * visit, and a flat editorial chat panel. Mobile gets a bottom drawer;
 * desktop gets a floating 400px window.
 */
const ChatWidget = ({ controller }: ChatWidgetProps) => {
  const { open, messages, typing, toggle, send, suggestionsVisible, close } = controller;
  const [draft, setDraft] = useState('');
  // Greet on every visit — the bubble shows each time the portfolio loads.
  const [showBubble, setShowBubble] = useState(true);
  // Project case studies are full-screen dialogs; hide Jamelet so it cannot
  // cover their action buttons on small screens.
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const dismissBubble = () => {
    setShowBubble(false);
  };

  const onLauncher = () => {
    dismissBubble();
    toggle();
  };

  const showSuggestions = suggestionsVisible || messages.length <= 1; // greeting or /suggest

  // Autoscroll on new messages / typing.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  // Hide the floating companion while a project case study is open.
  useEffect(() => {
    const sync = () =>
      setProjectDialogOpen(
        Boolean(
          document.querySelector('[role="dialog"][aria-labelledby="project-detail-title"]')
        )
      );
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Focus input when panel opens; Escape closes.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // A project case study is a modal dialog; let it own Escape so the two
      // overlays cannot close each other at the same time.
      if (document.querySelector('[role="dialog"][aria-labelledby="project-detail-title"]')) return;
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  // Return focus to the launcher after the panel closes.
  useEffect(() => {
    if (wasOpenRef.current && !open) launcherRef.current?.focus();
    wasOpenRef.current = open;
  }, [open]);

  // Lock background scrolling while the mobile drawer is open.
  useEffect(() => {
    if (!open) return;
    if (!window.matchMedia('(max-width: 639px)').matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft.trim() || typing) return;
    send(draft);
    setDraft('');
  };

  if (projectDialogOpen) return null;

  const lastMessage = messages[messages.length - 1];
  const announcement = lastMessage?.role === 'assistant' ? lastMessage.text : '';

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-5 right-5 z-50 flex items-end gap-3">
        <AnimatePresence>
          {showBubble && !open && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className="relative mb-2 hidden max-w-[230px] border border-border/80 bg-bg-card px-4 py-3 pr-8 text-[13px] leading-relaxed text-text-primary shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] sm:block"
              role="status"
            >
              Ask me about James&rsquo;s projects!
              <button
                type="button"
                onClick={dismissBubble}
                aria-label="Dismiss message"
                className="absolute right-1.5 top-1.5 grid size-6 place-items-center text-text-secondary transition-colors hover:text-text-primary focus-visible:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                <X size={12} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={launcherRef}
          type="button"
          onClick={onLauncher}
          aria-label={open ? 'Close chat with Jamelet' : 'Open chat with Jamelet'}
          aria-expanded={open}
          aria-controls="jamelet-panel"
          aria-haspopup="dialog"
          animate={
            !open && !reduced ? { rotate: [0, -6, 6, -4, 4, 0], y: [0, -6, 0] } : { rotate: 0, y: 0 }
          }
          transition={
            !open && !reduced
              ? { duration: 1.6, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }
              : { duration: 0.2 }
          }
          whileHover={reduced ? undefined : { scale: 1.04 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          className="group relative grid size-[76px] shrink-0 place-items-center overflow-hidden border border-border/80 bg-bg-card shadow-[0_18px_44px_-24px_rgba(0,0,0,0.9)] transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 border border-border/45"
          />
          <Jamelet
            state={open || typing ? 'responding' : showBubble ? 'greeting' : 'idle'}
            className="relative h-16 w-16"
          />
        </motion.button>
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="jamelet-panel"
            role="dialog"
            aria-label="Chat with Jamelet"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] flex-col overflow-hidden border-t border-border/80 bg-bg-card shadow-2xl sm:inset-x-auto sm:bottom-28 sm:right-6 sm:h-[min(62vh,560px)] sm:w-[400px] sm:border"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border/80 bg-bg-dark/60 px-4 py-3">
              <span className="grid size-10 shrink-0 place-items-center overflow-hidden border border-border/70 bg-bg-primary">
                <Jamelet state={typing ? 'thinking' : 'responding'} className="h-9 w-9" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xl font-medium leading-none text-text-primary">
                  Jamelet
                </p>
                <p className="mt-1 text-[10px] font-medium uppercase leading-[1.5] tracking-[0.14em] text-text-secondary">
                  Portfolio concierge
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close chat"
                className="grid size-8 shrink-0 place-items-center border border-border/70 text-text-secondary transition-colors hover:border-primary/50 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {announcement}
            </p>
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
              {messages.map((m) => (
                <ChatMessage key={m.id} message={m} onAction={close} />
              ))}

              {showSuggestions && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => send(question)}
                      className="border border-border/70 px-2.5 py-1.5 text-left text-xs text-text-secondary transition-colors hover:border-primary/50 hover:bg-primary/10 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}

              {typing && (
                <div className="flex w-full justify-start">
                  <div className="flex items-center gap-1.5 border border-border/70 bg-bg-dark/60 px-3.5 py-3">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="size-1.5 animate-typing-dot rounded-full bg-primary-soft"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                    <span className="sr-only">Jamelet is typing</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={onSubmit}
              className="flex items-center gap-2 border-t border-border/80 bg-bg-dark/40 px-3 py-3"
            >
              <label htmlFor="jamelet-input" className="sr-only">
                Message Jamelet
              </label>
              <input
                id="jamelet-input"
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask about James…"
                autoComplete="off"
                className="h-10 min-w-0 flex-1 border border-border/70 bg-bg-primary/60 px-3 text-sm text-text-primary placeholder:text-text-secondary/80 focus:border-primary-light focus:outline-none focus:ring-1 focus:ring-primary-light"
              />
              <button
                type="submit"
                disabled={!draft.trim() || typing}
                aria-label="Send message"
                className="grid size-10 shrink-0 place-items-center bg-primary text-white transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:ring-offset-bg-card disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
