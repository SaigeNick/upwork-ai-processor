import { useState, useCallback } from 'react';

const PRESETS = [
  {
    label: "🔥 Critical Complaint",
    text: "This is unacceptable. I ordered a size 10 running shoes, but received a size 9, and one shoe is missing an insole! Your support bot keeps disconnecting me after 2 minutes of hold music. I want a free replacement immediately or a full refund, otherwise, I am filing a dispute with my bank. Also, please add a human live chat because this bot is useless."
  },
  {
    label: "💡 Feature Request",
    text: "Hey team, had an idea for the dashboard. It would be amazing to add a direct integration so users can push these reports straight to Slack or Discord channels. Also, looking at the analytics, users often get confused by the primary buttons on the home screen — we should group them tighter or make them more prominent. Dark mode is great, though!"
  },
  {
    label: "⭐ Positive Feedback",
    text: "Absolutely loving the service, been using it for over 6 months now! The support team was super helpful with setting up our team subscription. Truly the best solution on the market right now. Sometimes the order history takes a bit too long to load when scrolling deep, so maybe optimize the database index, but overall 5 stars!"
  }
];

function App() {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState('');

  // Ініціалізуємо історію одразу з localStorage
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('ai_processor_history_v2');
    return saved ? JSON.parse(saved) : [];
  });

  // Функція кліку по історії — миттєво відновлює стан запиту
  const handleSelectHistoryItem = (item) => {
    setRawText(item.rawText);
    setResult(item.resultData);
    setUsage(item.usageData);
  };

  const handleProcess = useCallback(async (textToProcess = rawText) => {
    const text = textToProcess.trim();
    if (!text) return;
    
    setLoading(true);
    setError('');
    setResult(null);
    setUsage(null);

    try {
      const response = await fetch('http://localhost:5000/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: text }),
      });

      const resData = await response.json();
      if (resData.success) {
        setResult(resData.data);
        setUsage(resData.usage);

        // Пакетні дані для збереження в історію
        const newHistoryItem = {
          id: Date.now(),
          previewText: text.substring(0, 30) + '...',
          rawText: text,
          resultData: resData.data,
          usageData: resData.usage,
          timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})
        };
        
        setHistory(prev => {
          const updated = [newHistoryItem, ...prev.slice(0, 7)];
          localStorage.setItem('ai_processor_history_v2', JSON.stringify(updated));
          return updated;
        });
      } else {
        setError(resData.error || 'Pipeline execution failed.');
      }
    } catch (err) {
      console.error('Execution tracking error:', err);
      setError('Network error. Ensure your Node.js backend infrastructure is online.');
    } finally {
      setLoading(false);
    }
  }, [rawText]);

  const calculateCost = () => {
    if (!usage) return 0;
    return ((usage.prompt_tokens / 1000000) * 0.15 + (usage.completion_tokens / 1000000) * 0.60).toFixed(6);
  };

  // Нова логіка експорту: один рядок — одне завдання (Jira/Asana ready)
