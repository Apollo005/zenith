import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, User, Lock, Leaf, Shield, ArrowRight } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    address: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Demo credentials
  const demoCredentials = [
    {
      address: '0x3C44CdDdB6a900fa2b585dd299e03d12fa4293bc',
      company: 'GreenTech Solutions',
      password: 'demo123'
    },
    {
      address: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
      company: 'EcoVert Corp',
      password: 'demo456'
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For demo purposes, accept any of the demo credentials
      const validCredential = demoCredentials.find(
        cred => cred.address.toLowerCase() === formData.address.toLowerCase() && 
                cred.password === formData.password
      );

      if (validCredential) {
        onLogin({
          address: validCredential.address,
          company: validCredential.company,
          token: 'demo_session_token_' + Date.now()
        });
      } else {
        setError('Invalid credentials. Please use demo credentials provided below.');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (credential) => {
    setFormData({
      address: credential.address,
      password: credential.password
    });
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#000000',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      {/* Background Effects */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(ellipse at center, rgba(0, 255, 136, 0.1) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{
          width: '100%',
          maxWidth: '420px',
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Login Card */}
        <div style={{
          background: 'linear-gradient(145deg, rgba(0, 30, 15, 0.4), rgba(0, 40, 20, 0.2))',
          backdropFilter: 'blur(15px)',
          border: '1px solid rgba(0, 255, 136, 0.2)',
          borderRadius: '20px',
          padding: '3rem 2.5rem',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Top border effect */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, transparent, #00ff88, transparent)',
            opacity: 0.8
          }} />

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1rem'
            }}>
              <Leaf size={32} style={{ color: '#00ff88' }} />
              <h1 style={{
                fontSize: '2rem',
                fontWeight: '900',
                color: '#00ff88',
                fontFamily: 'Orbitron, monospace',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                textShadow: '0 0 15px rgba(0, 255, 136, 0.5)',
                margin: 0
              }}>
                ZENITH
              </h1>
            </div>
            <p style={{
              color: '#66ffaa',
              fontSize: '1rem',
              margin: 0,
              fontWeight: '500'
            }}>
              Carbon Credit Marketplace
            </p>
            <div style={{
              width: '60px',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, #00ff88, transparent)',
              margin: '1rem auto'
            }} />
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: 'rgba(255, 107, 107, 0.1)',
                border: '1px solid rgba(255, 107, 107, 0.3)',
                borderRadius: '8px',
                padding: '0.75rem',
                marginBottom: '1.5rem',
                color: '#ff6b6b',
                fontSize: '0.9rem',
                textAlign: 'center'
              }}
            >
              {error}
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            {/* Wallet Address Field */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                color: '#66ffaa',
                fontSize: '0.9rem',
                fontWeight: '600',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Wallet Address
              </label>
              <div style={{ position: 'relative' }}>
                <User 
                  size={20} 
                  style={{
                    position: 'absolute',
                    left: '1rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#00ff88',
                    opacity: 0.7
                  }}
                />
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="0x..."
                  required
                  style={{
                    width: '100%',
                    padding: '1rem 1rem 1rem 3rem',
                    background: 'rgba(0, 20, 10, 0.3)',
                    border: '1px solid rgba(0, 255, 136, 0.2)',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '0.95rem',
                    fontFamily: 'Orbitron, monospace',
                    outline: 'none',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(0, 255, 136, 0.5)';
                    e.target.style.boxShadow = '0 0 20px rgba(0, 255, 136, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(0, 255, 136, 0.2)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            {/* Password Field */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{
                display: 'block',
                color: '#66ffaa',
                fontSize: '0.9rem',
                fontWeight: '600',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock 
                  size={20} 
                  style={{
                    position: 'absolute',
                    left: '1rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#00ff88',
                    opacity: 0.7
                  }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  style={{
                    width: '100%',
                    padding: '1rem 3rem 1rem 3rem',
                    background: 'rgba(0, 20, 10, 0.3)',
                    border: '1px solid rgba(0, 255, 136, 0.2)',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(0, 255, 136, 0.5)';
                    e.target.style.boxShadow = '0 0 20px rgba(0, 255, 136, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(0, 255, 136, 0.2)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '1rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#00ff88',
                    opacity: 0.7,
                    cursor: 'pointer',
                    padding: '0.25rem',
                    borderRadius: '4px',
                    transition: 'opacity 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.opacity = '1'}
                  onMouseLeave={(e) => e.target.style.opacity = '0.7'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                width: '100%',
                padding: '1rem',
                background: isLoading 
                  ? 'rgba(0, 255, 136, 0.3)' 
                  : 'linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)',
                border: 'none',
                borderRadius: '12px',
                color: '#000000',
                fontSize: '1rem',
                fontWeight: '700',
                fontFamily: 'Orbitron, monospace',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: isLoading ? 'none' : '0 8px 25px rgba(0, 255, 136, 0.3)'
              }}
            >
              {isLoading ? (
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid rgba(0, 0, 0, 0.3)',
                  borderLeft: '2px solid #000000',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
              ) : (
                <>
                  <Shield size={20} />
                  Access Marketplace
                  <ArrowRight size={20} />
                </>
              )}
            </motion.button>
          </form>

          {/* Demo Credentials */}
          <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid rgba(0, 255, 136, 0.1)' }}>
            <h3 style={{
              color: '#66ffaa',
              fontSize: '0.9rem',
              fontWeight: '600',
              textAlign: 'center',
              marginBottom: '1rem',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Demo Credentials
            </h3>
            {demoCredentials.map((cred, index) => (
              <div
                key={index}
                onClick={() => handleDemoLogin(cred)}
                style={{
                  background: 'rgba(0, 255, 136, 0.05)',
                  border: '1px solid rgba(0, 255, 136, 0.1)',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  marginBottom: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(0, 255, 136, 0.1)';
                  e.target.style.borderColor = 'rgba(0, 255, 136, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(0, 255, 136, 0.05)';
                  e.target.style.borderColor = 'rgba(0, 255, 136, 0.1)';
                }}
              >
                <div style={{ fontSize: '0.85rem', color: '#66ffaa', marginBottom: '0.25rem' }}>
                  {cred.company}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#ffffff', fontFamily: 'Orbitron, monospace' }}>
                  {cred.address}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#999999', marginTop: '0.25rem' }}>
                  Password: {cred.password}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Add spinning animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default Login;

