import React, { useState } from 'react';
import {
  FileText,
  RefreshCw,
  Clock,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Code,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export default function AuditTrail({ logs = [], onRefresh, isLoading }) {
  const [filterType, setFilterType] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  const actionColors = {
    recommendation: {
      bg: 'bg-blue-950/80',
      border: 'border-blue-700/60',
      text: 'text-blue-400',
      label: 'RECOMMENDATION',
    },
    upsell: {
      bg: 'bg-purple-950/80',
      border: 'border-purple-700/60',
      text: 'text-purple-400',
      label: 'SMART UPSELL',
    },
    checkout_draft: {
      bg: 'bg-amber-950/80',
      border: 'border-amber-700/60',
      text: 'text-amber-400',
      label: 'CHECKOUT DRAFT',
    },
    payment_verify: {
      bg: 'bg-emerald-950/80',
      border: 'border-emerald-700/60',
      text: 'text-emerald-400',
      label: 'PAYMENT VERIFIED',
    },
    payment_failed: {
      bg: 'bg-red-950/80',
      border: 'border-red-700/60',
      text: 'text-red-400',
      label: 'PAYMENT FAILED',
    },
  };

  const filteredLogs = logs.filter((log) => {
    if (filterType === 'ALL') return true;
    return log.actionType === filterType;
  });

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/60 rounded-2xl border border-slate-800 p-4 lg:p-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-100 text-base">Agentic Audit Trail</h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <p className="text-xs text-slate-400">Transparent log of AI decisions & cryptographic events</p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all disabled:opacity-50"
          title="Refresh logs"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 py-3 overflow-x-auto no-scrollbar border-b border-slate-800/60">
        {['ALL', 'recommendation', 'upsell', 'checkout_draft', 'payment_verify', 'payment_failed'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase whitespace-nowrap transition-all ${
              filterType === type
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-500/20 font-bold'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            {type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Logs Stream */}
      <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2.5">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500 space-y-1">
            <p className="text-sm">No audit logs recorded yet.</p>
            <p className="text-xs text-slate-600">Start interacting with the AI agent to view real-time logs.</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const style = actionColors[log.actionType] || actionColors.recommendation;
            const isExpanded = expandedId === log._id;

            return (
              <div
                key={log._id}
                className="bg-slate-950/70 border border-slate-800/90 rounded-xl overflow-hidden transition-all hover:border-slate-700"
              >
                {/* Collapsed Header */}
                <div
                  onClick={() => toggleExpand(log._id)}
                  className="p-3 cursor-pointer flex items-start justify-between gap-2 select-none hover:bg-slate-900/40"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase border mt-0.5 ${style.bg} ${style.border} ${style.text}`}
                    >
                      {style.label}
                    </span>
                    <div>
                      {log.userQuery && (
                        <div className="text-xs text-slate-300 font-medium">
                          Query: &ldquo;<span className="text-slate-100">{log.userQuery}</span>&rdquo;
                        </div>
                      )}
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed font-sans">
                        {log.aiReasoning}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 text-slate-500 text-[10px] font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-3 bg-slate-950 border-t border-slate-800 text-xs space-y-2.5 font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">Session Identifier:</span>
                      <span className="text-slate-300 break-all">{log.sessionId}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">Complete Reasoning Chain:</span>
                      <p className="text-slate-200 font-sans text-xs bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 leading-relaxed whitespace-pre-wrap">
                        {log.aiReasoning}
                      </p>
                    </div>

                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block mb-1">Raw Execution Metadata:</span>
                        <pre className="text-[11px] text-sky-400 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 overflow-x-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
