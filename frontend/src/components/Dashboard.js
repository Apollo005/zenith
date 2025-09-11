import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Leaf, 
  TrendingUp, 
  DollarSign, 
  Users, 
  RefreshCw,
  LogOut,
  User,
  Briefcase,
  Shield,
  Settings,
  ChevronDown,
  Coins,
  Home,
  Store,
  BarChart3,
  Globe,
  ArrowLeftRight
} from 'lucide-react';
import PriceChart from './charts/PriceChart';
import TopHoldings from './TopHoldings';
import Marketplace from './Marketplace';
import TradingMarketplace from './TradingMarketplace';
import CrossAssetTrading from './CrossAssetTrading';
import ImpactTracker from './ImpactTracker';
import Portfolio from './Portfolio';
import ESGTracking from './ESGTracking';
import Analytics from './Analytics';
import { generateSampleData } from '../utils/sampleData';
import { formatCurrency, formatNumber, formatLargeNumber } from '../utils/formatNumbers';

const Dashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    // Simulate API call and real-time updates
    const loadData = () => {
      setTimeout(() => {
        setData(generateSampleData());
        setLoading(false);
        setLastUpdate(new Date());
      }, 1000);
    };

    loadData();

    // Simulate real-time updates every 30 seconds
    const interval = setInterval(() => {
      setData(generateSampleData());
      setLastUpdate(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    setLoading(true);
    setTimeout(() => {
      setData(generateSampleData());
      setLoading(false);
      setLastUpdate(new Date());
    }, 500);
  };

  const formatTokenAmount = (amount) => {
    if (amount >= 1000) {
      return (amount / 1000).toFixed(1) + 'K';
    }
    return amount.toFixed(0);
  };

  const navigationGroups = [
    {
      title: 'Dashboard',
      items: [
        { id: 'overview', label: 'Dashboard', icon: Home },
        { id: 'impact', label: 'Impact Tracker', icon: Leaf },
        { id: 'portfolio', label: 'Portfolio', icon: Briefcase }
      ]
    },
    {
      title: 'Marketplace',
      items: [
        { id: 'marketplace', label: 'Project Marketplace', icon: Store },
        { id: 'trading', label: 'Trading Marketplace', icon: TrendingUp },
        { id: 'crossasset', label: 'Cross-Asset Trading', icon: ArrowLeftRight }
      ]
    },
    {
      title: 'ESG & Analytics',
      items: [
        { id: 'esg', label: 'ESG Tracking', icon: Shield },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 }
      ]
    },
  ];

  // Unified Header Component
  const Sidebar = () => (
    <aside style={{
      width: '280px',
      height: '100vh',
      background: 'linear-gradient(180deg, rgba(15, 15, 20, 0.95) 0%, rgba(10, 10, 15, 0.98) 100%)',
      borderRight: '1px solid rgba(70, 70, 80, 0.3)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100
    }}>
      {/* Logo and User Tokens */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid rgba(70, 70, 80, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div className="logo" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '1.5rem',
          fontWeight: '700',
          color: '#ffffff',
          letterSpacing: '1px'
        }}>
          <Leaf size={24} style={{ color: '#2d7c2d' }} />
          <span>Zenith</span>
        </div>
        
        {/* User Tokens */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(45, 124, 45, 0.1)',
          border: '1px solid rgba(45, 124, 45, 0.3)',
          borderRadius: '8px',
          padding: '0.5rem 0.75rem'
        }}>
          <Coins size={16} style={{ color: '#2d7c2d' }} />
          <span className="crypto-number" style={{
            fontSize: '0.9rem',
            fontWeight: '600',
            color: '#ffffff'
          }}>
            {formatTokenAmount(data?.portfolio?.summary?.totalCredits || 0)}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ 
        flex: 1, 
        padding: '1rem 0',
        overflowY: 'auto'
      }}>
        {navigationGroups.map((group, groupIndex) => (
          <div key={group.title} style={{
            padding: '0 1rem',
            marginBottom: groupIndex < navigationGroups.length - 1 ? '1.5rem' : '0.5rem'
          }}>
            <div style={{
              fontSize: '0.7rem',
              fontWeight: '600',
              color: '#2d7c2d',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '1rem'
            }}>
              {group.title}
            </div>
            {group.items.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  width: '100%',
                  padding: '0.75rem 1rem',
                  background: activeSection === item.id ? 'rgba(100, 100, 110, 0.2)' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  color: activeSection === item.id ? '#ffffff' : '#b0b0b0',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  fontWeight: activeSection === item.id ? '600' : '500',
                  fontSize: '0.9rem',
                  fontFamily: 'inherit',
                  marginBottom: '0.25rem',
                  textAlign: 'left'
                }}
              onMouseEnter={(e) => {
                if (activeSection !== item.id) {
                  e.target.style.background = 'rgba(100, 100, 110, 0.2)';
                  e.target.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (activeSection !== item.id) {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#b0b0b0';
                }
              }}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div style={{
        padding: '1rem',
        borderTop: '1px solid rgba(70, 70, 80, 0.3)'
      }}>
        <div
          className="user-info"
          onClick={() => setShowUserDropdown(!showUserDropdown)}
          style={{
            position: 'relative',
            padding: '0.75rem',
            background: 'rgba(45, 124, 45, 0.1)',
            border: '1px solid rgba(45, 124, 45, 0.3)',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <User size={18} style={{ color: '#2d7c2d' }} />
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.9rem',
                fontWeight: '600',
                color: '#ffffff'
              }}>
                {user?.company || user?.name || 'User'}
              </div>
              <div style={{
                fontSize: '0.7rem',
                color: '#b0b0b0'
              }}>
                Last updated: {lastUpdate.toLocaleTimeString()}
              </div>
            </div>
            <ChevronDown size={14} style={{
              color: '#2d7c2d',
              transform: showUserDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s ease'
            }} />
          </div>

          {/* User Dropdown */}
          {showUserDropdown && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: 0,
              right: 0,
              marginBottom: '0.5rem',
              background: 'rgba(15, 15, 20, 0.95)',
              border: '1px solid rgba(70, 70, 80, 0.6)',
              borderRadius: '8px',
              padding: '1rem',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
              zIndex: 1000
            }}>
              <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(70, 70, 80, 0.4)' }}>
                <div style={{ fontWeight: '600', color: '#ffffff', marginBottom: '0.25rem' }}>
                  {user?.company || user?.name || 'User'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#b0b0b0', fontFamily: 'monospace' }}>
                  {user?.address ? `${user.address.slice(0, 8)}...${user.address.slice(-6)}` : 'No address'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>
                  {user?.email || 'No email'}
                </div>
              </div>

              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.75rem',
                  background: 'transparent',
                  border: '1px solid rgba(45, 124, 45, 0.3)',
                  borderRadius: '8px',
                  color: '#2d7c2d',
                  cursor: 'pointer',
                  marginBottom: '0.5rem'
                }}
              >
                <Settings size={16} />
                Account Settings
              </button>

              <button
                onClick={onLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.75rem',
                  background: 'transparent',
                  border: '1px solid rgba(255, 107, 107, 0.3)',
                  borderRadius: '8px',
                  color: '#ff6b6b',
                  cursor: 'pointer'
                }}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>

        <button
          onClick={refreshData}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            width: '100%',
            padding: '0.75rem',
            marginTop: '0.5rem',
            background: 'rgba(45, 124, 45, 0.1)',
            border: '1px solid rgba(45, 124, 45, 0.3)',
            borderRadius: '8px',
            color: '#2d7c2d',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>
    </aside>
  );

  if (loading && activeSection === 'overview') {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="loading-spinner"></div>
          Loading Carbon Credit Marketplace...
        </div>
      </div>
    );
  }

  // Render specific sections
  if (activeSection === 'marketplace') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <Marketplace user={user} />
        </div>
      </div>
    );
  }

  if (activeSection === 'trading') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <TradingMarketplace user={user} />
        </div>
      </div>
    );
  }

  if (activeSection === 'crossasset') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'auto' }}>
          <CrossAssetTrading user={user} />
        </div>
      </div>
    );
  }

  if (activeSection === 'impact') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <ImpactTracker user={user} />
        </div>
      </div>
    );
  }

  if (activeSection === 'portfolio') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <Portfolio user={user} />
        </div>
      </div>
    );
  }

  if (activeSection === 'esg') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <ESGTracking user={user} />
        </div>
      </div>
    );
  }

  if (activeSection === 'analytics') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <Analytics user={user} />
        </div>
      </div>
    );
  }


  // Default overview section (compact dashboard)
  return (
    <div className="dashboard" style={{ display: 'flex' }}>
      <Sidebar />

      {/* Main Content - Compact Overview */}
      <main style={{ 
        marginLeft: '280px',
        padding: '1rem 2rem', 
        height: '100vh',
        width: 'calc(100vw - 280px)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        position: 'relative'
      }}>
        {/* Key Metrics Summary - Top Row */}
        <motion.div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem'
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'center'
          }}>
            <TrendingUp size={24} style={{ color: '#666666', marginBottom: '0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.25rem'
            }}>
              {formatCurrency(data.marketStats.totalVolume, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Market Volume
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              +{formatNumber(data.marketStats.volumeChange, 1)}%
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'center'
          }}>
            <Leaf size={24} style={{ color: '#666666', marginBottom: '0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.25rem'
            }}>
              {formatLargeNumber(data.marketStats.totalCredits, 1)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              CO₂ Tons Offset
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              Environmental impact
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'center'
          }}>
            <DollarSign size={24} style={{ color: '#666666', marginBottom: '0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.25rem'
            }}>
              {formatCurrency(data.marketStats.avgPrice)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Avg. Price/Ton
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              +{formatNumber(data.marketStats.priceChange, 1)}%
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'center'
          }}>
            <Users size={24} style={{ color: '#666666', marginBottom: '0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.25rem'
            }}>
              {formatNumber(data.marketStats.activeTraders, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Active Traders
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              +{formatNumber(data.marketStats.tradersChange, 1)}%
            </div>
          </div>

        </motion.div>


        {/* Main Content Grid */}
        <motion.div 
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            flex: 1,
            minHeight: 0,
            maxHeight: 'calc(100vh - 200px)', // Prevent infinite expansion
            overflow: 'hidden'
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Market Activity Summary */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
              <Globe size={20} style={{ color: '#666666', marginRight: '0.5rem' }} />
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1rem' }}>Market Activity</h3>
            </div>
            <div style={{ flex: 1, minHeight: '150px', marginBottom: '1rem' }}>
              <PriceChart data={data.priceHistory} />
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              padding: '0.75rem 0',
              borderTop: '1px solid rgba(70, 70, 80, 0.3)'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>Projects</div>
                <div style={{ color: '#ffffff', fontWeight: '700', fontFamily: 'Orbitron, monospace', fontSize: '0.9rem' }}>
                  {formatNumber(data.marketStats.activeTraders, 0)}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>Volume</div>
                <div style={{ color: '#ffffff', fontWeight: '700', fontFamily: 'Orbitron, monospace', fontSize: '0.9rem' }}>
                  {formatLargeNumber(data.marketStats.totalCredits, 1)}
                </div>
              </div>
            </div>
          </div>

          {/* Top Holdings */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem'  }}>
              <Briefcase size={20} style={{ color: '#666666', marginRight: '0.5rem' }} />
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1rem' }}>Top Holdings</h3>
            </div>
            <div style={{ flex: 1, maxHeight: 420}}>
              <TopHoldings data={data.portfolio} />
            </div>
            <div style={{ 
              marginTop: '1rem',
              padding: '0.75rem 0',
              borderTop: '1px solid rgba(70, 70, 80, 0.3)',
              textAlign: 'center'

            }}>
              <button 
                onClick={() => setActiveSection('portfolio')}
                style={{
                  padding: '0.5rem 1rem',
                  background: 'rgba(45, 124, 45, 0.1)',
                  border: '1px solid rgba(45, 124, 45, 0.3)',
                  borderRadius: '6px',
                  color: '#2d7c2d',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
              >
                View Portfolio
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;