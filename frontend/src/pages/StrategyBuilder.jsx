import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function StrategyBuilder() {
  const [strategies, setStrategies] = useState([]);
  const [selectedStrategy, setSelectedStrategy] = useState('Long Call');
  const [strategyData, setStrategyData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStrategies();
  }, []);

  useEffect(() => {
    if (selectedStrategy) {
      fetchStrategyData(selectedStrategy);
    }
  }, [selectedStrategy]);

  const fetchStrategies = async () => {
    try {
      const response = await axios.get(`${API}/strategies`);
      setStrategies(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching strategies:', error);
      setLoading(false);
    }
  };

  const fetchStrategyData = async (strategy) => {
    try {
      const response = await axios.get(`${API}/strategies/${strategy}`);
      setStrategyData(response.data);
    } catch (error) {
      console.error('Error fetching strategy data:', error);
    }
  };

  return (
    <div className="min-h-screen px-6 py-12" data-testid="strategy-builder-page">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight" data-testid="strategy-builder-title">Strategy Builder</h1>
            <p className="text-muted-foreground mt-2">Visualize risk-reward payoff for popular option strategies</p>
          </div>
          <Select value={selectedStrategy} onValueChange={setSelectedStrategy}>
            <SelectTrigger className="w-64" data-testid="strategy-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {strategies.map((strategy) => (
                <SelectItem key={strategy} value={strategy}>
                  {strategy}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading strategies...</div>
        ) : strategyData ? (
          <>
            {/* Strategy Info */}
            <div className="glassmorphism rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-3" data-testid="strategy-name">{strategyData.name}</h2>
              <p className="text-muted-foreground mb-6" data-testid="strategy-description">{strategyData.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-secondary/50 rounded-lg" data-testid="max-profit-card">
                  <div className="text-xs text-muted-foreground mb-1">Max Profit</div>
                  <div className="text-xl font-mono font-bold text-[#00E396]">
                    {strategyData.max_profit ? `₹${strategyData.max_profit}` : 'Unlimited'}
                  </div>
                </div>
                <div className="p-4 bg-secondary/50 rounded-lg" data-testid="max-loss-card">
                  <div className="text-xs text-muted-foreground mb-1">Max Loss</div>
                  <div className="text-xl font-mono font-bold text-[#FF4560]">
                    {strategyData.max_loss ? `₹${strategyData.max_loss}` : 'Unlimited'}
                  </div>
                </div>
                <div className="p-4 bg-secondary/50 rounded-lg" data-testid="breakeven-card">
                  <div className="text-xs text-muted-foreground mb-1">Breakeven</div>
                  <div className="text-xl font-mono font-bold">
                    {strategyData.breakeven.map((be, idx) => (
                      <span key={idx}>{be.toFixed(0)}{idx < strategyData.breakeven.length - 1 ? ', ' : ''}</span>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-secondary/50 rounded-lg" data-testid="legs-card">
                  <div className="text-xs text-muted-foreground mb-1">Total Legs</div>
                  <div className="text-xl font-mono font-bold">{strategyData.legs.length}</div>
                </div>
              </div>
            </div>

            {/* Strategy Legs */}
            <div className="glassmorphism rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">Strategy Legs</h3>
              <div className="space-y-3">
                {strategyData.legs.map((leg, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg" data-testid={`leg-${idx}`}>
                    <div>
                      <span className="font-bold capitalize">{leg.type.replace('_', ' ')}</span>
                      <span className="text-muted-foreground ml-2">Strike: {leg.strike}</span>
                    </div>
                    <div className="font-mono">Premium: ₹{leg.premium}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payoff Chart */}
            <div className="glassmorphism rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">Payoff Diagram</h3>
              <div className="h-96" data-testid="payoff-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={strategyData.payoff} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2E37" />
                    <XAxis
                      dataKey="price"
                      stroke="#94A3B8"
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                      label={{ value: 'Spot Price', position: 'insideBottom', offset: -5, fill: '#94A3B8' }}
                    />
                    <YAxis
                      stroke="#94A3B8"
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                      label={{ value: 'Profit/Loss', angle: -90, position: 'insideLeft', fill: '#94A3B8' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#15191E',
                        border: '1px solid #2A2E37',
                        borderRadius: '8px',
                        color: '#FFFFFF'
                      }}
                      formatter={(value) => [`₹${value.toFixed(2)}`, 'P&L']}
                      labelFormatter={(label) => `Price: ${label}`}
                    />
                    <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="3 3" />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      stroke="#2962FF"
                      strokeWidth={3}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
