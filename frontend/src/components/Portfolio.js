import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign, 
  Leaf, 
  Award,
  History,
  BarChart3,
  PieChart
} from 'lucide-react';
import { formatCurrency, formatNumber, formatLargeNumber } from '../utils/formatNumbers';

const Portfolio = ({ user }) => {
  const [activeTab, setActiveTab] = useState('holdings');

  // Sample portfolio data
  const portfolioData = {
    summary: {
      totalValue: 425750,
      totalCredits: 15650,
      totalRetired: 3200,
      dayChange: 3.2,
      weekChange: 8.7,
      totalGainLoss: 42150
    },
    holdings: [
      {
        id: 1,
        projectName: "Amazon Forest Conservation",
        projectType: "Forest",
        location: "Brazil",
        amount: 5200,
        currentPrice: 28.50,
        purchasePrice: 25.20,
        purchaseDate: "2023-08-15",
        retired: 1200,
        gainLoss: 13.1,
        vintage: 2023
      },
      {
        id: 2,
        projectName: "Solar Farm Rajasthan",
        projectType: "Solar",
        location: "India",
        amount: 3800,
        currentPrice: 32.20,
        purchasePrice: 30.50,
        purchaseDate: "2023-09-02",
        retired: 800,
        gainLoss: 5.6,
        vintage: 2023
      },
      {
        id: 3,
        projectName: "Wind Power Texas",
        projectType: "Wind",
        location: "Texas, USA",
        amount: 4200,
        currentPrice: 25.75,
        purchasePrice: 27.10,
        purchaseDate: "2023-07-20",
        retired: 900,
        gainLoss: -5.0,
        vintage: 2023
      },
      {
        id: 4,
        projectName: "Reforestation Kenya",
        projectType: "Reforestation",
        location: "Kenya",
        amount: 2450,
        currentPrice: 24.10,
        purchasePrice: 22.80,
        purchaseDate: "2023-06-10",
        retired: 300,
        gainLoss: 5.7,
        vintage: 2022
      }
    ],
    transactions: [
      { id: 1, type: 'purchase', project: 'Amazon Forest Conservation', amount: 1000, price: 28.50, date: '2023-11-15', total: 28500 },
      { id: 2, type: 'retirement', project: 'Solar Farm Rajasthan', amount: 500, price: 32.20, date: '2023-11-10', total: 16100 },
      { id: 3, type: 'purchase', project: 'Wind Power Texas', amount: 800, price: 25.75, date: '2023-11-05', total: 20600 },
      { id: 4, type: 'sale', project: 'Reforestation Kenya', amount: 200, price: 24.10, date: '2023-11-01', total: 4820 },
      { id: 1, type: 'purchase', project: 'gree Forest Conservation', amount: 1000, price: 28.50, date: '2023-11-15', total: 28500 },
      { id: 1, type: 'purchase', project: 'gre Forest Conservation', amount: 1000, price: 28.50, date: '2023-11-15', total: 28500 },
      { id: 1, type: 'purchase', project: 'gr Forest Conservation', amount: 1000, price: 28.50, date: '2023-11-15', total: 28500 }
    ]
  };

  const handleRetireCredits = (holding, amount) => {
    alert(`Retiring ${amount} tons from ${holding.projectName} for carbon offsetting`);
  };

  const handleSell = (holding, amount) => {
    alert(`Selling ${amount} tons from ${holding.projectName} at current market price`);
  };

  const getTotalValue = () => {
    return portfolioData.holdings.reduce((sum, holding) => 
      sum + (holding.amount * holding.currentPrice), 0
    );
  };

  // Icons removed for holdings header (cleaner look)

  // Removed local sparkline helpers (graphs not shown in holdings)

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
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '900',
            color: '#2d7c2d',
            fontFamily: 'Orbitron, monospace',
            textAlign: 'center',
            marginBottom: '0.5rem',
            textShadow: '0 0 20px rgba(45, 124, 45, 0.5)'
          }}>
          </h1>
          <p style={{ 
            textAlign: 'center', 
            color: '#b0b0b0', 
            fontSize: '1.1rem',
            marginBottom: '2rem'
          }}>
          </p>
        </motion.div>

        {/* Portfolio Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem'
          }}
        >
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <DollarSign size={24} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.8rem', 
              fontWeight: '700', 
              color: '#ffffff'
            }}>
              {formatCurrency(getTotalValue(), 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Total Portfolio Value
            </div>
            <div className="crypto-number" style={{ 
              color: portfolioData.summary.dayChange >= 0 ? '#2d7c2d' : '#ff6b6b',
              fontSize: '0.8rem'
            }}>
              {portfolioData.summary.dayChange >= 0 ? '+' : ''}{portfolioData.summary.dayChange}% (24h)
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Leaf size={24} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.8rem', 
              fontWeight: '700', 
              color: '#ffffff'
            }}>
              {formatLargeNumber(portfolioData.summary.totalCredits)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Total Credits Owned
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Award size={24} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.8rem', 
              fontWeight: '700', 
              color: '#ffffff'
            }}>
              {formatLargeNumber(portfolioData.summary.totalRetired)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Credits Retired
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <BarChart3 size={24} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.8rem', 
              fontWeight: '700', 
              color: portfolioData.summary.totalGainLoss >= 0 ? '#2d7c2d' : '#ff6b6b'
            }}>
              {portfolioData.summary.totalGainLoss >= 0 ? '+' : ''}{formatCurrency(portfolioData.summary.totalGainLoss, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Total Gain/Loss
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          marginBottom: '2rem',
          borderBottom: '1px solid rgba(100, 100, 110, 0.3)'
        }}>
          {[
            { id: 'holdings', label: 'Holdings', icon: PieChart },
            { id: 'transactions', label: 'Transactions', icon: History }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '1rem 1.5rem',
                background: activeTab === tab.id ? 'rgba(45, 124, 45, 0.1)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid #2d7c2d' : '2px solid transparent',
                color: activeTab === tab.id ? '#2d7c2d' : '#a0a0a0',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: '600'
              }}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Holdings Tab */}
        {activeTab === 'holdings' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="horizontal-scroll"
            style={{
              display: 'flex',
              overflowX: 'auto',
              gap: '1rem',
              paddingBottom: '0.5rem',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(100, 100, 110, 0.3) transparent'
            }}
          >
            {portfolioData.holdings.map((holding, index) => (
              <motion.div
                key={holding.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                style={{
                  background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
                  border: '1px solid rgba(100, 100, 110, 0.3)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  minWidth: '350px',
                  flexShrink: 0
                }}
              >
                {/* Project Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      margin: 0, 
                      color: '#ffffff',
                      fontSize: '1rem',
                      fontWeight: '700'
                    }}>
                      {holding.projectName}
                    </h3>
                    <p style={{ 
                      margin: '0.25rem 0 0 0', 
                      color: '#b0b0b0',
                      fontSize: '0.85rem'
                    }}>
                      {holding.location} • {holding.vintage}
                    </p>
                  </div>
                  <div className="crypto-number" style={{ 
                    color: holding.gainLoss >= 0 ? '#2d7c2d' : '#ff6b6b',
                    fontWeight: '700',
                    fontSize: '0.9rem'
                  }}>
                    {holding.gainLoss >= 0 ? '+' : ''}{holding.gainLoss}%
                  </div>
                </div>

                {/* Holdings Stats */}
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '1rem',
                  marginBottom: '1rem',
                  padding: '1rem',
                  background: 'rgba(100, 100, 110, 0.05)',
                  borderRadius: '8px',
                  border: '1px solid rgba(100, 100, 110, 0.1)'
                }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>Holdings</div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700', 
                      color: '#ffffff'
                    }}>
                      {formatNumber(holding.amount)} tons
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>Current Value</div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700', 
                      color: '#2d7c2d'
                    }}>
                      {formatCurrency(holding.amount * holding.currentPrice, 0)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>Retired</div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1rem', 
                      fontWeight: '600', 
                      color: '#ffffff'
                    }}>
                      {formatNumber(holding.retired)} tons
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>Avg. Price</div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1rem', 
                      fontWeight: '600', 
                      color: '#ffffff'
                    }}>
                      {formatCurrency(holding.purchasePrice)}
                    </div>
                  </div>
                </div>


                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleRetireCredits(holding, 100)}
                    style={{
                      flex: 1,
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(100, 100, 110, 0.2)',
                      border: '1px solid rgba(100, 100, 110, 0.4)',
                      borderRadius: '4px',
                      color: '#a0a0a0',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontFamily: 'monospace',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(100, 100, 110, 0.3)';
                      e.target.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'rgba(100, 100, 110, 0.2)';
                      e.target.style.color = '#a0a0a0';
                    }}
                  >
                    RETIRE
                  </button>

                  <button
                    onClick={() => handleSell(holding, 100)}
                    style={{
                      flex: 1,
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(45, 124, 45, 0.2)',
                      border: '1px solid rgba(45, 124, 45, 0.5)',
                      borderRadius: '4px',
                      color: '#2d7c2d',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(45, 124, 45, 0.3)';
                      e.target.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'rgba(45, 124, 45, 0.2)';
                      e.target.style.color = '#2d7c2d';
                    }}
                  >
                    SELL
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}
          >
            <h3 style={{ 
              margin: '0 0 1.5rem 0', 
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <History size={20} />
              Recent Transactions
            </h3>
            
            <div style={{
              maxHeight: '280px',
              overflowY: 'auto',
              paddingRight: '0.5rem',
              paddingBottom: '1rem',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(100, 100, 110, 0.3) transparent',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, background: 'rgba(20, 20, 25, 0.95)' }}>
                  <tr style={{ borderBottom: '1px solid rgba(100, 100, 110, 0.3)' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#b0b0b0', fontSize: '0.9rem' }}>Type</th>
                    <th style={{ padding: '1rem', textAlign: 'left', color: '#b0b0b0', fontSize: '0.9rem' }}>Project</th>
                    <th style={{ padding: '1rem', textAlign: 'right', color: '#b0b0b0', fontSize: '0.9rem' }}>Amount</th>
                    <th style={{ padding: '1rem', textAlign: 'right', color: '#b0b0b0', fontSize: '0.9rem' }}>Price</th>
                    <th style={{ padding: '1rem', textAlign: 'right', color: '#b0b0b0', fontSize: '0.9rem' }}>Total</th>
                    <th style={{ padding: '1rem', textAlign: 'right', color: '#b0b0b0', fontSize: '0.9rem' }}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioData.transactions.map(transaction => (
                    <tr key={transaction.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: '600',
                          background: transaction.type === 'purchase' ? 'rgba(45, 124, 45, 0.1)' :
                                     transaction.type === 'sale' ? 'rgba(255, 170, 0, 0.1)' :
                                     'rgba(255, 107, 107, 0.1)',
                          color: transaction.type === 'purchase' ? '#2d7c2d' :
                                 transaction.type === 'sale' ? '#ffaa00' :
                                 '#ff6b6b'
                        }}>
                          {transaction.type === 'purchase' && <TrendingUp size={12} />}
                          {transaction.type === 'sale' && <TrendingDown size={12} />}
                          {transaction.type === 'retirement' && <Award size={12} />}
                          {transaction.type.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: '#ffffff' }}>{transaction.project}</td>
                      <td className="crypto-number" style={{ padding: '1rem', textAlign: 'right', color: '#ffffff' }}>
                        {formatNumber(transaction.amount)} tons
                      </td>
                      <td className="crypto-number" style={{ padding: '1rem', textAlign: 'right', color: '#ffffff' }}>
                        {formatCurrency(transaction.price)}
                      </td>
                      <td className="crypto-number" style={{ padding: '1rem', textAlign: 'right', color: '#2d7c2d', fontWeight: '700' }}>
                        {formatCurrency(transaction.total, 0)}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right', color: '#a0a0a0', fontSize: '0.9rem' }}>
                        {transaction.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
