import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Sparkles,
  ShoppingBag,
  Bot,
  FileText,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';
import ProductCatalog from './components/ProductCatalog';
import ChatInterface from './components/ChatInterface';
import CheckoutModal from './components/CheckoutModal';
import AuditTrail from './components/AuditTrail';

export default function App() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [sessionId] = useState(`session_${Date.now()}_${Math.random().toString(36).substring(7)}`);
  const [activeTab, setActiveTab] = useState('split'); // 'split' | 'catalog' | 'audit'
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [isLogsLoading, setIsLogsLoading] = useState(false);
  const [isAgentProcessing, setIsAgentProcessing] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeOrderDraft, setActiveOrderDraft] = useState(null);
  const [apiStatus, setApiStatus] = useState('connecting');

  const [messages, setMessages] = useState([
    {
      role: 'agent',
      content: `👋 Hello! I am **RazorGrow AI**, your autonomous sales copilot for this store.\n\nI can recommend products tailored to your workflow, suggest smart bundle upgrades, and draft authorized Razorpay checkouts for you.\n\n🛡️ *Safety Rule: I operate with bounded execution. All orders are drafted and require your final authorization before payment.*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const quickPrompts = [
    'Recommend a complete WFH productivity setup',
    'Tell me about the AuraSound Pro Wireless Earbuds',
    'I want to buy the ApexTactile Mechanical Keyboard',
    'Can you upsell me a combo for my laptop?',
  ];

  // Fetch initial catalog and check backend health
  useEffect(() => {
    fetchProducts();
    fetchLogs();
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const res = await axios.get('/api/health');
      setApiStatus(res.data.status === 'online' ? 'online' : 'degraded');
    } catch {
      setApiStatus('offline');
    }
  };

  const fetchProducts = async () => {
    setIsCatalogLoading(true);
    try {
      const res = await axios.get('/api/agent/products');
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setIsCatalogLoading(false);
    }
  };

  const fetchLogs = async () => {
    setIsLogsLoading(true);
    try {
      const res = await axios.get('/api/agent/logs', { params: { sessionId, limit: 100 } });
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setIsLogsLoading(false);
    }
  };

  const handleSendMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

    const newMsg = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsAgentProcessing(true);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await axios.post('/api/agent/chat', {
        message: userMessage,
        sessionId,
        history: historyPayload,
      });

      if (res.data.success) {
        const agentReply = {
          role: 'agent',
          content: res.data.reply,
          recommendedProducts: res.data.recommendedProducts,
          upsellProduct: res.data.upsellProduct,
          orderDraft: res.data.orderDraft,
          aiReasoning: res.data.aiReasoning,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, agentReply]);
        fetchLogs(); // refresh audit trail with new log
      }
    } catch (err) {
      console.error('Agent chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          content: 'I apologize, but I encountered a momentary connection issue. Please try again!',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsAgentProcessing(false);
    }
  };

  const handleSelectProduct = (product) => {
    handleSendMessage(`Tell me more about the ${product.name} and why I should buy it.`);
  };

  const handleQuickBuy = (product) => {
    handleSendMessage(`I want to checkout and buy the ${product.name}. Please prepare my order draft.`);
  };

  const handleOpenCheckout = (orderDraft) => {
    setActiveOrderDraft(orderDraft);
    setIsCheckoutOpen(true);
  };

  const handlePaymentSuccess = (order) => {
    fetchProducts(); // Refresh stock
    fetchLogs(); // Refresh logs

    setMessages((prev) => [
      ...prev,
      {
        role: 'agent',
        content: `🎉 **Order Authorized & Confirmed!**\n\nPayment of **₹${order.totalAmount?.toLocaleString()}** was authenticated on Razorpay.\n\n- **Order ID:** \`${order._id}\`\n- **Razorpay Order:** \`${order.razorpayOrderId}\`\n- **Payment ID:** \`${order.razorpayPaymentId}\`\n\nThank you for shopping with RazorGrow AI! Is there anything else I can help you with today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handlePaymentFailure = (reason) => {
    fetchLogs();
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-16 shrink-0 bg-slate-900/90 border-b border-slate-800 px-4 lg:px-8 flex items-center justify-between z-30">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-sky-400 to-emerald-400 p-[2px]">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-slate-100 text-lg tracking-tight">
                Razor<span className="agent-gradient-text">Grow AI</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wider">
                Track 1 • Agentic Commerce
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Bounded Autonomous Sales & Razorpay Checkout Agent
            </p>
          </div>
        </div>

        {/* Center Tabs for Navigation */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveTab('split')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'split' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Workspace</span>
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'catalog' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Catalog</span>
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all relative ${
              activeTab === 'audit' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Audit Trail</span>
            {logs.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            )}
          </button>
        </div>

        {/* Right Status & Safety Indicator */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                apiStatus === 'online' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            ></span>
            <span className="text-slate-400">API:</span>
            <span className="text-slate-200 uppercase">{apiStatus}</span>
          </div>

          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 text-xs font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden lg:inline">Safety Guardrails Active</span>
          </div>
        </div>
      </header>

      {/* Main App Body */}
      <main className="flex-1 p-4 lg:p-6 overflow-hidden">
        {activeTab === 'split' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full overflow-hidden">
            {/* Left 5 Cols: Product Catalog */}
            <div className="lg:col-span-5 h-full overflow-hidden">
              <ProductCatalog
                products={products}
                onSelectProduct={handleSelectProduct}
                onQuickBuy={handleQuickBuy}
                isLoading={isCatalogLoading}
              />
            </div>

            {/* Right 7 Cols: Bounded Sales Agent Chat */}
            <div className="lg:col-span-7 h-full overflow-hidden">
              <ChatInterface
                messages={messages}
                onSendMessage={handleSendMessage}
                onOpenCheckout={handleOpenCheckout}
                isProcessing={isAgentProcessing}
                quickPrompts={quickPrompts}
              />
            </div>
          </div>
        )}

        {activeTab === 'catalog' && (
          <div className="h-full max-w-6xl mx-auto">
            <ProductCatalog
              products={products}
              onSelectProduct={(p) => {
                handleSelectProduct(p);
                setActiveTab('split');
              }}
              onQuickBuy={(p) => {
                handleQuickBuy(p);
                setActiveTab('split');
              }}
              isLoading={isCatalogLoading}
            />
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="h-full max-w-5xl mx-auto">
            <AuditTrail logs={logs} onRefresh={fetchLogs} isLoading={isLogsLoading} />
          </div>
        )}
      </main>

      {/* Checkout Modal with Bounded Price Verification & Razorpay */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        orderDraft={activeOrderDraft}
        sessionId={sessionId}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentFailure={handlePaymentFailure}
      />
    </div>
  );
}
