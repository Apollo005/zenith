import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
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
        <p style={{ margin: '0', color: '#ffaa00' }}>
          Volume: {payload[0].value.toLocaleString()} tons
        </p>
        {data.transactions && (
          <p style={{ margin: '0', color: '#a0a0a0', fontSize: '0.9rem' }}>
            Transactions: {data.transactions}
          </p>
        )}
        {data.avgPrice && (
          <p style={{ margin: '0', color: '#a0a0a0', fontSize: '0.9rem' }}>
            Avg Price: ${data.avgPrice}
          </p>
        )}
      </div>
    );
  }
  return null;
};

const VolumeChart = ({ data }) => {
  // Generate colors based on volume (higher volume = brighter green)
  const maxVolume = Math.max(...data.map(d => d.volume));
  
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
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
          tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="volume" radius={[2, 2, 0, 0]}>
          {data.map((entry, index) => {
            const intensity = entry.volume / maxVolume;
            const opacity = 0.4 + (intensity * 0.6); // Range from 0.4 to 1.0
            return (
              <Cell 
                key={`cell-${index}`} 
                fill={`rgba(255, 170, 0, ${opacity})`} 
              />
            );
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default VolumeChart;
