import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div style={{
        background: 'rgba(0, 0, 0, 0.9)',
        border: '1px solid rgba(0, 255, 136, 0.3)',
        borderRadius: '0.5rem',
        padding: '0.75rem',
        backdropFilter: 'blur(10px)'
      }}>
        <p style={{ margin: '0 0 0.5rem 0', color: '#ffffff', fontWeight: '600' }}>
          {label}
        </p>
        <p style={{ margin: '0', color: '#00ff88' }}>
          Price: ${payload[0].value}
        </p>
        {data.volume && (
          <p style={{ margin: '0', color: '#a0a0a0', fontSize: '0.9rem' }}>
            Volume: {data.volume.toLocaleString()} tons
          </p>
        )}
        {data.change && (
          <p style={{ 
            margin: '0', 
            color: data.change >= 0 ? '#00ff88' : '#ff4444',
            fontSize: '0.9rem'
          }}>
            Change: {data.change >= 0 ? '+' : ''}{data.change}%
          </p>
        )}
      </div>
    );
  }
  return null;
};

const PriceChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <defs>
          <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid 
          strokeDasharray="3 3" 
          stroke="rgba(255, 255, 255, 0.1)" 
          horizontal={true}
          vertical={false}
        />
        <XAxis 
          dataKey="time" 
          stroke="#a0a0a0"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis 
          stroke="#a0a0a0"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          domain={['dataMin - 1', 'dataMax + 1']}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="price"
          stroke="#00ff88"
          strokeWidth={2}
          fill="url(#priceGradient)"
          dot={{ fill: '#00ff88', strokeWidth: 2, r: 4 }}
          activeDot={{ 
            r: 6, 
            fill: '#00ff88', 
            stroke: '#ffffff', 
            strokeWidth: 2 
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default PriceChart;

