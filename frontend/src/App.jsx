import React, { useState } from 'react';
import HomeView from './HomeView';
import DashboardView from './DashboardView';
import { ArrowLeft, Sparkles } from 'lucide-react';

function App() {
  const [selectedAppId, setSelectedAppId] = useState(null);
  const isDashboard = Boolean(selectedAppId);

  return (
    <div className={`container${isDashboard ? ' container-dashboard' : ''}`}>
      <header className={`app-header flex items-center justify-between mb-8 animate-fade-in${isDashboard ? ' app-header-compact' : ''}`}>
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setSelectedAppId(null)}
        >
          <div className={`p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-purple-500/30${isDashboard ? ' app-brand-mark-compact' : ''}`}>
             <Sparkles className="text-purple-400" size={isDashboard ? 24 : 28} />
          </div>
          <div>
            <h1 className={`${isDashboard ? 'text-xl' : 'text-2xl'} font-bold`}>Play<span className="text-gradient">Analyzer</span></h1>
            <p className={`text-secondary ${isDashboard ? 'text-xs' : 'text-sm'}`}>AI Sentiment Insights</p>
          </div>
        </div>

        {isDashboard && (
          <button className="btn dashboard-back" onClick={() => setSelectedAppId(null)}>
            <ArrowLeft size={18} />
            <span>Back to Search</span>
          </button>
        )}
      </header>

      <main className={isDashboard ? 'dashboard-main' : ''}>
        {selectedAppId ? (
           <DashboardView appId={selectedAppId} onBack={() => setSelectedAppId(null)} />
        ) : (
           <HomeView onSelectApp={setSelectedAppId} />
        )}
      </main>
    </div>
  );
}

export default App;
