import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Award,
  BarChart3,
  Activity,
  TreePine,
  Wind,
  Sun,
  Droplets,
  Mountain,
  Factory,
  Clock
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { formatCryptoNumber } from '../utils/formatNumbers';

// Custom tooltip for progress charts
const CustomProgressTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isProjected = data.isProjection;
    const progressValue = payload[0].value;
    
    return (
      <div style={{
        background: 'rgba(0, 0, 0, 0.9)',
        border: '1px solid rgba(0, 255, 136, 0.3)',
        borderRadius: '0.5rem',
        padding: '0.75rem',
        backdropFilter: 'blur(10px)'
      }}>
        <p style={{ margin: '0 0 0.5rem 0', color: '#ffffff', fontWeight: '600' }}>
          Day {label} {isProjected && '(Projected)'}
        </p>
        <p style={{ margin: '0', color: isProjected ? '#888888' : '#00ff88' }}>
          Progress: {progressValue}%
        </p>
        {data.sequestration && (
          <p style={{ margin: '0', color: '#a0a0a0', fontSize: '0.9rem' }}>
            Sequestration: {data.sequestration} tons/day
          </p>
        )}
        {isProjected && (
          <p style={{ margin: '0', color: '#666666', fontSize: '0.8rem', fontStyle: 'italic' }}>
            Projected based on current trend
          </p>
        )}
      </div>
    );
  }
  return null;
};