const exportToCSV = () => {
  if (!result || !result.actionItems || result.actionItems.length === 0) return;
  
  // Чисті англійські заголовки для міжнародного ринку
  const headers = ['Category', 'Executive Summary', 'Sentiment', 'Action Item'];
  
  // Кожне завдання (item) отримує свій власний окремий рядок в таблиці
  const rows = result.actionItems.map(item => [
    `"${result.category.replace(/"/g, '""')}"`,
    `"${result.summary.replace(/"/g, '""')}"`,
    `"${result.sentiment.replace(/"/g, '""')}"`,
    `"${item.replace(/"/g, '""')}"`
  ]);

  // Забираємо 'sep=,'. Залишаємо тільки BOM (\uFEFF) для кодування та розділення через кому
  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pipeline_export_${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

  return (
    <div className="min-h-screen bg-[#121316] text-zinc-200 flex flex-col md:flex-row font-sans antialiased selection:bg-indigo-500/30">
      
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-[#17181c] border-b md:border-b-0 md:border-r border-zinc-800/60 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center space-x-2.5 mb-8">
            <div className="h-6 w-6 rounded-md bg-white flex items-center justify-center font-black text-xs text-zinc-950">P</div>
            <h2 className="font-semibold text-base tracking-tight text-white">ParseCore <span className="text-zinc-500 font-normal text-xs">v1.2</span></h2>
          </div>
          
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4">Pipeline Logs</h3>
          {history.length === 0 ? (
            <p className="text-sm text-zinc-600 italic">No execution history.</p>
          ) : (
            <div className="space-y-2">
              {history.map(item => (
                <button
                  key={item.id}
                  onClick={() => handleSelectHistoryItem(item)}
                  className="w-full text-left p-3 bg-[#121316] hover:bg-[#1c1d22] rounded-xl border border-zinc-800/40 text-xs flex flex-col gap-1.5 transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-center w-full font-mono text-[10px]">
                    <span className="text-zinc-500 group-hover:text-zinc-400">{item.timestamp}</span>
                    <span className="uppercase text-indigo-400 font-bold px-1.5 py-0.5 bg-indigo-500/10 rounded">{item.resultData.category}</span>
                  </div>
                  <p className="text-zinc-400 group-hover:text-zinc-200 truncate w-full">{item.previewText}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <button 
            onClick={() => { setHistory([]); localStorage.removeItem('ai_processor_history_v2'); }}
            className="text-xs font-medium text-zinc-500 hover:text-rose-400 transition-colors text-left border-t border-zinc-800/60 pt-4 cursor-pointer"
          >
            Clear Activity Logs
          </button>
        )}
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-6 lg:p-10 max-w-5xl mx-auto w-full flex flex-col justify-center">
        <header className="mb-8">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono">Enterprise Node Gateway</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mt-2">
            Unstructured Data Ingestion Engine
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Real-time deterministic text schema parsing leveraging LLM Structured Output protocols.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* INPUT PANEL */}
          <div className="lg:col-span-7 bg-[#17181c] border border-zinc-800/80 rounded-2xl p-6 shadow-2xl">
            <div className="mb-5">
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-3">In-Browser Live Presets</label>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setRawText(preset.text); handleProcess(preset.text); }}
                    className="text-xs bg-[#121316] border border-zinc-800 hover:border-zinc-600 px-3 py-2 rounded-xl transition-all text-zinc-300 hover:text-white font-medium cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <textarea
                className="w-full h-72 bg-[#121316] border border-zinc-800/80 focus:border-zinc-600 rounded-xl p-4 text-zinc-200 text-sm focus:outline-none transition-all font-mono leading-relaxed resize-none"
                placeholder="Paste raw data stream or execute a preset from above..."
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
              />
            </div>
            
            <button
              onClick={() => handleProcess()}
              disabled={loading || !rawText.trim()}
              className="w-full mt-5 bg-white hover:bg-zinc-200 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-600 font-bold text-sm py-3.5 px-4 rounded-xl transition-all active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed shadow-md"
            >
              {loading ? 'Executing LLM Pipeline...' : 'Run Extraction Pipeline'}
            </button>
          </div>

          {/* OUTPUT PANEL */}
          <div className="lg:col-span-5 bg-[#17181c] border border-zinc-800/80 rounded-2xl p-6 shadow-2xl flex flex-col justify-between min-h-[440px]">
            {error && <div className="text-rose-400 border border-rose-950 bg-rose-950/10 p-4 rounded-xl text-sm font-mono">{error}</div>}
            
            {!result && !loading && !error && (
              <div className="h-full my-auto flex flex-col items-center justify-center text-zinc-600 text-center p-6">
                <div className="h-10 w-10 border border-zinc-800 rounded-xl flex items-center justify-center text-sm mb-4 font-mono">01</div>
                <p className="text-sm font-semibold tracking-wide text-zinc-400">Awaiting Data Ingestion</p>
                <p className="text-xs text-zinc-500 mt-1">Trigger a preset to populate downstream schema values.</p>
              </div>
            )}

            {loading && (
              <div className="h-full my-auto flex flex-col items-center justify-center space-y-4 py-16">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-zinc-700 border-b-white"></div>
                <p className="text-zinc-500 text-xs font-mono tracking-wider">Validating JSON constraints...</p>
              </div>
            )}

            {result && (
              <div className="space-y-5 h-full flex flex-col justify-between">
                <div className="space-y-5">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                    <span className="px-2.5 py-1 bg-[#121316] border border-zinc-800 text-zinc-300 rounded-md text-xs font-mono font-semibold uppercase tracking-wider">
                      {result.category}
                    </span>
                    <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold uppercase tracking-wider border ${
                      result.sentiment === 'positive' ? 'bg-emerald-950/20 border-emerald-900/50 text-emerald-400' :
                      result.sentiment === 'negative' ? 'bg-rose-950/20 border-rose-900/50 text-rose-400' :
                      'bg-[#121316] border-zinc-800 text-zinc-400'
                    }`}>
                      {result.sentiment}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 font-mono">Executive Summary</h3>
                    <p className="text-sm text-zinc-200 bg-[#121316] p-3.5 rounded-xl border border-zinc-800/60 font-medium leading-relaxed">{result.summary}</p>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 font-mono">Action Items (CRM Payload)</h3>
                    <ul className="space-y-2">
                      {result.actionItems.map((item, index) => (
                        <li key={index} className="text-sm flex items-start space-x-2.5 bg-[#121316] p-3 rounded-xl border border-zinc-800/60 text-zinc-300 font-medium">
                          <span className="text-zinc-500 font-mono text-xs mt-0.5">0{index + 1}.</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800 mt-6">
                  {usage && (
                    <div className="flex justify-between items-center text-xs text-zinc-500 mb-4 bg-[#121316] p-3 rounded-xl border border-zinc-800 font-mono">
                      <span>Tokens: {usage.total_tokens}</span>
                      <span className="text-amber-500 font-bold">Overhead: ${calculateCost()}</span>
                    </div>
                  )}
                  
                  <button
                    onClick={exportToCSV}
                    className="w-full bg-[#121316] hover:bg-zinc-800 text-zinc-200 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors border border-zinc-800 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>Download CSV Report</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;