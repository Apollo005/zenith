import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Globe, 
  Zap, 
  TrendingUp, 
  TrendingDown,
  Radio,
  BarChart3
} from 'lucide-react';

const RealTimeMetrics = ({ data }) => {
  const [animatedValues, setAnimatedValues] = useState({});

  useEffect(() => {
    // Animate numbers when data changes
    const animate = () => {
      Object.keys(data).forEach(key => {
        if (typeof data[key].value === 'number') {
          let start = animatedValues[key] || 0;
          let end = data[key].value;
          let duration = 1000; // 1 second
          let startTime = Date.now();

          const updateValue = () => {
            let elapsed = Date.now() - startTime;
            let progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            progress = 1 - Math.pow(1 - progress, 3);
            
            let current = start + (end - start) * progress;
            
            setAnimatedValues(prev => ({
              ...prev,
              [key]: current
            }));

            if (progress < 1) {
              requestAnimationFrame(updateValue);
            }
          };

          requestAnimationFrame(updateValue);
        }
      });
    };

    animate();
  }, [data]);

  const formatNumber = (value, type) => {
    if (type === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(value);
    } else if (type === 'percentage') {
      return `${value.toFixed(1)}%`;
    } else {
      return new Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(value);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <Radio className="card-icon" size={20} style={{ marginRight: '0.5rem' }} />
          Real-Time Carbon Market Data
        </h3>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          color: '#00ff88',
          fontSize: '0.9rem'
        }}>
          <Activity size={16} />
          Live
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1.5rem',
        marginTop: '1rem'
      }}>
        {/* Global Trading Volume */}
        <motion.div 
          className="metric-card"
          style={{
            padding: '1rem',
            background: 'rgba(0, 255, 136, 0.05)',
            border: '1px solid rgba(0, 255, 136, 0.2)',
            borderRadius: '0.5rem',
            position: 'relative',
            overflow: 'hidden'
          }}
          whileHover={{ scale: 1.02 }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            <Globe size={18} style={{ color: '#00ff88' }} />
            <span style={{ fontSize: '0.9rem', color: '#a0a0a0' }}>
              Global Volume (24h)
            </span>
          </div>
          <div style={{ 
            fontSize: '1.8rem', 
            fontWeight: '700', 
            color: '#00ff88',
            marginBottom: '0.25rem'
          }}>
            {formatNumber(animatedValues.globalVolume || 0, 'currency')}
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.25rem',
            fontSize: '0.8rem'
          }}>
            {data.globalVolume.change >= 0 ? (
              <TrendingUp size={12} style={{ color: '#00ff88' }} />
            ) : (
              <TrendingDown size={12} style={{ color: '#ff4444' }} />
            )}
            <span style={{ 
              color: data.globalVolume.change >= 0 ? '#00ff88' : '#ff4444' 
            }}>
              {data.globalVolume.change >= 0 ? '+' : ''}{data.globalVolume.change}%
            </span>
          </div>

          {/* Animated background effect */}
          <motion.div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(45deg, transparent 30%, rgba(0, 255, 136, 0.1) 50%, transparent 70%)',
              transform: 'translateX(-100%)',
              pointerEvents: 'none'
            }}
            animate={{
              transform: 'translateX(200%)'
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
          />
        </motion.div>

        {/* Active Markets */}
        <motion.div 
          className="metric-card"
          style={{
            padding: '1rem',
            background: 'rgba(0, 170, 255, 0.05)',
            border: '1px solid rgba(0, 170, 255, 0.2)',
            borderRadius: '0.5rem'
          }}
          whileHover={{ scale: 1.02 }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            <BarChart3 size={18} style={{ color: '#00aaff' }} />
            <span style={{ fontSize: '0.9rem', color: '#a0a0a0' }}>
              Active Markets
            </span>
          </div>
          <div style={{ 
            fontSize: '1.8rem', 
            fontWeight: '700', 
            color: '#00aaff',
            marginBottom: '0.25rem'
          }}>
            {Math.floor(animatedValues.activeMarkets || 0)}
          </div>
          <div style={{ 
            fontSize: '0.8rem',
            color: '#a0a0a0'
          }}>
            Across {data.activeMarkets.countries} countries
          </div>
        </motion.div>

        {/* Live Transactions */}
        <motion.div 
          className="metric-card"
          style={{
            padding: '1rem',
            background: 'rgba(255, 170, 0, 0.05)',
            border: '1px solid rgba(255, 170, 0, 0.2)',
            borderRadius: '0.5rem'
          }}
          whileHover={{ scale: 1.02 }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            <Zap size={18} style={{ color: '#ffaa00' }} />
            <span style={{ fontSize: '0.9rem', color: '#a0a0a0' }}>
              Transactions/min
            </span>
          </div>
          <div style={{ 
            fontSize: '1.8rem', 
            fontWeight: '700', 
            color: '#ffaa00',
            marginBottom: '0.25rem'
          }}>
            {Math.floor(animatedValues.transactionsPerMin || 0)}
          </div>
          <div style={{ 
            fontSize: '0.8rem',
            color: '#a0a0a0'
          }}>
            {formatNumber(data.transactionsPerMin.total, 'number')} today
          </div>
        </motion.div>

        {/* Market Sentiment */}
        <motion.div 
          className="metric-card"
          style={{
            padding: '1rem',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '0.5rem'
          }}
          whileHover={{ scale: 1.02 }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            <Activity size={18} style={{ color: '#ffffff' }} />
            <span style={{ fontSize: '0.9rem', color: '#a0a0a0' }}>
              Market Sentiment
            </span>
          </div>
          <div style={{ 
            fontSize: '1.8rem', 
            fontWeight: '700', 
            color: data.marketSentiment.value >= 70 ? '#00ff88' : 
                   data.marketSentiment.value >= 50 ? '#ffaa00' : '#ff4444',
            marginBottom: '0.25rem'
          }}>
            {formatNumber(animatedValues.marketSentiment || 0, 'percentage')}
          </div>
          <div style={{ 
            fontSize: '0.8rem',
            color: '#a0a0a0'
          }}>
            {data.marketSentiment.trend}
          </div>
        </motion.div>
      </div>

      {/* Recent Market Events */}
      <div style={{ marginTop: '1.5rem' }}>
        <h4 style={{ 
          margin: '0 0 1rem 0', 
          fontSize: '1rem', 
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Activity size={16} />
          Market Events (Last 5 minutes)
        </h4>
        
        <div style={{ 
          maxHeight: '120px', 
          overflowY: 'auto',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '0.5rem',
          padding: '0.5rem'
        }}>
          {data.recentEvents.map((event, index) => (
            <motion.div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem',
                borderBottom: index < data.recentEvents.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                fontSize: '0.85rem'
              }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ 
                  width: '6px', 
                  height: '6px', 
                  borderRadius: '50%',
                  background: event.type === 'large_trade' ? '#00ff88' :
                              event.type === 'new_listing' ? '#00aaff' :
                              event.type === 'price_movement' ? '#ffaa00' : '#ffffff'
                }} />
                <span style={{ color: '#ffffff' }}>{event.description}</span>
              </div>
              <div style={{ 
                color: '#a0a0a0',
                fontSize: '0.75rem'
              }}>
                {event.time}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RealTimeMetrics;
