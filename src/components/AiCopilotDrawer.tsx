import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { apiClient } from '../lib/api';
import { CopilotMessage } from '../types';

export const AiCopilotDrawer: React.FC = () => {
  const { isCopilotOpen, setIsCopilotOpen, settings, analytics } = useBusiness();

  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: `Habari! Mimi ni Duka Copilot, mshauri wako wa biashara. Leo umefikisha mauzo ya ${settings.currency} ${(analytics?.todaySales || 0).toLocaleString()} na una madeni ya ${settings.currency} ${(analytics?.totalOutstandingDebt || 0).toLocaleString()} kwa wateja.\n\nUna swali lolote kuhusu faida, restocking, au kurecover madeni?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionSuggestions: [
        'Pika ripoti ya mauzo na faida leo',
        'Nipe ushauri wa kukusanya madeni haraka',
        'Bidhaa zipi ziko chini ya kiwango (Restock)?'
      ]
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isCopilotOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputPrompt;
    if (!text.trim() || loading) return;

    const userMsg: CopilotMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setLoading(true);

    try {
      const response = await apiClient.askCopilot(text);
      const assistantMsg: CopilotMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionSuggestions: response.actionSuggestions
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-err-${Date.now()}`,
          sender: 'assistant',
          text: `Samahani, kuna hitilafu kidogo katika mawasiliano ya AI: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg h-full flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200 border-l border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="p-4 border-b border-purple-800/40 flex items-center justify-between bg-gradient-to-r from-purple-700 via-indigo-800 to-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm tracking-tight">Duka Copilot AI</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/40 text-purple-100 border border-purple-400/30">
                  Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-[11px] text-purple-200">
                AI Business Advisor for Kenyan Retail & SMEs
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCopilotOpen(false)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Context Strip */}
        <div className="bg-purple-50 dark:bg-purple-950/40 px-4 py-2 border-b border-purple-100 dark:border-purple-900/60 flex items-center justify-between text-[11px] text-purple-950 dark:text-purple-200">
          <span>Today: <strong>{settings.currency} {(analytics?.todaySales || 0).toLocaleString()}</strong></span>
          <span>Profit: <strong>+{settings.currency} {(analytics?.todayProfit || 0).toLocaleString()}</strong></span>
          <span>Madeni: <strong>{settings.currency} {(analytics?.totalOutstandingDebt || 0).toLocaleString()}</strong></span>
        </div>

        {/* Conversation Message List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-purple-700 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] space-y-2`}>
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-slate-900 dark:bg-purple-700 text-white rounded-tr-xs shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-xs whitespace-pre-wrap border border-slate-200/70 dark:border-slate-700/70 shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>

                <div
                  className={`text-[10px] text-slate-400 dark:text-slate-500 ${
                    msg.sender === 'user' ? 'text-right' : 'text-left'
                  }`}
                >
                  {msg.timestamp}
                </div>

                {/* Suggestions pill buttons */}
                {msg.actionSuggestions && msg.actionSuggestions.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {msg.actionSuggestions.map((sugg, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(sugg)}
                        className="w-full text-left p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-[11px] text-purple-900 dark:text-purple-200 font-semibold flex items-center justify-between transition-colors"
                      >
                        <span>{sugg}</span>
                        <ArrowRight className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-purple-700 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-950/60 border border-purple-200/60 dark:border-purple-800 rounded-2xl text-xs text-purple-800 dark:text-purple-200 font-medium">
                Duka Copilot is analyzing store data and thinking...
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask Copilot (e.g. Bei ya unga leo, andika SMS ya ofa)..."
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !inputPrompt.trim()}
              className="p-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold transition-colors disabled:opacity-40 shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
