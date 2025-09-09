import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  MapPin
} from 'lucide-react';

const COLORS = ['#2d7c2d', '#1e5a1e', '#3fa83f', '#4db34d', '#1a4a1a'];

const TopHoldings = ({ data }) => {
  if (!data || !data.holdings) return null;

  const generateSparklineValues = (seed) => {
    // Deterministic tiny series for UI only
    const values = [];
    let v = (seed % 7) + 8; // base
    for (let i = 0; i < 12; i++) {
      // pseudo-random walk
      v = v + (((seed * (i + 3)) % 5) - 2);
      values.push(Math.max(4, v));
    }
    return values;
  };

  const buildSparklinePath = (values, width = 100, height = 30, padding = 2) => {
    if (!values || values.length === 0) return '';
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const span = Math.max(1, maxV - minV);
    const stepX = (width - padding * 2) / (values.length - 1);
    const points = values.map((v, i) => {
      const x = padding + i * stepX;
      const y = height - padding - ((v - minV) / span) * (height - padding * 2);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    });
    return points.join(' ');
  };

  const buildProjectionPath = (values, width = 100, height = 30, padding = 2, extendPoints = 3) => {
    if (!values || values.length < 2) return '';
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const span = Math.max(1, maxV - minV);
    const stepX = (width - padding * 2) / (values.length - 1);
    const last = values[values.length - 1];
    const prev = values[values.length - 2];
    const slope = last - prev;
    const proj = [];
    for (let i = 1; i <= extendPoints; i++) {
      proj.push(last + slope * i * 0.7);
    }
    const all = [...values, ...proj];
    const startIndex = values.length - 1;
    const path = proj.map((v, idx) => {
      const x = padding + (startIndex + 1 + idx) * stepX;
      const y = height - padding - ((v - minV) / span) * (height - padding * 2);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    });
    return path.join(' ');
  };

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ 
        flex: 1,
        overflowY: 'auto',
        paddingRight: '0.5rem',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(100, 100, 110, 0.3) transparent'
      }}>
        {data.holdings.slice(0, 8).map((holding, index) => (
          <motion.div
            key={holding.id}
            style={{
              padding: '0.75rem',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: '0.5rem',
              marginBottom: '0.5rem',
              border: `1px solid ${COLORS[index % COLORS.length]}20`,
              borderLeft: `3px solid ${COLORS[index % COLORS.length]}`
            }}
            whileHover={{ 
              background: 'rgba(255, 255, 255, 0.05)',
              transition: { duration: 0.2 }
            }}
          >
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start',
              marginBottom: '0.5rem'
            }}>
              <div style={{ 
                fontWeight: '600', 
                color: COLORS[index % COLORS.length],
                fontSize: '0.85rem',
                lineHeight: '1.2'
              }}>
                {holding.projectType}
              </div>
              <div className="crypto-number" style={{ 
                fontSize: '0.85rem', 
                fontWeight: '700',
                color: '#ffffff'
              }}>
                {holding.amount} tons
              </div>
            </div>
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.7rem',
              color: '#b0b0b0',
              marginBottom: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <MapPin size={10} />
                {holding.location}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={10} />
                {holding.vintage}
              </div>
            </div>
            
            <div style={{ 
              fontSize: '0.75rem',
              color: '#2d7c2d',
              fontWeight: '600',
              marginBottom: '0.25rem'
            }}>
              <span className="crypto-number">
                ${(holding.amount * holding.currentPrice).toLocaleString()}
              </span>
              <span style={{ 
                color: '#b0b0b0', 
                fontWeight: '400',
                marginLeft: '0.25rem',
                fontSize: '0.7rem'
              }}>
                (${holding.currentPrice}/ton)
              </span>
            </div>
            
            {holding.gainLoss !== 0 && (
              <div className="crypto-number" style={{ 
                fontSize: '0.7rem',
                color: holding.gainLoss >= 0 ? '#4ade80' : '#ff4444'
              }}>
                {holding.gainLoss >= 0 ? '+' : ''}{holding.gainLoss.toFixed(1)}% since purchase
              </div>
            )}

            {/* Sparkline removed per request; graphs will live in Portfolio holdings cards */}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TopHoldings;

