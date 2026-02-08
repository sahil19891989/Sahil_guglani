import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function MarketAnalysis() {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarketData();
  }, []);

  const fetchMarketData = async () => {
    try {
      const response = await axios.get(`${API}/market/snapshot`);
      setMarketData(response.data);
    } catch (error) {
      console.error('Error fetching market data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-12" data-testid="market-analysis-page">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight" data-testid="analysis-title">
            Market Analysis
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Daily market outlook, support & resistance levels, and volatility analysis
          </p>
        </div>

        {/* Market Overview */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Market Overview</h2>
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading market data...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {marketData.map((market) => (
                <div
                  key={market.symbol}
                  className="glassmorphism rounded-xl p-6"
                  data-testid={`analysis-card-${market.symbol.toLowerCase()}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">{market.symbol}</h3>
                    {market.change >= 0 ? (
                      <TrendingUp className="h-6 w-6 text-[#00E396]" />
                    ) : (
                      <TrendingDown className="h-6 w-6 text-[#FF4560]" />
                    )}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="text-3xl font-mono font-bold">{market.ltp.toFixed(2)}</div>
                      <div className={`text-sm font-mono ${market.change >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'}`}>
                        {market.change >= 0 ? '+' : ''}{market.change.toFixed(2)} ({market.change_percent >= 0 ? '+' : ''}{market.change_percent}%)
                      </div>
                    </div>
                    <div className="pt-3 border-t border-border">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Volume:</span>
                        <span className="font-mono">{(market.volume / 1000000).toFixed(2)}M</span>
                      </div>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-muted-foreground">Open Interest:</span>
                        <span className="font-mono">{(market.oi / 1000000).toFixed(2)}M</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Daily Outlook */}
        <div className="glassmorphism rounded-xl p-8" data-testid="daily-outlook">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            Daily Outlook
          </h2>
          <div className="space-y-4 text-foreground/90 leading-relaxed">
            <p>
              <strong>Market Sentiment:</strong> The market is showing mixed signals with NIFTY trending upward
              while BANKNIFTY faces selling pressure. Options data suggests cautious optimism among traders.
            </p>
            <p>
              <strong>Key Levels to Watch:</strong> NIFTY support at 22,300 and resistance at 22,700.
              BANKNIFTY support at 48,200 and resistance at 49,000.
            </p>
            <p>
              <strong>Volatility Analysis:</strong> Implied volatility has decreased across most strikes,
              indicating reduced uncertainty. PCR ratio suggests a neutral to slightly bullish stance.
            </p>
          </div>
        </div>

        {/* Support & Resistance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glassmorphism rounded-xl p-6" data-testid="support-resistance-nifty">
            <h3 className="text-xl font-bold mb-4">NIFTY - Key Levels</h3>
            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-[#FF4560]/10 rounded-lg">
                <span className="text-muted-foreground">Resistance 2:</span>
                <span className="font-mono font-bold">22,750</span>
              </div>
              <div className="flex justify-between p-3 bg-[#FF4560]/10 rounded-lg">
                <span className="text-muted-foreground">Resistance 1:</span>
                <span className="font-mono font-bold">22,650</span>
              </div>
              <div className="flex justify-between p-3 bg-primary/10 rounded-lg">
                <span className="text-muted-foreground">Current:</span>
                <span className="font-mono font-bold text-primary">22,500</span>
              </div>
              <div className="flex justify-between p-3 bg-[#00E396]/10 rounded-lg">
                <span className="text-muted-foreground">Support 1:</span>
                <span className="font-mono font-bold">22,350</span>
              </div>
              <div className="flex justify-between p-3 bg-[#00E396]/10 rounded-lg">
                <span className="text-muted-foreground">Support 2:</span>
                <span className="font-mono font-bold">22,200</span>
              </div>
            </div>
          </div>

          <div className="glassmorphism rounded-xl p-6" data-testid="support-resistance-banknifty">
            <h3 className="text-xl font-bold mb-4">BANKNIFTY - Key Levels</h3>
            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-[#FF4560]/10 rounded-lg">
                <span className="text-muted-foreground">Resistance 2:</span>
                <span className="font-mono font-bold">49,200</span>
              </div>
              <div className="flex justify-between p-3 bg-[#FF4560]/10 rounded-lg">
                <span className="text-muted-foreground">Resistance 1:</span>
                <span className="font-mono font-bold">48,900</span>
              </div>
              <div className="flex justify-between p-3 bg-primary/10 rounded-lg">
                <span className="text-muted-foreground">Current:</span>
                <span className="font-mono font-bold text-primary">48,520</span>
              </div>
              <div className="flex justify-between p-3 bg-[#00E396]/10 rounded-lg">
                <span className="text-muted-foreground">Support 1:</span>
                <span className="font-mono font-bold">48,200</span>
              </div>
              <div className="flex justify-between p-3 bg-[#00E396]/10 rounded-lg">
                <span className="text-muted-foreground">Support 2:</span>
                <span className="font-mono font-bold">47,900</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
