import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCursorLabel } from './LabelCursor';

export interface ChatQA {
  q: string;
  a: string;
}

interface Msg {
  id: number;
  from: 'you' | 'bot';
  text: string;
}

/**
 * A scripted chat: pick a question chip and the bot "types" a fixed answer.
 * No AI, no network. It is an FAQ that feels like a conversation.
 */
export function ScriptedChat({ items, greeting }: { items: ChatQA[]; greeting: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: 'bot', text: greeting }]);
  const [typing, setTyping] = useState(false);
  const [asked, setAsked] = useState<Set<number>>(new Set());
  const log = useRef<HTMLDivElement>(null);
  const cursor = useCursorLabel();
  const nextId = useRef(1);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, typing]);

  const ask = (i: number) => {
    if (typing) return;
    const { q, a } = items[i];
    setAsked((s) => new Set(s).add(i));
    setMsgs((m) => [...m, { id: nextId.current++, from: 'you', text: q }]);
    setTyping(true);
    const delay = Math.min(1400, 500 + a.length * 4);
    window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: nextId.current++, from: 'bot', text: a }]);
    }, delay);
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <span className="chat-avatar" aria-hidden>
          ◉
        </span>
        <div>
          <strong>Radar</strong>
          <span className="chat-status">{typing ? 'typing…' : 'online · answers instantly'}</span>
        </div>
      </div>
      <div className="chat-log" ref={log} aria-live="polite">
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div
              key={m.id}
              className={`bubble ${m.from}`}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
              {m.text}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" className="bubble bot typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <i />
              <i />
              <i />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="chat-chips">
        {items.map((it, i) => (
          <button
            key={it.q}
            type="button"
            className={`chip${asked.has(i) ? ' is-asked' : ''}`}
            onClick={() => ask(i)}
            disabled={typing}
            {...cursor('ask')}
          >
            {it.q}
          </button>
        ))}
      </div>
    </div>
  );
}
