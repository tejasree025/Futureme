import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatCurrencyFull, getMonthlyExpenses, getMonthlySavings,
  calculateSafeToSpend, getSavingsRate,
} from '../utils/calculations';
import type { AppState } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// ============================================
// MOCK AI RESPONSE ENGINE
// ============================================
function generateMockResponse(question: string, state: AppState): string {
  const q = question.toLowerCase();
  const expenses = getMonthlyExpenses(state.transactions);
  const savings = getMonthlySavings(state.transactions);
  const rate = getSavingsRate(state.transactions);
  const safeBreakdown = calculateSafeToSpend(state.transactions, state.goals, state.settings);
  const topGoal = state.goals[0];

  if (q.includes('can i spend') || q.includes('afford')) {
    const amtMatch = q.match(/\d+/);
    const amt = amtMatch ? parseInt(amtMatch[0]) : 0;
    if (amt > 0) {
      const safe = safeBreakdown.safePool;
      if (amt <= safe * 0.3) {
        return 'Yes, ' + formatCurrencyFull(amt) + ' is well within your safe spending range. Your current safe pool is **' + formatCurrencyFull(safe) + '**. Go ahead!';
      }
      if (amt <= safe) {
        return 'You technically can afford ' + formatCurrencyFull(amt) + ', but it would use ' + Math.round((amt / safe) * 100) + '% of your safe pool (' + formatCurrencyFull(safe) + '). Worth thinking about.';
      }
      return formatCurrencyFull(amt) + ' exceeds your safe spending pool of **' + formatCurrencyFull(safe) + '**. I would recommend waiting until next month or cutting back elsewhere first.';
    }
    return 'Your safe spending pool right now is **' + formatCurrencyFull(safeBreakdown.safePool) + '** — or **' + formatCurrencyFull(safeBreakdown.safePerDay) + '/day** for the next ' + safeBreakdown.remainingDays + ' days.';
  }

  if (q.includes('laptop') || q.includes('goal') || q.includes('afford my')) {
    if (topGoal) {
      const remaining = topGoal.targetAmount - topGoal.currentAmount;
      const daysToGoal = Math.max((new Date(topGoal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24), 1);
      const weekly = remaining / (daysToGoal / 7);
      const targetDateStr = new Date(topGoal.targetDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      return 'For your **' + topGoal.name + '** goal, you need **' + formatCurrencyFull(remaining) + '** more. At your current savings rate, you need to save roughly **' + formatCurrencyFull(Math.round(weekly)) + '/week** to hit your target by ' + targetDateStr + '.';
    }
    return 'You don\'t have any active goals yet. Create a goal first and I can calculate exactly when you\'ll reach it!';
  }

  if (q.includes('why') && (q.includes('save') || q.includes('saving'))) {
    const message = rate < 20
      ? 'That is below the recommended 20%. Try reducing food delivery or subscriptions to boost it.'
      : 'That is great! Keep it up.';
    return 'This month, you spent **' + formatCurrencyFull(expenses) + '** and saved **' + formatCurrencyFull(savings) + '**. Your savings rate is **' + rate.toFixed(1) + '%**. ' + message;
  }

  if (q.includes('where') && q.includes('spend')) {
    return 'Based on this month, your top spending categories are likely **food**, **subscriptions**, and **shopping**. Check the Insights page for the full breakdown with exact amounts and percentages!';
  }

  if (q.includes('how much') && q.includes('save')) {
    const recommended = Math.round(state.settings.monthlyIncome * 0.3);
    return 'A common rule is to save at least **20-30%** of your income. With your income, that is roughly **' + formatCurrencyFull(recommended) + '/month**. You are currently saving **' + formatCurrencyFull(savings) + '** this month (' + rate.toFixed(1) + '%).';
  }

  if (q.includes('500 more') || q.includes('1000 more') || q.includes('more every month')) {
    const extra = q.includes('1000') ? 1000 : 500;
    const topGoalExtra = state.goals[0];
    if (topGoalExtra) {
      const remaining = topGoalExtra.targetAmount - topGoalExtra.currentAmount;
      const monthlyNet = savings + extra;
      const months = monthlyNet > 0 ? remaining / monthlyNet : 999;
      const estimDate = new Date();
      estimDate.setMonth(estimDate.getMonth() + Math.ceil(months));
      const estimDateStr = estimDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      return 'If you save ' + formatCurrencyFull(extra) + ' more per month, you would reach your **' + topGoalExtra.name + '** goal around **' + estimDateStr + '** — about ' + Math.ceil(months) + ' months from now. That is a real difference!';
    }
    return 'Saving ' + formatCurrencyFull(extra) + ' more per month would significantly accelerate your goals. Create a savings goal to see the exact impact!';
  }

  if (q.includes('safe') || q.includes('today') || q.includes('daily')) {
    return 'Your safe daily spend today is **' + formatCurrencyFull(safeBreakdown.safePerDay) + '**. This is calculated from your current balance minus goal reserves, emergency fund, and expected remaining expenses — divided by ' + safeBreakdown.remainingDays + ' days left in the month.';
  }

  return 'I am your Money Coach! I can help you understand:\n\n- **"Can I spend X this week?"** - I will check your safe spending pool\n- **"When can I afford my laptop?"** - Based on your savings rate\n- **"Where am I spending too much?"** - Category analysis\n- **"How much should I save every week?"** - Personalized targets\n- **"If I save more, when will I reach my goal?"** - Scenario modeling\n\nWhat would you like to know?';
}

// ============================================
// COACH PAGE
// ============================================
const Coach: React.FC = () => {
  const { state } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hey! I am your **Money Coach** — powered by your personal spending data.\n\nI can answer questions like:\n\n- "Can I spend Rs 2,000 this week?"\n- "When can I afford my laptop?"\n- "Where am I spending too much?"\n- "If I save Rs 500 more per month, when will I reach my goal?"\n\nWhat is on your mind?',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMessage: Message = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateMockResponse(userMessage.content, state);
      setMessages(prev => [...prev, {
        id: 'msg-' + Date.now() + '-ai',
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      }]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  const QUICK_QUESTIONS = [
    'Can I spend Rs 2,000 this week?',
    'When can I afford my laptop?',
    'Why didn\'t I save much this month?',
    'If I save Rs 500 more per month, when will I reach my goal?',
  ];

  const renderContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      const withBold = line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>');
      if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
      return (
        <p
          key={i}
          style={{ margin: '3px 0', lineHeight: 1.6, fontSize: 14 }}
          dangerouslySetInnerHTML={{ __html: withBold }}
        />
      );
    });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40,
            background: 'var(--accent-purple-muted)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={20} color="var(--accent-purple)" />
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Money Coach</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--accent-green)',
                animation: 'pulse-glow 2s infinite',
              }} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Using your personal data · Mock AI (Phase 1)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick questions */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '1rem' }}>
        {QUICK_QUESTIONS.map(q => (
          <button
            key={q}
            onClick={() => setInput(q)}
            className="chip"
            style={{ fontSize: 12 }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 12,
        padding: '4px 0', marginBottom: 12,
      }}>
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              display: 'flex', gap: 10,
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              alignItems: 'flex-start',
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'assistant' ? 'var(--accent-purple-muted)' : 'var(--bg-hover)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {msg.role === 'assistant'
                ? <Bot size={15} color="var(--accent-purple)" />
                : <User size={15} color="var(--text-secondary)" />}
            </div>
            <div style={{
              maxWidth: '80%',
              background: msg.role === 'assistant' ? 'var(--bg-surface)' : 'var(--accent-purple-muted)',
              border: '1px solid ' + (msg.role === 'assistant' ? 'var(--border)' : 'rgba(167,139,250,0.3)'),
              borderRadius: msg.role === 'assistant' ? '4px 12px 12px 12px' : '12px 4px 12px 12px',
              padding: '12px 14px',
              color: 'var(--text-secondary)',
            }}>
              {renderContent(msg.content)}
              <p style={{
                fontSize: 11, color: 'var(--text-disabled)',
                margin: '6px 0 0',
                textAlign: msg.role === 'user' ? 'right' : 'left',
              }}>
                {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--accent-purple-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bot size={15} color="var(--accent-purple)" />
            </div>
            <div style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border)',
              borderRadius: '4px 12px 12px 12px', padding: '12px 14px',
              display: 'flex', gap: 4, alignItems: 'center',
            }}>
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: 'var(--accent-purple)',
                    opacity: 0.5 + i * 0.25,
                    animation: 'pulse-glow 1s infinite',
                    animationDelay: i * 0.2 + 's',
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          className="form-input"
          type="text"
          placeholder="Ask me anything about your money..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          style={{ flex: 1 }}
          id="coach-input"
        />
        <button
          className="btn btn-primary"
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          id="coach-send"
          style={{ padding: '10px 14px' }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};

export default Coach;
