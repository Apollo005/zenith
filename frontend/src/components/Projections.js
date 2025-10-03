import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { 
  Zap, 
  Factory, 
  Home, 
  Building2,
  Wind,
  Sun,
  Fuel
} from 'lucide-react';
import { formatNumber } from '../utils/formatNumbers';

const Projections = ({ data }) => {
  const [remoteData, setRemoteData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/static-data/power_supply.json');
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

  const powerSupplyData = effective.powerSupply || [
    { name: 'Natural Gas', value: 45, color: '#ff6b6b' },
    { name: 'Coal', value: 20, color: '#8b4513' },
    { name: 'Nuclear', value: 15, color: '#4169e1' },
    { name: 'Solar', value: 12, color: '#ffd700' },
    { name: 'Wind', value: 8, color: '#87ceeb' }
  ];

  const powerProductionData = effective.powerProduction || [
    { name: 'Residential', value: 35, color: '#2d7c2d' },
    { name: 'Commercial', value: 40, color: '#1e5a1e' },
    { name: 'Industrial', value: 25, color: '#3fa83f' }
  ];

  const getIcon = (name) => {
    const iconMap = {
      'Natural Gas': Fuel,
      'Coal': Factory,
      'Nuclear': Zap,
      'Solar': Sun,
      'Wind': Wind,
      'Residential': Home,
      'Commercial': Building2,
      'Industrial': Factory
    };
    return iconMap[name] || Zap;
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(15, 15, 20, 0.95)',
          border: '1px solid rgba(70, 70, 80, 0.6)',
          borderRadius: '8px',
          padding: '0.75rem',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)'
        }}>
          <p style={{ color: '#ffffff', margin: '0 0 0.25rem 0', fontWeight: '600' }}>
            {payload[0].name}
          </p>
          <p className="crypto-number" style={{ color: '#2d7c2d', margin: 0 }}>
            {formatNumber(payload[0].value, 2)}%
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => (
    <div style={{ 
      display: 'flex', 
      flexWrap: 'wrap', 
      justifyContent: 'center', 
      gap: '1rem',
      marginTop: '1rem'
    }}>
      {payload.map((entry, index) => {
        const IconComponent = getIcon(entry.value);
        return (
          <div key={index} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0.75rem',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '6px',
            border: `1px solid ${entry.color}40`
          }}>
            <IconComponent size={16} style={{ color: entry.color }} />
            <span style={{ color: '#ffffff', fontSize: '0.8rem', fontWeight: '500' }}>
              {entry.value}
            </span>
            <span className="crypto-number" style={{ 
              color: entry.color, 
              fontSize: '0.8rem', 
              fontWeight: '700',
              fontFamily: 'Orbitron, monospace'
            }}>
              {formatNumber(entry.payload.value, 2)}%
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      padding: '1rem'
    }}>
      {/* Power Supply Chart */}
      <motion.div
        style={{
          background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '12px',
          padding: '1.5rem',
          flex: 1,
          minHeight: '300px'
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: '1.5rem',
          gap: '0.75rem'
        }}>
          <Zap size={24} style={{ color: '#2d7c2d' }} />
          <h3 style={{ 
            margin: 0, 
            color: '#ffffff', 
            fontSize: '1.2rem',
            fontWeight: '600'
          }}>
            Power Supply Mix
          </h3>
        </div>
        
        <div style={{ height: '250px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={powerSupplyData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {powerSupplyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Power Production Chart */}
      <motion.div
        style={{
          background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '12px',
          padding: '1.5rem',
          flex: 1,
          minHeight: '300px'
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: '1.5rem',
          gap: '0.75rem'
        }}>
          <Factory size={24} style={{ color: '#2d7c2d' }} />
          <h3 style={{ 
            margin: 0, 
            color: '#ffffff', 
            fontSize: '1.2rem',
            fontWeight: '600'
          }}>
            Power Production (to customers)
          </h3>
        </div>
        
        <div style={{ height: '250px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={powerProductionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {powerProductionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default Projections;
