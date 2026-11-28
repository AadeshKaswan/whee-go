import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Send, ArrowRight } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { AssistantMascotIcon } from '@/components/illustrations/Illustrations';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: 'ai' | 'faq-guide';
  actionLink?: { label: string; to: string };
}

const FAQ_ANSWERS: Array<{
  keywords: string[];
  question: string;
  answer: string;
  action?: { label: string; to: string };
}> = [
  {
    keywords: ['post', 'create', 'publish'],
    question: 'How do I post a ride?',
    answer:
      'Go to Post a Ride, enter your route, IST departure time, and group size, then publish. Only verified JECRC accounts can post.',
    action: { label: 'Open Post a Ride', to: '/post-ride' },
  },
  {
    keywords: ['withdraw', 'cancel interest', 'leave'],
    question: 'How do I withdraw?',
    answer:
      'Open Explore Rides or My Journeys -> Joined, and click "Withdraw Interest" on your pending or accepted request.',
    action: { label: 'Go to My Journeys', to: '/my-journeys' },
  },
  {
    keywords: ['verif', 'id card', 'pending', 'approve'],
    question: 'How does ID check work?',
    answer:
      'Upload a clear photo of your JECRC University ID card on the Verification page. An admin reviews it privately.',
    action: { label: 'Go to ID Verification', to: '/verification' },
  },
  {
    keywords: ['chat', 'message', 'locked', 'access'],
    question: 'When does chat unlock?',
    answer:
      'Private 1:1 chats unlock as soon as a ride creator accepts your request, and lock automatically once the ride finishes.',
    action: { label: 'Open Messages', to: '/messages' },
  },
  {
    keywords: ['complete', 'finish', 'end journey'],
    question: 'How do I finish a ride?',
    answer:
      'Open Ride Details or My Journeys -> Posted and select "Mark Completed" to wrap up the trip and allow peer reviews.',
    action: { label: 'Open My Journeys', to: '/my-journeys' },
  },
  {
    keywords: ['report', 'block', 'safety'],
    question: 'How do I report a user?',
    answer:
      'Use the Flag icon on any ride card or inside chat to report or block a member immediately.',
  },
  {
    keywords: ['feedback', 'bug', 'feature'],
    question: 'Where to send feedback?',
    answer:
      'Open Help & Support to send bug reports or feature ideas to the Whee-Go admin team.',
    action: { label: 'Go to Help & Support', to: '/help' },
  },
];

function matchFaq(input: string) {
  const lower = input.toLowerCase();
  return FAQ_ANSWERS.find((f) => f.keywords.some((k) => lower.includes(k)));
}

export function DriftAssistant() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      mode: 'faq-guide',
      text: 'Hi! Ask me about posting rides, ID verification, withdrawal rules, or private chats.',
    },
  ]);

  const askQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: AssistantMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setBusy(true);

    try {
      const faq = matchFaq(trimmed);
      if (user && !wheegoApi.isDemoMode()) {
        const res = await wheegoApi.askDriftAssistant(trimmed);
        if (res.mode === 'ai' && res.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              mode: 'ai',
              text: res.reply,
              actionLink: faq?.action,
            },
          ]);
          return;
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: 'faq-guide',
          text:
            faq?.answer ??
            'Whee-Go connects verified JECRC students and faculty heading the same way. Try asking about posting a ride, ID check, or chats.',
          actionLink: faq?.action,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 md:bottom-6 md:right-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Whee-Go Assistant"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#30303A]/85 bg-[#16161B] py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#F7F4F5] shadow-floating transition-transform hover:-translate-y-0.5 hover:border-[#F43F70]/50"
        >
          <AssistantMascotIcon />
          <span className="hidden font-heading sm:inline">Ride Help</span>
        </button>
      ) : (
        <div className="flex h-[460px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-[#30303A]/85 bg-[#16161B] shadow-floating">
          <div className="flex items-center justify-between border-b border-[#30303A]/70 bg-[#0B0B0E] px-4 py-3 text-[#F7F4F5]">
            <div className="flex items-center gap-2.5">
              <AssistantMascotIcon />
              <div>
                <p className="font-heading text-sm font-bold">Whee-Go Help</p>
                <p className="text-[10px] font-semibold text-[#FF7996]">
                  {wheegoApi.isDemoMode() ? 'Quick FAQ Guide' : 'Campus Ride Assistant'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-full p-1 text-[#8E8E9B] hover:bg-[#1C1C22] hover:text-[#F7F4F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#0B0B0E] p-3.5">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#F43F70] text-[#F7F4F5]'
                      : 'border border-[#30303A]/75 bg-[#16161B] text-[#F7F4F5] shadow-sm'
                  }`}
                >
                  {m.mode && (
                    <Badge tone={m.mode === 'ai' ? 'success' : 'neutral'} className="mb-1.5 text-[10px]">
                      {m.mode === 'ai' ? 'AI Assisted' : 'Quick Guide'}
                    </Badge>
                  )}
                  <p>{m.text}</p>
                  {m.actionLink && (
                    <button
                      type="button"
                      onClick={() => {
                        navigate(m.actionLink!.to);
                        setOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1 font-bold text-[#FF7996] hover:underline"
                    >
                      {m.actionLink.label}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-[#30303A]/70 bg-[#16161B] px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {FAQ_ANSWERS.slice(0, 4).map((item) => (
              <button
                key={item.question}
                type="button"
                onClick={() => void askQuestion(item.question)}
                className="whitespace-nowrap rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-2.5 py-1 text-[11px] font-semibold text-[#C8C8D2] transition-colors hover:border-[#F43F70] hover:bg-[#F43F70] hover:text-[#F7F4F5]"
              >
                {item.question}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-[#30303A]/70 bg-[#16161B] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="h-9 flex-1 rounded-full border border-[#30303A]/85 bg-[#0B0B0E] px-3.5 text-xs text-[#F7F4F5] placeholder:text-[#8E8E9B] focus-visible:border-[#F43F70] focus-visible:outline-none"
            />
            <Button type="submit" size="icon" className="h-9 w-9" disabled={busy || !input.trim()}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
