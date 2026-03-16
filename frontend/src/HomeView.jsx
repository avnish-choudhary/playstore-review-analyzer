import React, { useState, useEffect } from 'react';
import { Search, Loader2, Star, Download } from 'lucide-react';

const API_BASE = 'http://localhost:8080/api/apps';

function HomeView({ onSelectApp }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTopApps();
  }, []);

  const fetchTopApps = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/top?num=50`);
      const data = await res.json();
      if (data.success) {
        setApps(data.data);
      } else {
        setError(data.error || 'Failed to fetch top apps');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      fetchTopApps();
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/search?term=${encodeURIComponent(searchTerm)}&num=20`);
      const data = await res.json();
      if (data.success) {
        setApps(data.data);
      } else {
        setError(data.error || 'Failed to search apps');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-12 delay-100 animate-fade-in">
        <h2 className="text-5xl mb-4 font-bold">Discover App <span className="text-gradient">Sentiment</span></h2>
        <p className="text-secondary text-lg max-w-2xl mx-auto">
          Search the Play Store or pick a top trending application to instantly analyze thousands of user reviews using advanced NLP.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-12 delay-200 animate-fade-in">
        <div className="search-container">
          <Search className="text-secondary" size={24} />
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search for an app (e.g. WhatsApp, Spotify)..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Analyze'}
          </button>
        </div>
      </form>

      {error && (
        <div className="glass-panel p-4 text-center text-danger mb-8 border-red-500/30">
          Error: {error}
        </div>
      )}

      {loading && apps.length === 0 ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-purple-500" size={48} />
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
             <Star className="text-yellow-400" size={20} fill="currentColor" />
             {searchTerm ? 'Search Results' : 'Top 50 Trending Apps'}
          </h3>
          <div className="grid-auto-fill">
            {apps.map((app, index) => (
              <div 
                key={app.appId} 
                className="glass-card cursor-pointer flex flex-col items-center text-center"
                style={{ animationDelay: `${(index % 10) * 50}ms` }}
                onClick={() => onSelectApp(app.appId)}
              >
                <img src={app.icon} alt={app.title} className="w-20 h-20 rounded-2xl shadow-lg mb-4" />
                <h4 className="font-semibold text-lg mb-1 line-clamp-1 w-full truncate">{app.title}</h4>
                <p className="text-secondary text-sm mb-3 w-full truncate">{app.developer}</p>
                <div className="flex items-center gap-4 mt-auto">
                   <div className="flex items-center gap-1 text-sm bg-black/20 px-2 py-1 rounded-lg">
                      <Star size={14} className="text-yellow-400" fill="currentColor" />
                      {app.scoreText}
                   </div>
                   <div className="flex items-center gap-1 text-sm bg-black/20 px-2 py-1 rounded-lg">
                      <Download size={14} className="text-blue-400" />
                      {app.installs}
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default HomeView;
