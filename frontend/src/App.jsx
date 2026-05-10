import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, Activity, Clock, Loader2, Volume2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// In production, you'd use environment variables
// For local development
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [contextText, setContextText] = useState('');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState(null);
  const [history, setHistory] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/history`);
      const data = await res.json();
      setHistory(data.history || []);
      
      // Process data for charts
      if (data.history) {
        // Group by day for a simple chart
        const counts = {};
        data.history.forEach(item => {
          const date = new Date(item.timestamp).toLocaleDateString();
          counts[date] = (counts[date] || 0) + 1;
        });
        const chart = Object.keys(counts).map(date => ({
          date,
          count: counts[date]
        })).reverse(); // Oldest to newest
        setChartData(chart);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      alert("Please upload an image of your meal.");
      return;
    }
    
    setLoading(true);
    setAdvice(null);
    
    try {
      const payload = {
        image: imagePreview, // This is already a base64 data URI
        context: contextText
      };
      
      const res = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error("Analysis failed");
      
      const data = await res.json();
      setAdvice(data);
      // Refresh history
      fetchHistory();
      
    } catch (err) {
      console.error(err);
      alert("Failed to analyze meal.");
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in your browser.");
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-emerald-600">
            <Activity size={32} />
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">BiteRight</h1>
          </div>
          <p className="text-slate-500 font-medium hidden sm:block">AI Nutrition Coach</p>
        </header>

        {/* Top Chart Section - The Flex */}
        {chartData.length > 0 && (
          <section className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Habits Logged This Week</h2>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Action Zone */}
          <section className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6 flex flex-col h-full">
            <h2 className="text-xl font-semibold text-slate-800 mb-6">Log a Meal</h2>
            
            <div className="flex-grow space-y-6">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Meal Photo</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-emerald-200 border-dashed rounded-xl hover:border-emerald-400 transition-colors bg-emerald-50/50">
                  <div className="space-y-2 text-center">
                    {imagePreview ? (
                      <div className="relative rounded-lg overflow-hidden h-40 mx-auto">
                        <img src={imagePreview} alt="Preview" className="object-cover h-full w-full" />
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="mx-auto h-12 w-12 text-emerald-400" />
                        <div className="flex text-sm text-slate-600 justify-center">
                          <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-emerald-600 hover:text-emerald-500 focus-within:outline-none px-2 py-1 shadow-sm">
                            <span>Upload a file</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                          </label>
                        </div>
                        <p className="text-xs text-slate-500">PNG, JPG up to 10MB</p>
                      </>
                    )}
                  </div>
                </div>
                {imagePreview && (
                  <button 
                    onClick={() => { setImagePreview(null); setImageFile(null); }}
                    className="mt-2 text-sm text-rose-500 font-medium hover:text-rose-600"
                  >
                    Remove Image
                  </button>
                )}
              </div>

              {/* Context */}
              <div>
                <label htmlFor="context" className="block text-sm font-medium text-slate-700 mb-2">How are you feeling?</label>
                <textarea
                  id="context"
                  rows={3}
                  className="shadow-sm block w-full focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm border border-slate-200 rounded-xl p-3 bg-slate-50"
                  placeholder="e.g., Stressed after a long meeting, just need something quick..."
                  value={contextText}
                  onChange={(e) => setContextText(e.target.value)}
                />
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading || !imagePreview}
              className="mt-6 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                  Analyzing...
                </>
              ) : (
                "Get Advice"
              )}
            </button>
            
            {/* Advice Result */}
            {advice && (
              <div className="mt-6 p-5 bg-emerald-50 rounded-xl border border-emerald-100 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-emerald-800">Your Micro-Habit</h3>
                  <button 
                    onClick={() => handleSpeak(`${advice.habit}. Here's why: ${advice.why}`)}
                    className="text-emerald-600 hover:text-emerald-800 p-1 bg-emerald-100 rounded-full transition-colors"
                    title="Listen"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>
                <p className="text-slate-800 font-medium text-lg mb-2">{advice.habit}</p>
                <p className="text-slate-600 text-sm"><span className="font-semibold">Why:</span> {advice.why}</p>
                {advice.food && <p className="text-slate-500 text-xs mt-3 uppercase tracking-wider font-semibold">Identified: {advice.food}</p>}
              </div>
            )}
            
          </section>

          {/* History Feed */}
          <section className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6 flex flex-col h-full">
            <div className="flex items-center space-x-2 mb-6">
              <Clock className="text-emerald-500" size={24} />
              <h2 className="text-xl font-semibold text-slate-800">History Feed</h2>
            </div>
            
            <div className="flex-grow overflow-y-auto pr-2 space-y-4 max-h-[600px] custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  <p>No meals logged yet.</p>
                  <p className="text-sm mt-1">Your history will appear here.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        {item.food || "Meal"}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium text-sm mb-1">{item.habit}</p>
                    {item.context && (
                      <p className="text-slate-500 text-xs italic">"{item.context}"</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

export default App;
