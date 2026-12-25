import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Send, X } from 'lucide-react';
import { getSummary, listMeetings } from '../api.js';
import { getChatReply, QUICK_CHIPS } from '../chatbot.js';
import { useCurrency } from '../CurrencyContext.jsx';
import { useUi } from '../UiContext.jsx';

const WELCOME = {
  id: 0,
  from: 'bot',
  text: 'Hi! I am the MeetCost helper. Ask me about today’s meeting cost, or tap a quick chip below.',
};

// A floating chat helper. It runs fully in the browser and reads the same
// summary and meeting list that the dashboard already uses.
export default function MeetCostChat() {
  const { isChatOpen, setChatOpen } = useUi();
  const { currency } = useCurrency();
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const dataRef = useRef(null);
  const loadRef = useRef(null);
  const timers = useRef([]);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const nextId = useRef(1);

  const loadData = useCallback(() => {
    if (dataRef.current) return Promise.resolve(dataRef.current);
    if (!loadRef.current) {
      loadRef.current = Promise.all([getSummary({}), listMeetings({})])
        .then(([summary, meetings]) => {
          const data = { summary, meetings };
          dataRef.current = data;
          return data;
        })
        .catch(() => {
          loadRef.current = null;
          return null;
        });
    }
    return loadRef.current;
  }, []);

  // Refresh the numbers each time the chat opens, so they match the page.
  useEffect(() => {
    if (!isChatOpen) return undefined;
    dataRef.current = null;
    loadRef.current = null;
    loadData();
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 240);
    return () => clearTimeout(focusTimer);
  }, [isChatOpen, loadData]);

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  async function ask(raw) {
    const question = raw.trim();
    if (!question || isTyping) return;
    setMessages((current) => [...current, { id: nextId.current++, from: 'user', text: question }]);
    setInput('');
    setIsTyping(true);

    const data = await loadData();
    const timer = setTimeout(() => {
      const reply = getChatReply(question, data ?? {}, currency);
      setMessages((current) => [...current, { id: nextId.current++, from: 'bot', text: reply }]);
      setIsTyping(false);
    }, 550);
    timers.current.push(timer);
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') setChatOpen(false);
  }

  return (
    <div className="chat-widget" onKeyDown={handleKeyDown}>
      <AnimatePresence>
        {isChatOpen && (
          <motion.section
            id="meetcost-chat"
            className="chat-panel"
            aria-label="MeetCost chat"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
          >
            <header className="chat-head">
              <div className="chat-identity">
                <span className="chat-avatar" aria-hidden="true">
                  <MessageCircle size={16} />
                </span>
                <div>
                  <strong>MeetCost helper</strong>
                  <span className="chat-status">Runs in your browser</span>
                </div>
              </div>
              <button
                type="button"
                className="chat-close"
                aria-label="Close chat"
                onClick={() => setChatOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <div
              className="chat-messages"
              ref={listRef}
              role="log"
              aria-live="polite"
              aria-label="Chat messages"
            >
              {messages.map((message) => (
                <p key={message.id} className={`chat-bubble chat-${message.from}`}>
                  {message.text}
                </p>
              ))}
              {isTyping && (
                <p className="chat-bubble chat-bot chat-typing" aria-label="Helper is typing">
                  <span />
                  <span />
                  <span />
                </p>
              )}
            </div>

            <div className="chat-chips" aria-label="Quick questions">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="chat-chip"
                  disabled={isTyping}
                  onClick={() => ask(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              className="chat-form"
              onSubmit={(event) => {
                event.preventDefault();
                ask(input);
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={200}
                placeholder="Ask about meeting costs…"
                aria-label="Ask MeetCost"
                onChange={(event) => setInput(event.target.value)}
              />
              <button
                type="submit"
                className="chat-send"
                aria-label="Send message"
                disabled={!input.trim() || isTyping}
              >
                <Send size={17} aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        className="chat-launcher"
        aria-label={isChatOpen ? 'Close chat' : 'Open MeetCost chat'}
        aria-expanded={isChatOpen}
        aria-controls={isChatOpen ? 'meetcost-chat' : undefined}
        onClick={() => setChatOpen(!isChatOpen)}
      >
        {isChatOpen ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
      </button>
    </div>
  );
}
