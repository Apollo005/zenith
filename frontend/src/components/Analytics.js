import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Globe,
  Zap,
  Award,
  Calendar,
  Filter,
  RefreshCw,
  Download,
  Eye
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { formatCurrency, formatNumber, formatLargeNumber, formatChartValue } from '../utils/formatNumbers';

const Analytics = ({ user }) => {
  const [timeframe, setTimeframe] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('price');

  // Sample analytics data
  const analyticsData = {
    summary: {
      totalMarketVolume: 2850000,
      avgPricePerTon: 27.50,
      activeProjects: 1247,
      totalTradingVolume: 156300,
      priceChange24h: 2.8,
      volumeChange24h: 15.2
    },
    priceHistory: [
      { date: '2023-11-01', price: 25.20, volume: 12500 },
      { date: '2023-11-02', price: 25.80, volume: 15200 },
      { date: '2023-11-03', price: 26.10, volume: 18900 },
      { date: '2023-11-04', price: 25.95, volume: 14600 },
      { date: '2023-11-05', price: 26.80, volume: 22100 },
      { date: '2023-11-06', price: 27.20, volume: 19800 },
      { date: '2023-11-07', price: 27.50, volume: 25400 }
    ],
    projectTypes: [
      { name: 'Forest Conservation', value: 35, volume: 89500, avgPrice: 28.50, color: '#00ff88' },
      { name: 'Solar Energy', value: 25, volume: 64200, avgPrice: 32.20, color: '#ffaa00' },
      { name: 'Wind Power', value: 20, volume: 51200, avgPrice: 25.75, color: '#00aaff' },
      { name: 'Reforestation', value: 12, volume: 30800, avgPrice: 24.10, color: '#00cc66' },
      { name: 'Biomass', value: 8, volume: 20500, avgPrice: 29.80, color: '#ff6600' }
    ],
    regions: [
      { region: 'North America', volume: 45200, percentage: 29.2, growth: 12.5 },
      { region: 'Europe', volume: 38900, percentage: 25.1, growth: 8.7 },
      { region: 'Asia Pacific', volume: 35600, percentage: 23.0, growth: 18.3 },
      { region: 'Latin America', volume: 24100, percentage: 15.6, growth: 15.8 },
      { region: 'Africa', volume: 11200, percentage: 7.1, growth: 22.1 }
    ],
    marketSentiment: {
      bullish: 68,
      bearish: 18,
      neutral: 14,
      confidenceIndex: 7.2
    },
    topProjects: [
      { name: 'Amazon Rainforest REDD+', volume: 15600, price: 28.50, change: 5.2 },
      { name: 'Solar Farm California', volume: 12800, price: 32.20, change: 3.8 },
      { name: 'Wind Power Denmark', volume: 11200, price: 25.75, change: -1.5 },
      { name: 'Reforestation Brazil', volume: 9800, price: 24.10, change: 8.1 },
      { name: 'Biogas Indonesia', volume: 8900, price: 29.80, change: 2.3 }
    ]
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(20, 20, 25, 0.95)',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '8px',
          padding: '0.75rem',
          color: '#ffffff'
        }}>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#b0b0b0' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ margin: '0.25rem 0 0 0', color: entry.color }}>
              {entry.name}: {entry.name === 'price' ? 
                formatCurrency(formatChartValue(entry.value, 'currency', 2)) : 
                formatNumber(formatChartValue(entry.value, 'number', 0))}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#000000',
      padding: '2rem'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '2rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: '900',
              color: '#2d7c2d',
              fontFamily: 'Orbitron, monospace',
              margin: 0,
              textShadow: '0 0 20px rgba(45, 124, 45, 0.5)'
            }}>
              MARKET ANALYTICS
            </h1>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                style={{
                  padding: '0.75rem 1rem',
                  background: 'rgba(20, 20, 25, 0.8)',
                  border: '1px solid rgba(100, 100, 110, 0.3)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontFamily: 'Orbitron, monospace'
                }}
              >
                <option value="7d">7 Days</option>
                <option value="30d">30 Days</option>
                <option value="90d">90 Days</option>
                <option value="1y">1 Year</option>
              </select>
              <button style={{
                padding: '0.75rem',
                background: 'rgba(45, 124, 45, 0.1)',
                border: '1px solid rgba(45, 124, 45, 0.3)',
                borderRadius: '8px',
                color: '#2d7c2d',
                cursor: 'pointer'
              }}>
                <RefreshCw size={18} />
              </button>
            </div>
          </div>
          <p style={{ 
            color: '#b0b0b0', 
            fontSize: '1.1rem',
            margin: 0
          }}>
            Real-time market insights and trading intelligence for carbon credit markets
          </p>
        </motion.div>

        {/* Market Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem'
          }}
        >
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.2rem',
            textAlign: 'center'
          }}>
            <Globe size={20} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {formatCurrency(analyticsData.summary.totalMarketVolume, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>
              Market Volume
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.2rem',
            textAlign: 'center'
          }}>
            <BarChart3 size={20} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {formatCurrency(analyticsData.summary.avgPricePerTon)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Avg Price/Ton
            </div>
            <div style={{ 
              color: analyticsData.summary.priceChange24h >= 0 ? '#2d7c2d' : '#ff6b6b',
              fontSize: '0.75rem',
              fontFamily: 'Orbitron, monospace'
            }}>
              {analyticsData.summary.priceChange24h >= 0 ? '+' : ''}{analyticsData.summary.priceChange24h}%
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.2rem',
            textAlign: 'center'
          }}>
            <Award size={20} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {formatNumber(analyticsData.summary.activeProjects)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>
              Active Projects
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.2rem',
            textAlign: 'center'
          }}>
            <TrendingUp size={20} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {formatLargeNumber(analyticsData.summary.totalTradingVolume)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Trading Volume
            </div>
            <div style={{ 
              color: analyticsData.summary.volumeChange24h >= 0 ? '#2d7c2d' : '#ff6b6b',
              fontSize: '0.75rem',
              fontFamily: 'Orbitron, monospace'
            }}>
              {analyticsData.summary.volumeChange24h >= 0 ? '+' : ''}{analyticsData.summary.volumeChange24h}%
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.2rem',
            textAlign: 'center'
          }}>
            <Eye size={20} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {analyticsData.marketSentiment.bullish}%
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>
              Bullish Sentiment
            </div>
          </div>
        </motion.div>

        {/* Charts Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* Price & Volume Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: '#ffffff' }}>Price & Volume Trends</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => setSelectedMetric('price')}
                  style={{
                    padding: '0.5rem 1rem',
                    background: selectedMetric === 'price' ? 'rgba(45, 124, 45, 0.2)' : 'transparent',
                    border: '1px solid rgba(45, 124, 45, 0.3)',
                    borderRadius: '6px',
                    color: selectedMetric === 'price' ? '#2d7c2d' : '#a0a0a0',
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                >
                  Price
                </button>
                <button
                  onClick={() => setSelectedMetric('volume')}
                  style={{
                    padding: '0.5rem 1rem',
                    background: selectedMetric === 'volume' ? 'rgba(45, 124, 45, 0.2)' : 'transparent',
                    border: '1px solid rgba(45, 124, 45, 0.3)',
                    borderRadius: '6px',
                    color: selectedMetric === 'volume' ? '#2d7c2d' : '#a0a0a0',
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                >
                  Volume
                </button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.priceHistory}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffaa00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ffaa00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                <XAxis dataKey="date" stroke="#a0a0a0" fontSize={12} />
                <YAxis stroke="#a0a0a0" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                {selectedMetric === 'price' && (
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#00ff88" 
                    fillOpacity={1} 
                    fill="url(#colorPrice)"
                    strokeWidth={2}
                  />
                )}
                {selectedMetric === 'volume' && (
                  <Area 
                    type="monotone" 
                    dataKey="volume" 
                    stroke="#ffaa00" 
                    fillOpacity={1} 
                    fill="url(#colorVolume)"
                    strokeWidth={2}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Project Types Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}
          >
            <h3 style={{ margin: '0 0 1rem 0', color: '#ffffff' }}>Project Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={analyticsData.projectTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {analyticsData.projectTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ marginTop: '1rem' }}>
              {analyticsData.projectTypes.map((type, index) => (
                <div key={index} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '0.5rem',
                  fontSize: '0.8rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ 
                      width: '8px', 
                      height: '8px', 
                      borderRadius: '50%', 
                      background: type.color 
                    }} />
                    <span style={{ color: '#ffffff' }}>{type.name}</span>
                  </div>
                  <span style={{ color: '#b0b0b0', fontFamily: 'Orbitron, monospace' }}>
                    {type.value}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Regional Performance & Top Projects */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Regional Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}
          >
            <h3 style={{ margin: '0 0 1.5rem 0', color: '#ffffff' }}>Regional Performance</h3>
            {analyticsData.regions.map((region, index) => (
              <div key={index} style={{ marginBottom: '1rem' }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '0.5rem'
                }}>
                  <span style={{ color: '#ffffff', fontSize: '0.9rem' }}>{region.region}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ 
                      color: '#b0b0b0', 
                      fontSize: '0.8rem',
                      fontFamily: 'Orbitron, monospace'
                    }}>
                      {formatNumber(region.volume)}
                    </span>
                    <span style={{ 
                      color: region.growth >= 0 ? '#2d7c2d' : '#ff6b6b',
                      fontSize: '0.8rem',
                      fontFamily: 'Orbitron, monospace'
                    }}>
                      +{region.growth}%
                    </span>
                  </div>
                </div>
                <div style={{
                  width: '100%',
                  height: '6px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${region.percentage}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #2d7c2d, #1e5a1e)',
                    borderRadius: '3px'
                  }} />
                </div>
              </div>
            ))}
          </motion.div>

          {/* Top Projects */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}
          >
            <h3 style={{ margin: '0 0 1.5rem 0', color: '#ffffff' }}>Top Performing Projects</h3>
            {analyticsData.topProjects.map((project, index) => (
              <div key={index} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: index < analyticsData.topProjects.length - 1 ? '1px solid rgba(255, 255, 255, 0.05)' : 'none'
              }}>
                <div>
                  <div style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: '600' }}>
                    {project.name}
                  </div>
                  <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    {formatNumber(project.volume)} tons • {formatCurrency(project.price)}
                  </div>
                </div>
                <div style={{ 
                  color: project.change >= 0 ? '#2d7c2d' : '#ff6b6b',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  fontFamily: 'Orbitron, monospace',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  {project.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {project.change >= 0 ? '+' : ''}{project.change}%
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
