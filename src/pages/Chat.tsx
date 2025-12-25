import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
const API_BASE = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:5000';

interface ChatProps {
  onRefresh?: () => void;
}

const Chat = ({ onRefresh }: ChatProps) => {
  const [messages, setMessages] = useState<Array<{ role: string; text: string }>>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // scroll to bottom when messages update
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    const userMsg = text.trim();
    setMessages((m) => [...m, { role: 'user', text: userMsg }]);
    setText('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg }),
      });

      if (!res.ok) {
        const body = await res.text();
        setMessages((m) => [...m, { role: 'system', text: `Error: ${body}` }]);
      } else {
        const data = await res.json();
        const responses: string[] = data.responses || [];
        responses.forEach((r) => setMessages((m) => [...m, { role: 'bot', text: r }]));
        // Refresh notes so UI reflects agent actions
        if (onRefresh) onRefresh();
      }
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'system', text: `Error: ${e?.message || e}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-lg font-semibold mb-4">Botzi — Chat</h2>

      <div className="bg-background/50 rounded-2xl p-4 max-w-2xl mx-auto shadow-inner">
        <div ref={containerRef} className="h-80 overflow-y-auto space-y-4 px-2 py-1">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex items-end ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role !== 'user' && (
                <img src="/assets/bot-logo.svg" alt="Botzi" className="w-8 h-8 rounded-full flex-shrink-0 mr-3" />
              )}

              <div className={`max-w-[70%] p-3 rounded-xl text-sm ${m.role === 'user' ? 'bg-yellow-500 text-black rounded-br-2xl' : m.role === 'bot' ? 'bg-slate-700 text-white rounded-bl-2xl' : 'bg-red-600 text-white'}`}>
                {m.text}
              </div>

              {m.role === 'user' && (
                <img src="/assets/user-icon.svg" alt="You" className="w-8 h-8 rounded-full flex-shrink-0 ml-3" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Input placeholder="Type a command or ask something to Botzi" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} className="rounded-full" />
          <Button onClick={send} disabled={loading} className="rounded-full bg-yellow-500 text-black hover:brightness-95">{loading ? 'Sending...' : 'Send'}</Button>
        </div>

        <div className="text-xs text-muted-foreground mt-3">Hint: Use commands like "add note shopping", "delete note shopping", "archive testnote1" and Botzi will update notes.</div>
      </div>
    </div>
  );
};

export default Chat;
