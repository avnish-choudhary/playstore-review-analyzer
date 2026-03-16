import React, { useState, useEffect, useMemo } from 'react';
import { Loader2, Star, Download, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const API_BASE = 'http://localhost:8080/api/apps';
const COLORS = {
  Positive: 'var(--success)',
  Neutral: 'var(--warning)',
  Negative: 'var(--danger)'
};

function DashboardView({ appId, onBack }) {
  const [appDetails, setAppDetails] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadingText, setLoadingText] = useState('Initializing analysis engine...');

  useEffect(() => {
    fetchData();
  }, [appId]);

  useEffect(() => {
    if (!loading) return;
    const texts = [
      'Fetching app store metadata...',
      'Scraping thousands of user reviews...',
      'Running VADER NLP sentiment engine...',
      'Classifying positive, neutral, and negative feedback...',
      'Aggregating sentiment variance...',
      'Finalizing dashboard metrics...'
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % texts.length;
      setLoadingText(texts[i]);
    }, 2000); // cycle text every 2s

    return () => clearInterval(interval);
  }, [loading]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [detailsRes, reviewsRes] = await Promise.all([
        fetch(`${API_BASE}/${encodeURIComponent(appId)}`),
        fetch(`${API_BASE}/${encodeURIComponent(appId)}/reviews?num=3000`) // fetch up to 3000 reviews for comprehensive analysis
      ]);

      const detailsData = await detailsRes.json();
      const reviewsData = await reviewsRes.json();

      if (detailsData.success) setAppDetails(detailsData.data);
      else throw new Error(detailsData.error || 'Failed to fetch details');

      if (reviewsData.success) setReviews(reviewsData.data);
      else throw new Error(reviewsData.error || 'Failed to fetch reviews');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sentimentStats = useMemo(() => {
    if (!reviews.length) return { Positive: 0, Neutral: 0, Negative: 0, total: 0, avgScore: 0 };
    
    const counts = { Positive: 0, Neutral: 0, Negative: 0 };
    let totalScore = 0;

    reviews.forEach(r => {
      counts[r.classification]++;
      totalScore += r.score;
    });

    return {
      ...counts,
      total: reviews.length,
      avgScore: (totalScore / reviews.length).toFixed(1)
    };
  }, [reviews]);

  const chartData = [
    { name: 'Positive', value: sentimentStats.Positive },
    { name: 'Neutral', value: sentimentStats.Neutral },
    { name: 'Negative', value: sentimentStats.Negative }
  ];

  const overallSentiment = useMemo(() => {
    if (sentimentStats.Positive > sentimentStats.Negative) {
      return {
        label: 'Positive',
        detail: 'Positive reviews are leading the conversation.',
        className: 'text-success',
        Icon: TrendingUp
      };
    }

    if (sentimentStats.Negative > sentimentStats.Positive) {
      return {
        label: 'Negative',
        detail: 'Negative feedback currently outweighs praise.',
        className: 'text-danger',
        Icon: TrendingDown
      };
    }

    return {
      label: 'Mixed',
      detail: 'User sentiment is balanced across the sample.',
      className: 'text-warning',
      Icon: Minus
    };
  }, [sentimentStats.Negative, sentimentStats.Positive]);

  const reviewsBySentiment = useMemo(() => ({
    Positive: reviews.filter((review) => review.classification === 'Positive'),
    Neutral: reviews.filter((review) => review.classification === 'Neutral'),
    Negative: reviews.filter((review) => review.classification === 'Negative')
  }), [reviews]);

  const renderReviewCard = (review, { clampText = true } = {}) => (
    <article key={review.id} className="dashboard-review-item">
      <div className="dashboard-review-top">
        <div className="dashboard-review-user">
          <img
            src={review.userImage}
            className="dashboard-review-avatar"
            alt=""
            referrerPolicy="no-referrer"
            onError={(event) => { event.target.style.display = 'none'; }}
          />
          <div className="min-w-0">
            <div className="dashboard-review-name truncate">{review.userName}</div>
            <div className="dashboard-review-score">
              {[...Array(review.score)].map((_, index) => <Star key={index} size={10} fill="currentColor" />)}
            </div>
          </div>
        </div>
      </div>

      <p className={`dashboard-review-text${clampText ? '' : ' dashboard-review-text-full'}`}>"{review.text}"</p>

      <div className="dashboard-review-meta">
        <span>Score: {review.sentiment.compound.toFixed(2)}</span>
        <span>{review.at}</span>
      </div>
    </article>
  );

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 animate-fade-in text-center">
        <div className="relative mb-8 flex justify-center items-center w-16 h-16">
           <div className="absolute inset-0 rounded-full border-t-2 border-purple-500" style={{ animation: 'spin 1s linear infinite' }}></div>
           <div className="absolute inset-0 rounded-full border-b-2 border-blue-500" style={{ animation: 'spin 1.5s linear infinite reverse' }}></div>
           <Loader2 className="text-white/50" size={32} style={{ animation: 'spin 3s linear infinite' }} />
        </div>
        <p style={{ minHeight: '30px' }} className="text-xl font-semibold mb-2 text-white">{loadingText}</p>
        <p className="text-sm text-secondary animate-pulse">This may take up to 10 seconds for deep datasets</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="glass-panel p-6 inline-block border-red-500/30">
           <h3 className="text-xl text-danger mb-4">Analysis Failed</h3>
           <p className="mb-6">{error}</p>
           <button className="btn btn-primary" onClick={onBack}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page animate-fade-in">
      {appDetails && (
        <section className="glass-panel dashboard-hero">
          <div className="dashboard-hero-content">
            <div className="dashboard-app">
              <img src={appDetails.icon} alt="App Icon" className="dashboard-app-icon" />
              <div className="dashboard-app-copy">
                <div>
                  <h2 className="dashboard-title">{appDetails.title}</h2>
                  <p className="dashboard-developer">{appDetails.developer}</p>
                </div>
                <div className="dashboard-badges">
                  <span className="badge badge-success"><Star size={14} className="mr-1" fill="currentColor" /> {appDetails.scoreText} Rating</span>
                  <span className="badge badge-warning"><Download size={14} className="mr-1" /> {appDetails.installs}</span>
                  <span className="badge dashboard-genre-badge">{appDetails.genre}</span>
                </div>
              </div>
            </div>

            <div className="dashboard-metrics">
              <article className="glass-card compact-metric">
                <span className="compact-metric-label">Total Reviews</span>
                <strong className="text-gradient">{sentimentStats.total}</strong>
                <small>Analyzed from the latest review sample.</small>
              </article>

              <article className="glass-card compact-metric">
                <span className="compact-metric-label">Overall Sentiment</span>
                <div className={`compact-metric-value ${overallSentiment.className}`}>
                  <overallSentiment.Icon size={24} />
                  <strong>{overallSentiment.label}</strong>
                </div>
                <small>{overallSentiment.detail}</small>
              </article>

              <article className="glass-card compact-metric">
                <span className="compact-metric-label">Average Rating</span>
                <div className="compact-metric-value text-warning">
                  <strong>{sentimentStats.avgScore}</strong>
                  <Star size={22} fill="currentColor" />
                </div>
                <small>Store score observed across analyzed reviews.</small>
              </article>
            </div>
          </div>
        </section>
      )}

      <section className="dashboard-content-grid">
        <div className="glass-card dashboard-panel dashboard-chart-panel">
          <div className="dashboard-panel-head">
            <div>
              <h3>Sentiment Distribution</h3>
              <p>Share of positive, neutral, and negative reviews.</p>
            </div>
          </div>
          <div className="dashboard-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="dashboard-chart-legend">
            {chartData.map((entry) => (
              <div key={entry.name} className="chart-legend-pill">
                <span className="flex items-center gap-2">
                  <span className="chart-dot" style={{ backgroundColor: COLORS[entry.name] }} />
                  {entry.name}
                </span>
                <strong>{entry.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card dashboard-panel dashboard-chart-panel">
          <div className="dashboard-panel-head">
            <div>
              <h3>Sentiment Volume</h3>
              <p>Raw review count by classification.</p>
            </div>
          </div>
          <div className="dashboard-chart dashboard-volume-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 8, bottom: 12 }} barCategoryGap="18%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="var(--text-secondary)"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  tick={{ fontSize: 13 }}
                />
                <YAxis
                  stroke="var(--text-secondary)"
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={104}>
                  {chartData.map((entry, index) => (
                    <Cell key={`bar-cell-${index}`} fill={COLORS[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="dashboard-panel-footnote text-secondary">
            Positive momentum is strongest when the green bar stays clearly ahead of negative feedback.
          </p>
        </div>
      </section>

      <section className="dashboard-comments-section">
        <div className="dashboard-panel-head dashboard-comments-head">
          <div>
            <h3>All Comments by Sentiment</h3>
            <p>Every fetched review grouped into positive, neutral, and negative buckets.</p>
          </div>
        </div>

        <div className="dashboard-comments-grid">
          {['Positive', 'Neutral', 'Negative'].map((sentiment) => (
            <section key={sentiment} className="glass-card dashboard-comments-panel">
              <div className="dashboard-comments-panel-head">
                <div className="dashboard-comments-title-row">
                  <span className="chart-dot" style={{ backgroundColor: COLORS[sentiment] }} />
                  <h4>{sentiment} Comments</h4>
                </div>
                <span className={`badge ${sentiment === 'Positive' ? 'badge-success' : sentiment === 'Negative' ? 'badge-danger' : 'badge-warning'}`}>
                  {reviewsBySentiment[sentiment].length}
                </span>
              </div>

              <div className="dashboard-comments-list">
                {reviewsBySentiment[sentiment].map((review) => renderReviewCard(review, { clampText: false }))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DashboardView;
