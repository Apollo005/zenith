import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  RefreshCw,
  LogOut,
  User,
  Settings,
  ChevronDown,
  Home,
  BarChart3,
  Globe,
  MapPin,
  Zap,
  Fuel
} from 'lucide-react';
import PriceChart from './charts/PriceChart';
import TopShareholders from './TopShareholders';
import Projections from './Projections';
import Revenue from './Revenue';
import Map from './Map';
import { generateSampleData } from '../utils/sampleData';
import { formatNumber } from '../utils/formatNumbers';

const Dashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [dataCounts, setDataCounts] = useState({
    territories: 0,
    iouBackbone: 0,
    ownerConditions: 0,
    regulatoryConditions: 0,
    utilityConditions: 0,
    utilitygenicHarms: 0
  });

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

  // Load backend dataset counts for dashboard analytics
  useEffect(() => {
    const loadCounts = async () => {
      try {
        const [terr, bb, oc, rc, uc, uh] = await Promise.all([
          fetch('/static-data/iou_retail_service_territories.geojson').then(r => r.ok ? r.json() : null),
          fetch('/static-data/iou-backbone').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/owner-conditions').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/regulatory-conditions').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/utility-conditions').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/utilitygenic-harms').then(r => r.ok ? r.json() : { data: [] })
        ]);
        setDataCounts({
          territories: terr && terr.features ? terr.features.length : 0,
          iouBackbone: (bb.data || []).length,
          ownerConditions: (oc.data || []).length,
          regulatoryConditions: (rc.data || []).length,
          utilityConditions: (uc.data || []).length,
          utilitygenicHarms: (uh.data || []).length
        });
      } catch (e) {
        // ignore
      }
    };
    loadCounts();
  }, []);

  const refreshData = () => {
    setLoading(true);
    setTimeout(() => {
      setData(generateSampleData());
      setLoading(false);
      setLastUpdate(new Date());
    }, 500);
  };

  // removed crypto token formatting

  const navigationGroups = [
    {
      title: 'Dashboard',
      items: [
        { id: 'overview', label: 'Dashboard', icon: Home },
        { id: 'projections', label: 'Projections', icon: BarChart3 },
        { id: 'revenue', label: 'Revenue', icon: DollarSign },
        { id: 'map', label: 'Map', icon: MapPin }
      ]
    }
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
          <Zap size={24} style={{ color: '#2d7c2d' }} />
          <span>ACME</span>
        </div>
        
        {/* Removed token display */}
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

  if (activeSection === 'projections') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <Projections data={data} />
        </div>
      </div>
    );
  }

  if (activeSection === 'revenue') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <Revenue data={data} />
        </div>
      </div>
    );
  }

  if (activeSection === 'map') {
    return (
      <div style={{ background: '#000000', height: '100vh', display: 'flex', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '280px', width: 'calc(100vw - 280px)', height: '100vh', overflow: 'hidden' }}>
          <Map data={data} />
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
          {/* Retail Service Territories count */}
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
              {formatNumber(dataCounts.territories, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Retail Service Territories
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              GeoJSON features
            </div>
          </div>

          {/* IOU Backbone count */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'center'
          }}>
            <Zap size={24} style={{ color: '#666666', marginBottom: '0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.25rem'
            }}>
              {formatNumber(dataCounts.iouBackbone, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              IOU Backbone Records
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              CSV rows
            </div>
          </div>

          {/* Utility Conditions count */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'center'
          }}>
            <Fuel size={24} style={{ color: '#666666', marginBottom: '0.5rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.25rem'
            }}>
              {formatNumber(dataCounts.utilityConditions, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Utility Conditions
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              CSV rows
            </div>
          </div>

          {/* Regulatory Conditions count */}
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
              {formatNumber(dataCounts.regulatoryConditions, 0)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
              Regulatory Conditions
            </div>
            <div style={{ color: '#888888', fontSize: '0.75rem' }}>
              CSV rows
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
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1rem' }}>Power Generation</h3>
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
                <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>Residential</div>
                <div className="crypto-number" style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.9rem' }}>
                  {formatNumber(data.powerProduction?.find(p => p.name === 'Residential')?.value || 35, 2)}%
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>Commercial</div>
                <div className="crypto-number" style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.9rem' }}>
                  {formatNumber(data.powerProduction?.find(p => p.name === 'Commercial')?.value || 40, 2)}%
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>Industrial</div>
                <div className="crypto-number" style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.9rem' }}>
                  {formatNumber(data.powerProduction?.find(p => p.name === 'Industrial')?.value || 25, 2)}%
                </div>
              </div>
            </div>
          </div>

          {/* Top Shareholders */}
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
              <Users size={20} style={{ color: '#666666', marginRight: '0.5rem' }} />
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1rem' }}>Top 3 Shareholders</h3>
            </div>
            <div style={{ flex: 1, maxHeight: 420}}>
              <TopShareholders data={data} />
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