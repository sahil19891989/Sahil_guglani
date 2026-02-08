import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Shield, Zap, BarChart3, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Home() {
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
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-24 lg:py-32">
        <div className="absolute inset-0 hero-glow grid-bg"></div>
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center space-y-8">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none" data-testid="hero-title">
              Simplify Options Trading
              <br />
              <span className="text-primary">with Data-Driven Insights</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="hero-description">
              Professional-grade options analytics, strategy builder, and real-time market data
              for retail and semi-professional traders.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/dashboard">
                <Button size="lg" className="text-base px-8 py-6" data-testid="explore-options-button">
                  Explore Options Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/education">
                <Button size="lg" variant="outline" className="text-base px-8 py-6" data-testid="learn-trading-button">
                  Learn Trading
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Market Snapshot */}
      <section className="px-6 py-16 bg-card/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-center mb-12" data-testid="market-snapshot-title">
            Live Market Snapshot
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-3 text-center text-muted-foreground">Loading market data...</div>
            ) : (
              marketData.map((market) => (
                <div
                  key={market.symbol}
                  className="glassmorphism rounded-xl p-6 hover:border-primary/50 transition-all"
                  data-testid={`market-card-${market.symbol.toLowerCase()}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">{market.symbol}</h3>
                    <TrendingUp className={market.change >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-mono font-bold" data-testid={`${market.symbol.toLowerCase()}-ltp`}>{market.ltp.toFixed(2)}</span>
                      <span className={`text-sm font-mono ${market.change >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'}`}>
                        {market.change >= 0 ? '+' : ''}{market.change.toFixed(2)} ({market.change_percent >= 0 ? '+' : ''}{market.change_percent}%)
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Vol: {(market.volume / 1000000).toFixed(2)}M</span>
                      <span>OI: {(market.oi / 1000000).toFixed(2)}M</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-24">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-center mb-16" data-testid="features-title">
            Powerful Tools for Smart Trading
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 rounded-xl border border-border hover:border-primary/50 transition-all" data-testid="feature-option-chain">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Option Chain Analysis</h3>
              <p className="text-muted-foreground">Complete option chain with OI, volume, and IV data</p>
            </div>
            <div className="p-6 rounded-xl border border-border hover:border-primary/50 transition-all" data-testid="feature-greeks">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Greeks Dashboard</h3>
              <p className="text-muted-foreground">Track Delta, Gamma, Theta, and Vega in real-time</p>
            </div>
            <div className="p-6 rounded-xl border border-border hover:border-primary/50 transition-all" data-testid="feature-strategy">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Strategy Builder</h3>
              <p className="text-muted-foreground">Visualize P&L with 7+ prebuilt option strategies</p>
            </div>
            <div className="p-6 rounded-xl border border-border hover:border-primary/50 transition-all" data-testid="feature-education">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Learn & Grow</h3>
              <p className="text-muted-foreground">Comprehensive education on options and risk management</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-24 bg-card/50">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight" data-testid="cta-title">
            Ready to Trade Smarter?
          </h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of traders using FinOption Pro for data-driven options trading
          </p>
          <Link to="/signup">
            <Button size="lg" className="text-base px-8 py-6" data-testid="cta-signup-button">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
