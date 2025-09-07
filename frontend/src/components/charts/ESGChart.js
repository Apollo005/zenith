import React from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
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
          Score: {payload[0].value}/100
        </p>
        <p style={{ margin: '0', color: '#a0a0a0', fontSize: '0.9rem' }}>
          {getScoreDescription(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

const getScoreDescription = (score) => {
  if (score >= 80) return 'Excellent Performance';
  if (score >= 60) return 'Good Performance';
  if (score >= 40) return 'Average Performance';
  return 'Needs Improvement';
};

const getScoreColor = (score) => {
  if (score >= 80) return '#00ff88';
  if (score >= 60) return '#ffaa00';
  if (score >= 40) return '#ff6600';
  return '#ff4444';
};

const ESGChart = ({ data }) => {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="70%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="rgba(255, 255, 255, 0.2)" />
          <PolarAngleAxis 
            dataKey="category" 
            tick={{ fill: '#a0a0a0', fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]} 
            tick={{ fill: '#a0a0a0', fontSize: 10 }}
            tickCount={6}
          />
          <Tooltip content={<CustomTooltip />} />
          <Radar
            name="ESG Score"
            dataKey="score"
            stroke="#00ff88"
            fill="rgba(0, 255, 136, 0.2)"
            strokeWidth={2}
            dot={{ fill: '#00ff88', strokeWidth: 2, r: 4 }}
          />
        </RadarChart>
      </ResponsiveContainer>
      
      {/* ESG Summary */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '1rem',
        marginTop: '1rem',
        height: '30%'
      }}>
        {data.map((item, index) => (
          <div key={index} style={{
            textAlign: 'center',
            padding: '0.5rem',
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: '0.5rem',
            border: `1px solid ${getScoreColor(item.score)}20`
          }}>
            <div style={{ 
              fontSize: '0.7rem', 
              color: '#a0a0a0',
              marginBottom: '0.25rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {item.category}
            </div>
            <div style={{ 
              fontSize: '1.2rem', 
              fontWeight: '700',
              color: getScoreColor(item.score)
            }}>
              {item.score}
            </div>
            <div style={{ 
              fontSize: '0.6rem', 
              color: '#a0a0a0',
              marginTop: '0.25rem'
            }}>
              {getScoreDescription(item.score)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ESGChart;
