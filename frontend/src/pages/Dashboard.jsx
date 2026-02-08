import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Dashboard() {
  const [symbol, setSymbol] = useState('NIFTY');
  const [optionChain, setOptionChain] = useState(null);
  const [greeks, setGreeks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [symbol]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [chainRes, greeksRes] = await Promise.all([
        axios.get(`${API}/market/option-chain/${symbol}`),
        axios.get(`${API}/market/greeks/${symbol}`)
      ]);
      setOptionChain(chainRes.data);
      setGreeks(greeksRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-12" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight" data-testid="dashboard-title">Options Dashboard</h1>
            <p className="text-muted-foreground mt-2">Real-time option chain and Greeks analysis</p>
          </div>
          <Select value={symbol} onValueChange={setSymbol}>
            <SelectTrigger className="w-48" data-testid="symbol-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NIFTY">NIFTY</SelectItem>
              <SelectItem value="BANKNIFTY">BANKNIFTY</SelectItem>
              <SelectItem value="SENSEX">SENSEX</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading data...</div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="glassmorphism rounded-xl p-6" data-testid="spot-price-card">
                <div className="text-sm text-muted-foreground mb-1">Spot Price</div>
                <div className="text-2xl font-mono font-bold">{optionChain?.spot_price.toFixed(2)}</div>
              </div>
              <div className="glassmorphism rounded-xl p-6" data-testid="pcr-card">
                <div className="text-sm text-muted-foreground mb-1">PCR Ratio</div>
                <div className="text-2xl font-mono font-bold">{optionChain?.pcr.toFixed(2)}</div>
              </div>
              <div className="glassmorphism rounded-xl p-6" data-testid="expiry-card">
                <div className="text-sm text-muted-foreground mb-1">Expiry</div>
                <div className="text-2xl font-mono font-bold">{optionChain?.expiry}</div>
              </div>
              <div className="glassmorphism rounded-xl p-6" data-testid="total-oi-card">
                <div className="text-sm text-muted-foreground mb-1">Total Strikes</div>
                <div className="text-2xl font-mono font-bold">{optionChain?.options.length}</div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="chain" className="w-full">
              <TabsList className="grid w-full md:w-auto grid-cols-2 md:inline-flex" data-testid="dashboard-tabs">
                <TabsTrigger value="chain" data-testid="tab-option-chain">Option Chain</TabsTrigger>
                <TabsTrigger value="greeks" data-testid="tab-greeks">Greeks</TabsTrigger>
              </TabsList>

              <TabsContent value="chain" className="mt-6">
                <div className="glassmorphism rounded-xl overflow-x-auto scrollbar-thin" data-testid="option-chain-table">
                  <table className="w-full option-table">
                    <thead className="sticky-header">
                      <tr className="border-b border-border">
                        <th className="text-left p-4 text-xs text-[#00E396]" colSpan="6">CALLS</th>
                        <th className="text-left p-4 text-xs">STRIKE</th>
                        <th className="text-left p-4 text-xs text-[#FF4560]" colSpan="6">PUTS</th>
                      </tr>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="text-left p-3">OI</th>
                        <th className="text-left p-3">Chng OI</th>
                        <th className="text-left p-3">Volume</th>
                        <th className="text-left p-3">IV</th>
                        <th className="text-left p-3">LTP</th>
                        <th className="text-left p-3">Chng</th>
                        <th className="text-center p-3 font-bold">Strike</th>
                        <th className="text-left p-3">LTP</th>
                        <th className="text-left p-3">Chng</th>
                        <th className="text-left p-3">Volume</th>
                        <th className="text-left p-3">IV</th>
                        <th className="text-left p-3">OI</th>
                        <th className="text-left p-3">Chng OI</th>
                      </tr>
                    </thead>
                    <tbody>
                      {optionChain?.options.map((option, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                          data-testid={`option-row-${option.strike}`}
                        >
                          <td className="p-3 text-sm font-mono">{(option.call_oi / 1000).toFixed(0)}K</td>
                          <td className={`p-3 text-sm font-mono ${option.call_change_oi >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'}`}>
                            {option.call_change_oi >= 0 ? '+' : ''}{(option.call_change_oi / 1000).toFixed(0)}K
                          </td>
                          <td className="p-3 text-sm font-mono">{(option.call_volume / 1000).toFixed(0)}K</td>
                          <td className="p-3 text-sm font-mono">{option.call_iv}%</td>
                          <td className="p-3 text-sm font-mono font-bold">{option.call_ltp.toFixed(2)}</td>
                          <td className={`p-3 text-sm font-mono ${option.call_change >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'}`}>
                            {option.call_change >= 0 ? '+' : ''}{option.call_change.toFixed(2)}
                          </td>
                          <td className="p-3 text-sm font-mono font-bold text-center bg-primary/10">{option.strike.toFixed(0)}</td>
                          <td className="p-3 text-sm font-mono font-bold">{option.put_ltp.toFixed(2)}</td>
                          <td className={`p-3 text-sm font-mono ${option.put_change >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'}`}>
                            {option.put_change >= 0 ? '+' : ''}{option.put_change.toFixed(2)}
                          </td>
                          <td className="p-3 text-sm font-mono">{(option.put_volume / 1000).toFixed(0)}K</td>
                          <td className="p-3 text-sm font-mono">{option.put_iv}%</td>
                          <td className="p-3 text-sm font-mono">{(option.put_oi / 1000).toFixed(0)}K</td>
                          <td className={`p-3 text-sm font-mono ${option.put_change_oi >= 0 ? 'text-[#00E396]' : 'text-[#FF4560]'}`}>
                            {option.put_change_oi >= 0 ? '+' : ''}{(option.put_change_oi / 1000).toFixed(0)}K
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>

              <TabsContent value="greeks" className="mt-6">
                <div className="glassmorphism rounded-xl overflow-x-auto scrollbar-thin" data-testid="greeks-table">
                  <table className="w-full option-table">
                    <thead className="sticky-header">
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="text-left p-4">Strike</th>
                        <th className="text-left p-4">Delta (Δ)</th>
                        <th className="text-left p-4">Gamma (Γ)</th>
                        <th className="text-left p-4">Theta (Θ)</th>
                        <th className="text-left p-4">Vega (ν)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {greeks.map((greek, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                          data-testid={`greek-row-${greek.strike}`}
                        >
                          <td className="p-4 text-sm font-mono font-bold">{greek.strike.toFixed(0)}</td>
                          <td className="p-4 text-sm font-mono">{greek.delta.toFixed(3)}</td>
                          <td className="p-4 text-sm font-mono">{greek.gamma.toFixed(5)}</td>
                          <td className="p-4 text-sm font-mono text-[#FF4560]">{greek.theta.toFixed(3)}</td>
                          <td className="p-4 text-sm font-mono">{greek.vega.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}
