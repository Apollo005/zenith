import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  Building2, 
  Zap, 
  Fuel,
  BarChart3
} from 'lucide-react';
import { formatCurrency } from '../utils/formatNumbers';
import { formatNumber } from '../utils/formatNumbers';

const Revenue = ({ data }) => {
  const [remoteData, setRemoteData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/static-data/revenue.json');
        if (res.ok) {
          const json = await res.json();
          setRemoteData(json);
        }
      } catch (e) {}
    };
    load();
  }, []);

  const effective = remoteData || data;
  if (!effective) return null;

  const companyData = effective.company || {
    ticker: 'ACME',
    type: 'dual',
    annualRevenue: 1250000000,
    gasRevenue: 45,
    electricRevenue: 55
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'gas': return Fuel;
      case 'electric': return Zap;
      case 'dual': return Building2;
      default: return Building2;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'gas': return 'Gas Utility';
      case 'electric': return 'Electric Utility';
      case 'dual': return 'Gas & Electric Utility';
      default: return 'Utility';
    }
  };

  const TypeIcon = getTypeIcon(companyData.type);

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      padding: '1rem'
    }}>
      {/* Company Header */}
      <motion.div
        style={{
          background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '12px',
          padding: '1.5rem'
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              background: 'rgba(45, 124, 45, 0.1)',
              border: '1px solid rgba(45, 124, 45, 0.3)',
              borderRadius: '8px',
              padding: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <TypeIcon size={24} style={{ color: '#2d7c2d' }} />
              <div>
                <div style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: '700', 
                  color: '#ffffff',
                  fontFamily: 'Orbitron, monospace'
                }}>
                  {companyData.ticker}
                </div>
                <div style={{ 
                  fontSize: '0.9rem', 
                  color: '#b0b0b0',
                  textTransform: 'capitalize'
                }}>
                  {getTypeLabel(companyData.type)}
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ textAlign: 'right' }}>
            <div style={{ 
              fontSize: '0.8rem', 
              color: '#b0b0b0',
              marginBottom: '0.25rem'
            }}>
              Last Updated
            </div>
            <div style={{ 
              fontSize: '0.9rem', 
              color: '#ffffff',
              fontFamily: 'monospace'
            }}>
              {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* Annual Revenue */}
        <div style={{
          background: 'rgba(45, 124, 45, 0.05)',
          border: '1px solid rgba(45, 124, 45, 0.2)',
          borderRadius: '8px',
          padding: '1rem'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            <DollarSign size={20} style={{ color: '#2d7c2d' }} />
            <h4 style={{ 
              margin: 0, 
              color: '#ffffff', 
              fontSize: '1.1rem',
              fontWeight: '600'
            }}>
              Annual Revenue
            </h4>
          </div>
          
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: '700', 
            color: '#ffffff',
            fontFamily: 'Orbitron, monospace',
            marginBottom: '1rem'
          }}>
            {formatCurrency(companyData.annualRevenue, 0)}
          </div>

          {/* Revenue Breakdown */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '1rem'
          }}>
            <div style={{
              background: 'rgba(255, 107, 107, 0.1)',
              border: '1px solid rgba(255, 107, 107, 0.3)',
              borderRadius: '6px',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                gap: '0.5rem',
                marginBottom: '0.5rem'
              }}>
                <Fuel size={16} style={{ color: '#ff6b6b' }} />
                <span style={{ color: '#ff6b6b', fontSize: '0.9rem', fontWeight: '600' }}>
                  Gas
                </span>
              </div>
              <div style={{ 
                fontSize: '1.2rem', 
                fontWeight: '700', 
                color: '#ffffff',
                fontFamily: 'Orbitron, monospace'
              }}>
                <span className="crypto-number">{formatNumber(companyData.gasRevenue, 2)}%</span>
              </div>
            </div>

            <div style={{
              background: 'rgba(45, 124, 45, 0.1)',
              border: '1px solid rgba(45, 124, 45, 0.3)',
              borderRadius: '6px',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                gap: '0.5rem',
                marginBottom: '0.5rem'
              }}>
                <Zap size={16} style={{ color: '#2d7c2d' }} />
                <span style={{ color: '#2d7c2d', fontSize: '0.9rem', fontWeight: '600' }}>
                  Electric
                </span>
              </div>
              <div style={{ 
                fontSize: '1.2rem', 
                fontWeight: '700', 
                color: '#ffffff',
                fontFamily: 'Orbitron, monospace'
              }}>
                <span className="crypto-number">{formatNumber(companyData.electricRevenue, 2)}%</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Revenue by Customer Type Table */}
      <motion.div
        style={{
          background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '12px',
          padding: '1.5rem',
          flex: 1
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}>
          <BarChart3 size={24} style={{ color: '#2d7c2d' }} />
          <h3 style={{ 
            margin: 0, 
            color: '#ffffff', 
            fontSize: '1.2rem',
            fontWeight: '600'
          }}>
            Revenue by Customer Type
          </h3>
        </div>

        <div style={{
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          overflow: 'hidden',
          border: '1px solid rgba(70, 70, 80, 0.3)'
        }}>
          {/* Table Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            background: 'rgba(45, 124, 45, 0.1)',
            borderBottom: '1px solid rgba(70, 70, 80, 0.3)'
          }}>
            <div style={{ 
              padding: '1rem', 
              fontWeight: '600', 
              color: '#2d7c2d',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Type
            </div>
            <div style={{ 
              padding: '1rem', 
              fontWeight: '600', 
              color: '#2d7c2d',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              textAlign: 'center'
            }}>
              Revenue
            </div>
            <div style={{ 
              padding: '1rem', 
              fontWeight: '600', 
              color: '#2d7c2d',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              textAlign: 'right'
            }}>
              Rev/Customer
            </div>
          </div>

          {/* Table Rows */}
          {effective.revenueByType?.map((row, index) => (
            <div 
              key={index}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                borderBottom: index < effective.revenueByType.length - 1 ? '1px solid rgba(70, 70, 80, 0.2)' : 'none',
                background: index % 2 === 0 ? 'rgba(255, 255, 255, 0.02)' : 'transparent'
              }}
            >
              <div style={{ 
                padding: '1rem', 
                color: '#ffffff',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}>
                {row.type}
              </div>
              <div style={{ 
                padding: '1rem', 
                color: '#ffffff',
                textAlign: 'center',
                fontFamily: 'Orbitron, monospace',
                fontWeight: '600'
              }}>
                <span className="crypto-number">{formatCurrency(row.revenue, 2)}</span>
              </div>
              <div style={{ 
                padding: '1rem', 
                color: '#2d7c2d',
                textAlign: 'right',
                fontFamily: 'Orbitron, monospace',
                fontWeight: '600'
              }}>
                <span className="crypto-number">{formatCurrency(row.revenuePerCustomer, 2)}</span>
              </div>
            </div>
          )) || (
            // Default data if none provided
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                borderBottom: '1px solid rgba(70, 70, 80, 0.2)',
                background: 'rgba(255, 255, 255, 0.02)'
              }}>
                <div style={{ padding: '1rem', color: '#ffffff', fontWeight: '600', fontSize: '0.9rem' }}>
                  Residential
                </div>
                <div style={{ 
                  padding: '1rem', 
                  color: '#ffffff', 
                  textAlign: 'center',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: '600'
                }}>
                  $450M
                </div>
                <div style={{ 
                  padding: '1rem', 
                  color: '#2d7c2d',
                  textAlign: 'right',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: '600'
                }}>
                  $1,200
                </div>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                borderBottom: '1px solid rgba(70, 70, 80, 0.2)',
                background: 'transparent'
              }}>
                <div style={{ padding: '1rem', color: '#ffffff', fontWeight: '600', fontSize: '0.9rem' }}>
                  Commercial
                </div>
                <div style={{ 
                  padding: '1rem', 
                  color: '#ffffff', 
                  textAlign: 'center',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: '600'
                }}>
                  $500M
                </div>
                <div style={{ 
                  padding: '1rem', 
                  color: '#2d7c2d',
                  textAlign: 'right',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: '600'
                }}>
                  $8,500
                </div>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                background: 'rgba(255, 255, 255, 0.02)'
              }}>
                <div style={{ padding: '1rem', color: '#ffffff', fontWeight: '600', fontSize: '0.9rem' }}>
                  Industrial
                </div>
                <div style={{ 
                  padding: '1rem', 
                  color: '#ffffff', 
                  textAlign: 'center',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: '600'
                }}>
                  $300M
                </div>
                <div style={{ 
                  padding: '1rem', 
                  color: '#2d7c2d',
                  textAlign: 'right',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: '600'
                }}>
                  $45,000
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Revenue;
