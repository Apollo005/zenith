import React from 'react';
import { motion } from 'framer-motion';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Leaf, 
  DollarSign, 
  Award,
  Calendar,
  MapPin
} from 'lucide-react';

const COLORS = ['#2d7c2d', '#1e5a1e', '#3fa83f', '#4db34d', '#1a4a1a'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div style={{
        background: 'rgba(0, 0, 0, 0.9)',
        border: '1px solid rgba(0, 255, 136, 0.3)',
        borderRadius: '0.5rem',
        padding: '0.75rem',
        backdropFilter: 'blur(10px)'
      }}>
        <p style={{ margin: '0 0 0.5rem 0', color: '#ffffff', fontWeight: '600' }}>
          {data.payload.name}
        </p>
        <p style={{ margin: '0', color: data.color }}>
          {data.value.toLocaleString()} tons ({((data.value / data.payload.total) * 100).toFixed(1)}%)
        </p>
        <p style={{ margin: '0', color: '#a0a0a0', fontSize: '0.9rem' }}>
          Value: ${(data.value * data.payload.avgPrice).toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

const PortfolioOverview = ({ data }) => {
  const totalValue = data.summary.totalValue;
  const totalCredits = data.summary.totalCredits;
  const totalRetired = data.summary.totalRetired;

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex',
      gap: '1rem'
    }}>
      {/* Left Side - Portfolio Summary */}
      <div style={{ 
        flex: '1',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Summary Stats - Professional Column Format */}
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          marginBottom: '1rem',
          padding: '0.75rem',
          background: 'rgba(100, 100, 110, 0.05)',
          borderRadius: '8px',
          border: '1px solid rgba(100, 100, 110, 0.2)'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.5rem 0',
            borderBottom: '1px solid rgba(100, 100, 110, 0.1)'
          }}>
            <div style={{ fontSize: '0.8rem', color: '#b0b0b0', fontWeight: '500' }}>
              Portfolio Value
            </div>
            <div style={{ 
              fontSize: '1.1rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              ${totalValue.toFixed(2)}
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.5rem 0',
            borderBottom: '1px solid rgba(100, 100, 110, 0.1)'
          }}>
            <div style={{ fontSize: '0.8rem', color: '#b0b0b0', fontWeight: '500' }}>
              Total Credits
            </div>
            <div style={{ 
              fontSize: '1.1rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {totalCredits.toFixed(2)} tons
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.5rem 0',
            borderBottom: '1px solid rgba(100, 100, 110, 0.1)'
          }}>
            <div style={{ fontSize: '0.8rem', color: '#b0b0b0', fontWeight: '500' }}>
              Retired Credits
            </div>
            <div style={{ 
              fontSize: '1.1rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {totalRetired.toFixed(2)} tons
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.5rem 0'
          }}>
            <div style={{ fontSize: '0.8rem', color: '#b0b0b0', fontWeight: '500' }}>
              24h Change
            </div>
            <div style={{ 
              fontSize: '1.1rem', 
              fontWeight: '700', 
              color: data.summary.valueChange >= 0 ? '#4ade80' : '#ff4444',
              fontFamily: 'Orbitron, monospace'
            }}>
              {data.summary.valueChange >= 0 ? '+' : ''}{data.summary.valueChange.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div style={{ flex: 1, minHeight: '120px' }}>
          <h4 style={{ 
            margin: '0 0 0.5rem 0', 
            fontSize: '0.8rem', 
            color: '#b0b0b0',
            textAlign: 'center'
          }}>
            Credits by Type
          </h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.distribution}
                cx="50%"
                cy="50%"
                innerRadius={25}
                outerRadius={50}
                paddingAngle={2}
                dataKey="amount"
              >
                {data.distribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right Side - Top Holdings (Scrollable) */}
      <div style={{ 
        flex: '1.2',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0
      }}>
        <h4 style={{ 
          margin: '0 0 0.75rem 0', 
          fontSize: '0.8rem', 
          color: '#b0b0b0'
        }}>
          Top Holdings
        </h4>
        
        <div style={{ 
          height: '200px',
          overflowY: 'auto',
          paddingRight: '0.5rem',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(100, 100, 110, 0.3) transparent'
        }}>
          {data.holdings.slice(0, 6).map((holding, index) => (
            <motion.div
              key={holding.id}
              style={{
                padding: '0.5rem',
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
                marginBottom: '0.25rem'
              }}>
                <div style={{ 
                  fontWeight: '600', 
                  color: COLORS[index % COLORS.length],
                  fontSize: '0.75rem',
                  lineHeight: '1.2'
                }}>
                  {holding.projectType}
                </div>
                <div style={{ 
                  fontSize: '0.75rem', 
                  fontWeight: '600',
                  color: '#ffffff'
                }}>
                  {holding.amount} tons
                </div>
              </div>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.65rem',
                color: '#b0b0b0',
                marginBottom: '0.25rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MapPin size={8} />
                  {holding.location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={8} />
                  {holding.vintage}
                </div>
              </div>
              
              <div style={{ 
                fontSize: '0.7rem',
                color: '#2d7c2d',
                fontWeight: '600',
                marginBottom: '0.25rem'
              }}>
                ${(holding.amount * holding.currentPrice).toLocaleString()}
                <span style={{ 
                  color: '#b0b0b0', 
                  fontWeight: '400',
                  marginLeft: '0.25rem',
                  fontSize: '0.65rem'
                }}>
                  (${holding.currentPrice}/ton)
                </span>
              </div>
              
              {holding.gainLoss !== 0 && (
                <div style={{ 
                  fontSize: '0.65rem',
                  color: holding.gainLoss >= 0 ? '#4ade80' : '#ff4444'
                }}>
                  {holding.gainLoss >= 0 ? '+' : ''}{holding.gainLoss.toFixed(1)}% since purchase
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Recent Activity - Compact */}
        {data.recentActivity && data.recentActivity.length > 0 && (
          <div style={{ 
            marginTop: '0.75rem', 
            paddingTop: '0.75rem', 
            borderTop: '1px solid rgba(70, 70, 80, 0.3)'
          }}>
            <h4 style={{ 
              margin: '0 0 0.5rem 0', 
              fontSize: '0.75rem', 
              color: '#b0b0b0'
            }}>
              Recent Activity
            </h4>
            {data.recentActivity.slice(0, 2).map((activity, index) => (
              <div 
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.25rem 0',
                  fontSize: '0.7rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <div style={{ color: activity.type === 'purchase' ? '#4ade80' : '#ff6600' }}>
                    {activity.type === 'purchase' ? <TrendingUp size={10} /> : <Leaf size={10} />}
                  </div>
                  <span style={{ color: '#ffffff' }}>
                    {activity.type === 'purchase' ? 'Bought' : 'Retired'} {activity.amount}t
                  </span>
                </div>
                <div style={{ color: '#b0b0b0', fontSize: '0.65rem' }}>
                  {activity.time}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioOverview;
