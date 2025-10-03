import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  TrendingUp,
  Building2,
  Award,
  Percent
} from 'lucide-react';
import { formatNumber, formatCurrency } from '../utils/formatNumbers';

const TopShareholders = ({ data }) => {
  if (!data || !data.shareholders) return null;

  const shareholders = data.shareholders.slice(0, 3);

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return Award;
      case 2: return TrendingUp;
      case 3: return Building2;
      default: return Users;
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 1: return '#ffd700'; // Gold
      case 2: return '#c0c0c0'; // Silver
      case 3: return '#cd7f32'; // Bronze
      default: return '#2d7c2d';
    }
  };

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        marginBottom: '1rem',
        gap: '0.75rem'
      }}>
        <Users size={20} style={{ color: '#666666' }} />
        <h3 style={{ 
          margin: 0, 
          color: '#ffffff', 
          fontSize: '1rem',
          fontWeight: '600'
        }}>
          Top 3 Shareholders
        </h3>
      </div>

      <div style={{ 
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        overflowY: 'auto',
        maxHeight: '300px',
        paddingRight: '0.5rem',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(100, 100, 110, 0.3) transparent'
      }}>
        {shareholders.map((shareholder, index) => {
          const rank = index + 1;
          const RankIcon = getRankIcon(rank);
          const rankColor = getRankColor(rank);

          return (
            <motion.div
              key={shareholder.id || index}
              style={{
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: '8px',
                border: `1px solid ${rankColor}30`,
                borderLeft: `4px solid ${rankColor}`,
                position: 'relative'
              }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ 
                background: 'rgba(255, 255, 255, 0.05)',
                transform: 'translateX(4px)',
                transition: { duration: 0.2 }
              }}
            >
              {/* Rank Badge */}
              <div style={{
                position: 'absolute',
                top: '0.75rem',
                right: '0.75rem',
                background: rankColor,
                color: '#000000',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: '700'
              }}>
                {rank}
              </div>

              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem',
                marginBottom: '0.75rem'
              }}>
                <div style={{
                  background: `rgba(${rank === 1 ? '255, 215, 0' : rank === 2 ? '192, 192, 192' : '205, 127, 50'}, 0.1)`,
                  border: `1px solid ${rankColor}40`,
                  borderRadius: '6px',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <RankIcon size={18} style={{ color: rankColor }} />
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontWeight: '600', 
                    color: '#ffffff',
                    fontSize: '0.95rem',
                    marginBottom: '0.25rem'
                  }}>
                    {shareholder.name}
                  </div>
                  <div style={{ 
                    fontSize: '0.8rem',
                    color: '#b0b0b0'
                  }}>
                    {shareholder.type || 'Institutional Investor'}
                  </div>
                </div>
              </div>

              {/* Ownership Percentage */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '6px',
                padding: '0.75rem',
                marginBottom: '0.5rem'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem'
                }}>
                  <Percent size={14} style={{ color: rankColor }} />
                  <span style={{ 
                    fontSize: '0.8rem',
                    color: '#b0b0b0',
                    fontWeight: '500'
                  }}>
                    Ownership
                  </span>
                </div>
                <div style={{ 
                  fontSize: '1.1rem', 
                  fontWeight: '700',
                  color: rankColor,
                  fontFamily: 'Orbitron, monospace'
                }}>
                  <span className="crypto-number">{formatNumber(shareholder.percentage, 2)}%</span>
                </div>
              </div>

              {/* Additional Info */}
              {shareholder.shares && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: '#888888'
                }}>
                  <span>Shares:</span>
                  <span className="crypto-number" style={{ 
                    fontFamily: 'monospace',
                    fontWeight: '600'
                  }}>
                    {shareholder.shares.toLocaleString()}
                  </span>
                </div>
              )}

              {shareholder.value && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: '#888888',
                  marginTop: '0.25rem'
                }}>
                  <span>Value:</span>
                  <span className="crypto-number" style={{ 
                    fontFamily: 'monospace',
                    fontWeight: '600',
                    color: '#2d7c2d'
                  }}>
                    {formatCurrency(shareholder.value, 2)}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Summary */}
      <div style={{
        marginTop: '1rem',
        padding: '0.75rem',
        background: 'rgba(45, 124, 45, 0.05)',
        border: '1px solid rgba(45, 124, 45, 0.2)',
        borderRadius: '6px',
        textAlign: 'center'
      }}>
        <div style={{ 
          fontSize: '0.8rem',
          color: '#b0b0b0',
          marginBottom: '0.25rem'
        }}>
          Total Top 3 Ownership
        </div>
        <div style={{ 
          fontSize: '1rem',
          fontWeight: '700',
          color: '#2d7c2d',
          fontFamily: 'Orbitron, monospace'
        }}>
          <span className="crypto-number">{formatNumber(shareholders.reduce((sum, s) => sum + s.percentage, 0), 2)}%</span>
        </div>
      </div>
    </div>
  );
};

export default TopShareholders;