const ImpactTracker = ({ user }) => {
  const [impactData, setImpactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Simulate real-time CO₂ sequestration data from various projects
  const generateImpactData = () => {
    const projectTypes = [
      {
        id: 'reforestation',
        name: 'Reforestation',
        icon: TreePine,
        color: '#2d7c2d',
        currentSequestration: Math.random() * 50 + 100, // tons CO₂/day
        totalSequestration: Math.random() * 5000 + 15000, // total tons
        efficiency: Math.random() * 20 + 80, // %
        location: 'Amazon Rainforest',
        country: 'Brazil',
        status: 'active'
      },
      {
        id: 'solar',
        name: 'Solar Energy',
        icon: Sun,
        color: '#ffaa00',
        currentSequestration: Math.random() * 30 + 80, // tons CO₂/day
        totalSequestration: Math.random() * 3000 + 8000, // total tons
        efficiency: Math.random() * 15 + 85, // %
        location: 'Rajasthan Solar Park',
        country: 'India',
        status: 'active'
      },
      {
        id: 'wind',
        name: 'Wind Energy',
        icon: Wind,
        color: '#00aaff',
        currentSequestration: Math.random() * 40 + 60, // tons CO₂/day
        totalSequestration: Math.random() * 4000 + 10000, // total tons
        efficiency: Math.random() * 18 + 82, // %
        location: 'Texas Wind Farm',
        country: 'USA',
        status: 'active'
      },
      {
        id: 'biomass',
        name: 'Biomass Energy',
        icon: Factory,
        color: '#ff6600',
        currentSequestration: Math.random() * 25 + 45, // tons CO₂/day
        totalSequestration: Math.random() * 2500 + 6000, // total tons
        efficiency: Math.random() * 12 + 78, // %
        location: 'Indonesian Biogas Plant',
        country: 'Indonesia',
        status: 'active'
      },
      {
        id: 'hydro',
        name: 'Hydroelectric',
        icon: Droplets,
        color: '#0066cc',
        currentSequestration: Math.random() * 35 + 55, // tons CO₂/day
        totalSequestration: Math.random() * 3500 + 9000, // total tons
        efficiency: Math.random() * 16 + 84, // %
        location: 'Three Gorges Dam',
        country: 'China',
        status: 'active'
      },
      {
        id: 'forest_conservation',
        name: 'Forest Conservation',
        icon: Mountain,
        color: '#1e5a1e',
        currentSequestration: Math.random() * 60 + 120, // tons CO₂/day
        totalSequestration: Math.random() * 6000 + 20000, // total tons
        efficiency: Math.random() * 25 + 75, // %
        location: 'Congo Basin',
        country: 'Democratic Republic of Congo',
        status: 'active'
      }
    ];

    const totalDailySequestration = projectTypes.reduce((sum, project) => 
      sum + project.currentSequestration, 0
    );
    
    const totalSequestration = projectTypes.reduce((sum, project) => 
      sum + project.totalSequestration, 0
    );

    const averageEfficiency = projectTypes.reduce((sum, project) => 
      sum + project.efficiency, 0
    ) / projectTypes.length;

    return {
      projects: projectTypes,
      summary: {
        totalDailySequestration,
        totalSequestration,
        averageEfficiency,
        activeProjects: projectTypes.length,
        lastUpdate: new Date()
      },
      trends: {
        dailyChange: (Math.random() - 0.5) * 10, // % change
        weeklyChange: (Math.random() - 0.5) * 15,
        monthlyChange: (Math.random() - 0.5) * 25
      }
    };
  };

  // Generate progress chart data for each project (30-day timeline)
  const generateProgressChartData = (projectId, currentProgress) => {
    const days = 30;
    const data = [];
    const baseProgress = Math.max(0, currentProgress - 25); // Start 25% back from current
    
    for (let i = 0; i < days; i++) {
      const dayProgress = baseProgress + (currentProgress - baseProgress) * (i / (days - 1));
      const variance = (Math.sin(projectId * i * 0.3) + Math.random() * 0.5 - 0.25) * 2;
      const progress = Math.max(0, Math.min(100, dayProgress + variance));
      const sequestration = Math.random() * 20 + 40; // Daily sequestration tons
      
      data.push({
        day: i + 1,
        progress: Math.round(progress * 10) / 10,
        sequestration: Math.round(sequestration * 10) / 10,
        actualProgress: Math.round(progress * 10) / 10, // For historical data
        projectedProgress: null // No projection for historical data
      });
    }
    
    // Add projection for next 10 days
    const lastProgress = data[data.length - 1].progress;
    const slope = Math.max(-2, Math.min(3, (lastProgress - data[data.length - 5].progress) / 5));
    
    for (let i = 0; i < 10; i++) {
      const projectedProgress = Math.max(0, Math.min(100, lastProgress + slope * (i + 1)));
      data.push({
        day: days + i + 1,
        progress: Math.round(projectedProgress * 10) / 10,
        sequestration: Math.round((Math.random() * 15 + 35) * 10) / 10,
        actualProgress: null, // No actual data for projections
        projectedProgress: Math.round(projectedProgress * 10) / 10,
        isProjection: true
      });
    }
    
    return data;
  };

  // Removed unused sparkline helpers (now using Recharts)

  useEffect(() => {
    const loadData = () => {
      setImpactData(generateImpactData());
      setLoading(false);
      setLastUpdate(new Date());
    };

    loadData();

    // Update every 30 seconds to simulate real-time data
    const interval = setInterval(() => {
      setImpactData(generateImpactData());
      setLastUpdate(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const getProjectIcon = (project) => {
    const IconComponent = project.icon;
    return <IconComponent size={20} style={{ color: '#666666' }} />;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#2d7c2d';
      case 'maintenance': return '#ffaa00';
      case 'inactive': return '#666666';
      default: return '#666666';
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#2d7c2d',
        fontFamily: 'Orbitron, monospace'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(45, 124, 45, 0.3)',
            borderLeft: '3px solid #2d7c2d',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          Loading Real-time Impact Data...
        </div>
      </div>
    );
  }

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
            marginBottom: '1rem',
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

        {/* Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}
        >
          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '16px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Activity size={32} style={{ color: '#666666', marginBottom: '1rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.5rem'
            }}>
              {formatCryptoNumber(impactData.summary.totalDailySequestration, 2)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
              Tons CO₂ Sequestered Today
            </div>
            <div style={{ color: '#888888', fontSize: '0.8rem' }}>
              Real-time tracking
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '16px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Globe size={32} style={{ color: '#666666', marginBottom: '1rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.5rem'
            }}>
              {formatCryptoNumber(impactData.summary.totalSequestration, 2)}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
              Total CO₂ Sequestered
            </div>
            <div style={{ color: '#888888', fontSize: '0.8rem' }}>
              All-time impact
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '16px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <BarChart3 size={32} style={{ color: '#666666', marginBottom: '1rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.5rem'
            }}>
              {formatCryptoNumber(impactData.summary.averageEfficiency, 1)}%
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
              Average Efficiency
            </div>
            <div style={{ color: '#888888', fontSize: '0.8rem' }}>
              Project performance
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '16px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Award size={32} style={{ color: '#666666', marginBottom: '1rem' }} />
            <div className="crypto-number" style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              marginBottom: '0.5rem'
            }}>
              {impactData.summary.activeProjects}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
              Active Projects
            </div>
            <div style={{ color: '#888888', fontSize: '0.8rem' }}>
              Worldwide monitoring
            </div>
          </div>
        </motion.div>

        {/* Project Details Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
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
          {impactData.projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              style={{
                background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
                border: '1px solid rgba(100, 100, 110, 0.3)',
                borderRadius: '12px',
                padding: '1rem',
                position: 'relative',
                overflow: 'hidden',
                minWidth: '300px',
                flexShrink: 0
              }}
            >
              {/* Project Header */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {getProjectIcon(project)}
                  <div>
                    <h3 style={{ 
                      margin: '0 0 0.25rem 0', 
                      color: '#ffffff',
                      fontWeight: '700',
                      fontSize: '1rem'
                    }}>
                      {project.name}
                    </h3>
                    <div style={{ 
                      fontSize: '0.8rem', 
                      color: '#b0b0b0',
                      marginTop: '0.25rem'
                    }}>
                      {project.location}, {project.country}
                    </div>
                  </div>
                </div>
                <div style={{
                  padding: '0.25rem 0.75rem',
                  background: `rgba(${project.color.replace('#', '')}, 0.1)`,
                  border: `1px solid ${project.color}40`,
                  borderRadius: '20px',
                  fontSize: '0.7rem',
                  fontWeight: '600',
                  color: project.color,
                  textTransform: 'uppercase'
                }}>
                  {project.status}
                </div>
              </div>

              {/* Sequestration Data */}
              <div style={{ 
                marginBottom: '1.5rem',
                padding: '1rem',
                background: 'rgba(100, 100, 110, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(100, 100, 110, 0.1)'
              }}>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '0.75rem',
                  marginBottom: '0.75rem'
                }}>
                  <div>
                    <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                      Daily Sequestration
                    </div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700',
                      color: project.color
                    }}>
                      {formatCryptoNumber(project.currentSequestration, 2)} tons
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#b0b0b0', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                      Total Sequestration
                    </div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700',
                      color: '#ffffff'
                    }}>
                      {formatCryptoNumber(project.totalSequestration, 2)} tons
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid rgba(100, 100, 110, 0.1)'
                }}>
                  <div>
                    <div style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>
                      Efficiency
                    </div>
                    <div className="crypto-number" style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '600', 
                      color: '#2d7c2d'
                    }}>
                      {formatCryptoNumber(project.efficiency, 1)}%
                    </div>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    color: '#888888',
                    fontSize: '0.8rem'
                  }}>
                    <Clock size={14} style={{ color: '#666666' }} />
                    Updated {lastUpdate.toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {/* Progress is now shown in the interactive chart below */}

              {/* Interactive Progress Chart - Dashboard Style */}
              <div style={{ 
                marginTop: '0.5rem', 
                background: 'rgba(0,0,0,0.4)', 
                borderRadius: '8px', 
                padding: '0.75rem',
                height: '180px'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '0.5rem'
                }}>
                  <span style={{ color: '#b0b0b0', fontSize: '0.8rem' }}>
                    Project Progress
                  </span>
                  <span className="crypto-number" style={{ color: project.color, fontSize: '0.8rem', fontWeight: '600' }}>
                    {formatCryptoNumber((project.totalSequestration / 50000) * 100, 1)}%
                  </span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart 
                    data={generateProgressChartData(project.id.length, (project.totalSequestration / 50000) * 100)}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid 
                      strokeDasharray="3 3" 
                      stroke="rgba(255, 255, 255, 0.1)" 
                      horizontal={true}
                      vertical={false}
                    />
                    <XAxis 
                      dataKey="day" 
                      stroke="#a0a0a0"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      domain={[1, 40]}
                      tickFormatter={(value) => value <= 30 ? `Day ${value}` : `+${value - 30}`}
                    />
                    <YAxis 
                      stroke="#a0a0a0"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip content={<CustomProgressTooltip />} />
                    {/* Historical/Actual Progress Line */}
                    <Line
                      type="monotone"
                      dataKey="actualProgress"
                      stroke={project.color}
                      strokeWidth={2}
                      dot={false}
                      connectNulls={false}
                      activeDot={{ 
                        r: 4, 
                        fill: project.color, 
                        stroke: '#ffffff', 
                        strokeWidth: 2 
                      }}
                      isAnimationActive={true}
                      animationBegin={200}
                      animationDuration={800}
                    />
                    {/* Projected Progress Line */}
                    <Line
                      type="monotone"
                      dataKey="projectedProgress"
                      stroke="#888888"
                      strokeWidth={1.5}
                      strokeDasharray="5 5"
                      dot={false}
                      connectNulls={false}
                      activeDot={{ 
                        r: 3, 
                        fill: '#888888', 
                        stroke: '#ffffff', 
                        strokeWidth: 1 
                      }}
                      isAnimationActive={true}
                      animationBegin={600}
                      animationDuration={400}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Last Update Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            textAlign: 'center',
            marginTop: '2rem',
            padding: '1rem',
            color: '#888888',
            fontSize: '0.9rem'
          }}
        >
          Last updated: {lastUpdate.toLocaleString()} | Data refreshed every 30 seconds
        </motion.div>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default ImpactTracker;

