import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  MapPin
} from 'lucide-react';

const COLORS = ['#2d7c2d', '#1e5a1e', '#3fa83f', '#4db34d', '#1a4a1a'];

const TopHoldings = ({ data }) => {
  if (!data || !data.holdings) return null;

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
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TopHoldings;

