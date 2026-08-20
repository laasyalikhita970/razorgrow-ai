import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  ShoppingBag,
  RefreshCw,
  Zap,
} from 'lucide-react';

export default function ChatInterface({
  messages = [],
  onSendMessage,
  onOpenCheckout,
  isProcessing,
  quickPrompts = [],
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    onSendMessage(input);
    setInput('');
  };

  const handlePromptClick = (promptText) => {
    if (isProcessing) return;
    onSendMessage(promptText);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/60 rounded-2xl border border-slate-800 p-4 lg:p-6 overflow-hidden">
      {/* Agent Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-sky-500 to-emerald-400 p-[2px]">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Bot className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-100 text-base">RazorGrow Sales Agent</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Bounded Execution
              </span>
            </div>
            <p className="text-xs text-slate-400">Autonomous merchant sales & order drafting</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs text-slate-400 bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 rounded-lg">
            ⚡ Structured AI Output
          </span>
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'agent' && (
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 text-blue-400" />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[78%] flex flex-col gap-2.5 ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              {/* Text Bubble */}
              <div
                className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-500/10'
                    : 'bg-slate-950/80 text-slate-200 border border-slate-800 rounded-bl-none'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>

              {/* Recommended Product Preview Card */}
              {msg.recommendedProducts && msg.recommendedProducts.length > 0 && !msg.orderDraft && (
                <div className="w-full grid grid-cols-1 gap-2 mt-1">
                  {msg.recommendedProducts.map((prod) => (
                    <div
                      key={prod._id || prod.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 transition-all"
                    >
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-12 h-12 rounded-lg object-cover bg-slate-900 border border-slate-800 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-slate-200 truncate">{prod.name}</h4>
                        <p className="text-[11px] text-slate-400 truncate">{prod.category}</p>
                        <span className="text-xs font-bold text-blue-400 font-mono">
                          ₹{prod.price?.toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={() => onSendMessage(`I want to buy the ${prod.name}`)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 shrink-0 transition-colors"
                      >
                        Buy This
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upsell / Cross-sell Suggestion Card */}
              {msg.upsellProduct && msg.upsellProduct.product && !msg.orderDraft && (
                <div className="w-full p-3 rounded-xl bg-gradient-to-r from-blue-950/40 via-purple-950/30 to-slate-950 border border-blue-500/30 text-xs mt-1">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-semibold text-sky-300 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
                      Smart Upsell Opportunity
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">
                      +₹{msg.upsellProduct.product.price?.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] mb-2">{msg.upsellProduct.reason}</p>
                  <button
                    onClick={() =>
                      onSendMessage(
                        `Add the ${msg.upsellProduct.product.name} to my bundle and build checkout draft`
                      )
                    }
                    className="w-full py-1.5 px-3 rounded-lg bg-blue-600/80 hover:bg-blue-600 text-white font-medium text-xs flex items-center justify-center gap-1 transition-all"
                  >
                    <span>Bundle {msg.upsellProduct.product.name}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Order Draft Safety Guardrail Card */}
              {msg.orderDraft && (
                <div className="w-full p-4 rounded-2xl bg-slate-950 border-2 border-emerald-500/40 shadow-xl shadow-emerald-500/5 mt-1">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide">
                          AI Prepared Order Draft
                        </h4>
                        <span className="text-[10px] text-slate-400">Ready for Human Approval</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold">
                      STATUS: DRAFT
                    </span>
                  </div>

                  {/* Items list */}
                  <div className="py-2.5 space-y-1.5">
                    {msg.orderDraft.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-xs">
                        <span className="text-slate-300">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-mono text-slate-100 font-medium">
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center mb-3">
                    <span className="text-xs text-slate-400 font-medium">Total Payable Amount:</span>
                    <span className="text-base font-bold text-emerald-400 font-mono">
                      ₹{msg.orderDraft.totalAmount?.toLocaleString()}
                    </span>
                  </div>

                  {/* Guardrail explanation */}
                  <div className="mb-3 p-2 rounded-lg bg-blue-950/40 border border-blue-500/20 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-300 leading-tight">
                      <strong>Bounded Safety Rule:</strong> AI cannot auto-charge accounts. Please verify
                      details to open the Razorpay payment window.
                    </p>
                  </div>

                  <button
                    onClick={() => onOpenCheckout(msg.orderDraft)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-400 hover:to-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.01]"
                  >
                    <span>Authorize & Open Razorpay Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <span className="text-[10px] text-slate-500 font-mono px-1">
                {msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {isProcessing && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-blue-400 animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 rounded-bl-none text-xs text-slate-400 flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span>Agent reasoning & checking catalog stock...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Suggestion Pills */}
      <div className="pt-2 pb-3 border-t border-slate-800/80">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handlePromptClick(prompt)}
              disabled={isProcessing}
              className="text-[11px] text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-lg px-2.5 py-1 whitespace-nowrap transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              <Zap className="w-3 h-3 text-sky-400" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Field */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for recommendations, bundle upsells, or say 'I want to checkout'..."
          disabled={isProcessing}
          className="flex-1 bg-slate-950 border border-slate-700/80 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || isProcessing}
          className="p-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white shadow-md shadow-blue-500/20 transition-all shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
