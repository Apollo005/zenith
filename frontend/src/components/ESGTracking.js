import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Leaf, 
  Users, 
  Shield, 
  Target,
  TrendingUp,
  Award,
  Calendar,
  BarChart3,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';
import { formatNumber, formatPercentage, formatChartValue } from '../utils/formatNumbers';

const ESGTracking = ({ user }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Sample ESG data
  const esgData = {
    overview: {
      environmental: 85,
      social: 78,
      governance: 92,
      overall: 85,
      industryAverage: 72,
      ranking: 'A+'
    },
    goals: [
      { 
        id: 1, 
        category: 'Environmental', 
        title: 'Carbon Neutrality by 2025', 
        progress: 67, 
        target: '100% net-zero emissions',
        status: 'on-track'
      },
      { 
        id: 2, 
        category: 'Social', 
        title: 'Diverse Workforce', 
        progress: 45, 
        target: '50% gender diversity',
        status: 'behind'
      },
      { 
        id: 3, 
        category: 'Governance', 
        title: 'Board Independence', 
        progress: 88, 
        target: '80% independent directors',
        status: 'achieved'
      },
      { 
        id: 4, 
        category: 'Environmental', 
        title: 'Renewable Energy', 
        progress: 92, 
        target: '100% renewable energy',
        status: 'on-track'
      }
    ],
    metrics: {
      environmental: [
        { metric: 'CO₂ Emissions Reduced', value: 2450, unit: 'tons', change: 15.2 },
        { metric: 'Renewable Energy Usage', value: 78, unit: '%', change: 8.5 },
        { metric: 'Waste Recycled', value: 89, unit: '%', change: 12.1 },
        { metric: 'Water Conservation', value: 34, unit: '%', change: 22.3 }
      ],
      social: [
        { metric: 'Employee Satisfaction', value: 4.2, unit: '/5', change: 5.0 },
        { metric: 'Training Hours per Employee', value: 32, unit: 'hours', change: 18.5 },
        { metric: 'Community Investment', value: 125000, unit: '$', change: 25.8 },
        { metric: 'Safety Incidents', value: 0.8, unit: 'per 1000', change: -45.2 }
      ],
      governance: [
        { metric: 'Board Diversity', value: 67, unit: '%', change: 15.5 },
        { metric: 'Ethics Training Completion', value: 98, unit: '%', change: 3.2 },
        { metric: 'Audit Compliance', value: 100, unit: '%', change: 0 },
        { metric: 'Risk Management Score', value: 94, unit: '/100', change: 8.1 }
      ]
    },
    trends: [
      { month: 'Jan', environmental: 78, social: 72, governance: 85 },
      { month: 'Feb', environmental: 80, social: 74, governance: 87 },
      { month: 'Mar', environmental: 82, social: 75, governance: 88 },
      { month: 'Apr', environmental: 83, social: 76, governance: 90 },
      { month: 'May', environmental: 85, social: 77, governance: 91 },
      { month: 'Jun', environmental: 85, social: 78, governance: 92 }
    ]
  };

  const radarData = [
    { category: 'Environmental', score: esgData.overview.environmental },
    { category: 'Social', score: esgData.overview.social },
    { category: 'Governance', score: esgData.overview.governance }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'achieved': return '#00ff88';
      case 'on-track': return '#ffaa00';
      case 'behind': return '#ff6b6b';
      default: return '#a0a0a0';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'achieved': return <CheckCircle size={16} />;
      case 'on-track': return <TrendingUp size={16} />;
      case 'behind': return <AlertTriangle size={16} />;
      default: return <BarChart3 size={16} />;
    }
  };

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
            ESG PERFORMANCE TRACKING
          </h1>
          <p style={{ 
            textAlign: 'center', 
            color: '#b0b0b0', 
            fontSize: '1.1rem',
            marginBottom: '2rem'
          }}>
            Monitor Environmental, Social, and Governance compliance metrics
          </p>
        </motion.div>

        {/* ESG Score Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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
            <Leaf size={28} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {esgData.overview.environmental}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Environmental
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Users size={28} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {esgData.overview.social}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Social
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Shield size={28} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {esgData.overview.governance}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Governance
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <Award size={28} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {esgData.overview.ranking}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              ESG Rating
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
            border: '1px solid rgba(100, 100, 110, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <BarChart3 size={28} style={{ color: '#666666', margin: '0 auto 0.5rem' }} />
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: '#ffffff',
              fontFamily: 'Orbitron, monospace'
            }}>
              {esgData.overview.overall}
            </div>
            <div style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>
              Overall Score
            </div>
            <div style={{ 
              fontSize: '0.75rem', 
              color: '#a0a0a0',
              marginTop: '0.25rem'
            }}>
              Industry: {esgData.overview.industryAverage}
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
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'goals', label: 'Goals & Targets', icon: Target },
            { id: 'metrics', label: 'Detailed Metrics', icon: Leaf }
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
                fontFamily: 'Orbitron, monospace',
                fontWeight: '600'
              }}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}
          >
            {/* ESG Radar Chart */}
            <div style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#ffffff' }}>ESG Performance Radar</h3>
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255, 255, 255, 0.2)" />
                  <PolarAngleAxis dataKey="category" tick={{ fill: '#a0a0a0', fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#a0a0a0', fontSize: 10 }} />
                  <Radar dataKey="score" stroke="#2d7c2d" fill="rgba(45, 124, 45, 0.2)" strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Trend Chart */}
            <div style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#ffffff' }}>6-Month Trends</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={esgData.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                  <XAxis dataKey="month" stroke="#a0a0a0" fontSize={12} />
                  <YAxis stroke="#a0a0a0" fontSize={12} domain={[60, 100]} />
                  <Line type="monotone" dataKey="environmental" stroke="#2d7c2d" strokeWidth={2} />
                  <Line type="monotone" dataKey="social" stroke="#00aaff" strokeWidth={2} />
                  <Line type="monotone" dataKey="governance" stroke="#ffaa00" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Goals Tab */}
        {activeTab === 'goals' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem'
            }}
          >
            {esgData.goals.map((goal, index) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                style={{
                  background: 'linear-gradient(145deg, rgba(0, 30, 15, 0.4), rgba(0, 40, 20, 0.2))',
                  border: '1px solid rgba(0, 255, 136, 0.2)',
                  borderRadius: '16px',
                  padding: '1.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    background: goal.category === 'Environmental' ? 'rgba(45, 124, 45, 0.1)' :
                               goal.category === 'Social' ? 'rgba(0, 170, 255, 0.1)' :
                               'rgba(255, 170, 0, 0.1)',
                    color: goal.category === 'Environmental' ? '#2d7c2d' :
                           goal.category === 'Social' ? '#00aaff' :
                           '#ffaa00'
                  }}>
                    {goal.category}
                  </span>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    color: getStatusColor(goal.status)
                  }}>
                    {getStatusIcon(goal.status)}
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase' }}>
                      {goal.status}
                    </span>
                  </div>
                </div>

                <h4 style={{ margin: '0 0 0.5rem 0', color: '#ffffff' }}>
                  {goal.title}
                </h4>
                <p style={{ margin: '0 0 1rem 0', color: '#a0a0a0', fontSize: '0.9rem' }}>
                  Target: {goal.target}
                </p>

                <div style={{ marginBottom: '0.5rem' }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{ color: '#b0b0b0', fontSize: '0.9rem' }}>Progress</span>
                    <span style={{ 
                      color: '#2d7c2d', 
                      fontWeight: '700',
                      fontFamily: 'Orbitron, monospace'
                    }}>
                      {goal.progress}%
                    </span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${goal.progress}%`,
                      height: '100%',
                      background: `linear-gradient(90deg, ${getStatusColor(goal.status)}, ${getStatusColor(goal.status)}aa)`,
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Metrics Tab */}
        {activeTab === 'metrics' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem' }}
          >
            {/* Environmental Metrics */}
            <div style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}>
              <h3 style={{ 
                margin: '0 0 1.5rem 0', 
                color: '#2d7c2d',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Leaf size={20} />
                Environmental
              </h3>
              {esgData.metrics.environmental.map((metric, index) => (
                <div key={index} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: '600' }}>
                      {metric.metric}
                    </span>
                    <span style={{ 
                      color: metric.change >= 0 ? '#2d7c2d' : '#ff6b6b',
                      fontSize: '0.8rem',
                      fontFamily: 'Orbitron, monospace'
                    }}>
                      {metric.change >= 0 ? '+' : ''}{metric.change}%
                    </span>
                  </div>
                  <div style={{ 
                    fontSize: '1.3rem', 
                    fontWeight: '700', 
                    color: '#2d7c2d',
                    fontFamily: 'Orbitron, monospace'
                  }}>
                    {formatNumber(metric.value)} {metric.unit}
                  </div>
                </div>
              ))}
            </div>

            {/* Social Metrics */}
            <div style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}>
              <h3 style={{ 
                margin: '0 0 1.5rem 0', 
                color: '#00aaff',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Users size={20} />
                Social
              </h3>
              {esgData.metrics.social.map((metric, index) => (
                <div key={index} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: '600' }}>
                      {metric.metric}
                    </span>
                    <span style={{ 
                      color: metric.change >= 0 ? '#2d7c2d' : '#ff6b6b',
                      fontSize: '0.8rem',
                      fontFamily: 'Orbitron, monospace'
                    }}>
                      {metric.change >= 0 ? '+' : ''}{metric.change}%
                    </span>
                  </div>
                  <div style={{ 
                    fontSize: '1.3rem', 
                    fontWeight: '700', 
                    color: '#00aaff',
                    fontFamily: 'Orbitron, monospace'
                  }}>
                    {formatNumber(metric.value)} {metric.unit}
                  </div>
                </div>
              ))}
            </div>

            {/* Governance Metrics */}
            <div style={{
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem'
            }}>
              <h3 style={{ 
                margin: '0 0 1.5rem 0', 
                color: '#ffaa00',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Shield size={20} />
                Governance
              </h3>
              {esgData.metrics.governance.map((metric, index) => (
                <div key={index} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: '600' }}>
                      {metric.metric}
                    </span>
                    <span style={{ 
                      color: metric.change >= 0 ? '#2d7c2d' : '#ff6b6b',
                      fontSize: '0.8rem',
                      fontFamily: 'Orbitron, monospace'
                    }}>
                      {metric.change >= 0 ? '+' : ''}{metric.change}%
                    </span>
                  </div>
                  <div style={{ 
                    fontSize: '1.3rem', 
                    fontWeight: '700', 
                    color: '#ffaa00',
                    fontFamily: 'Orbitron, monospace'
                  }}>
                    {formatNumber(metric.value)} {metric.unit}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ESGTracking;
