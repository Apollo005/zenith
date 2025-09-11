import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  RefreshCw, 
  ArrowLeftRight, 
  TrendingUp,
  TrendingDown,
  Droplets,
  Leaf,
  Zap,
  Wind,
  Sun,
  TreePine,
  Calculator,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { formatCurrency, formatNumber, formatCryptoNumber } from '../utils/formatNumbers';

const CrossAssetTrading = ({ user }) => {
  const [fromAsset, setFromAsset] = useState('carbon');
  const [toAsset, setToAsset] = useState('water');
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [marketData, setMarketData] = useState(null);
  const [conversionRate, setConversionRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [tradingFee, setTradingFee] = useState(0.25); // 0.25% fee
  const [slippage, setSlippage] = useState(0.5); // 0.5% slippage tolerance

  // Asset types with real-time pricing
  const assetTypes = {
    carbon: {
      name: 'Carbon Credits',
      symbol: 'CCO₂',
      icon: Leaf,
      color: '#2d7c2d',
      unit: 'tons CO₂',
      basePrice: 28.50,
      volatility: 0.15,
      liquidity: 'High',
      marketCap: 450000000
    },
    water: {
      name: 'Water Credits',
      symbol: 'WH₂O',
      icon: Droplets,
      color: '#0066cc',
      unit: 'liters',
      basePrice: 0.085,
      volatility: 0.08,
      liquidity: 'Medium',
      marketCap: 180000000
    },
    renewable: {
      name: 'Renewable Energy',
      symbol: 'REN',
      icon: Zap,
      color: '#ffaa00',
      unit: 'kWh',
      basePrice: 0.12,
      volatility: 0.12,
      liquidity: 'High',
      marketCap: 320000000
    },
    biodiversity: {
      name: 'Biodiversity Credits',
      symbol: 'BIO',
      icon: TreePine,
      color: '#1e5a1e',
      unit: 'hectares',
      basePrice: 125.00,
      volatility: 0.20,
      liquidity: 'Low',
      marketCap: 95000000
    }
  };

  // Generate dynamic market data
  const generateMarketData = () => {
    const data = {};
    Object.keys(assetTypes).forEach(assetKey => {
      const asset = assetTypes[assetKey];
      const priceChange = (Math.random() - 0.5) * asset.volatility * 2;
      const currentPrice = asset.basePrice * (1 + priceChange);
      const volume24h = (Math.random() * 0.3 + 0.1) * asset.marketCap;
      const change24h = (Math.random() - 0.5) * asset.volatility * 100;
      
      data[assetKey] = {
        ...asset,
        currentPrice: currentPrice,
        priceChange: priceChange,
        change24h: change24h,
        volume24h: volume24h,
        spread: currentPrice * 0.002, // 0.2% spread
        depth: Math.random() * 100000 + 50000 // Order book depth
      };
    });
    return data;
  };

  // Calculate conversion rate between assets
  const calculateConversionRate = (from, to, amount) => {
    if (!marketData || !amount || amount <= 0) return null;
    
    const fromAssetData = marketData[from];
    const toAssetData = marketData[to];
    
    if (!fromAssetData || !toAssetData) return null;

    // Base conversion rate
    const baseRate = fromAssetData.currentPrice / toAssetData.currentPrice;
    
    // Apply liquidity impact (larger trades get worse rates)
    const liquidityImpact = Math.min(amount / fromAssetData.depth * 0.1, 0.05);
    
    // Apply spread
    const spreadImpact = (fromAssetData.spread + toAssetData.spread) / toAssetData.currentPrice;
    
    const adjustedRate = baseRate * (1 - liquidityImpact - spreadImpact);
    const outputAmount = amount * adjustedRate;
    const priceImpact = ((baseRate - adjustedRate) / baseRate) * 100;
    
    return {
      rate: adjustedRate,
      outputAmount: outputAmount,
      priceImpact: priceImpact,
      liquidityImpact: liquidityImpact * 100,
      spreadCost: spreadImpact * outputAmount,
      fee: outputAmount * (tradingFee / 100),
      minReceived: outputAmount * (1 - slippage / 100)
    };
  };

  useEffect(() => {
    const loadMarketData = () => {
      setMarketData(generateMarketData());
      setLastUpdate(new Date());
    };

    loadMarketData();
    const interval = setInterval(loadMarketData, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (fromAmount && fromAsset !== toAsset) {
      const rate = calculateConversionRate(fromAsset, toAsset, parseFloat(fromAmount));
      setConversionRate(rate);
      if (rate) {
        setToAmount(rate.outputAmount.toFixed(6));
      }
    } else {
      setConversionRate(null);
      setToAmount('');
    }
  }, [fromAmount, fromAsset, toAsset, marketData]);

  const handleSwapAssets = () => {
    const tempAsset = fromAsset;
    const tempAmount = fromAmount;
    setFromAsset(toAsset);
    setToAsset(tempAsset);
    setFromAmount(toAmount);
    setToAmount(tempAmount);
  };

  const handleTrade = () => {
    if (!conversionRate || !fromAmount) return;
    
    setLoading(true);
    
    // Simulate trade execution
    setTimeout(() => {
      alert(`Trade Executed!\n\nConverted: ${fromAmount} ${assetTypes[fromAsset].symbol}\nReceived: ${toAmount} ${assetTypes[toAsset].symbol}\nFee: ${formatCurrency(conversionRate.fee)}\nSlippage: ${slippage}%`);
      setLoading(false);
      setFromAmount('');
      setToAmount('');
      setConversionRate(null);
    }, 2000);
  };

  const getAssetIcon = (assetKey) => {
    const IconComponent = assetTypes[assetKey].icon;
    return <IconComponent size={20} style={{ color: assetTypes[assetKey].color }} />;
  };

  if (!marketData) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ffffff'
      }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
          <p>Loading market data...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      height: '100vh', 
      background: '#000000',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ 
          padding: '1.5rem 2rem 1rem 2rem',
          textAlign: 'center',
          flexShrink: 0
        }}
      >
        <h1 style={{
          fontSize: '2rem',
          fontWeight: '900',
          color: '#ffffff',
          fontFamily: 'Orbitron, monospace',
          marginBottom: '0.5rem',
          textShadow: '0 0 20px rgba(45, 124, 45, 0.5)'
        }}>
        </h1>
        <p style={{ 
          color: '#b0b0b0', 
          fontSize: '1rem',
          marginBottom: '1rem'
        }}>
        </p>
        
      </motion.div>

      {/* Live Asset Tracker - Horizontal Line */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '12px',
          padding: '1rem',
          margin: '0 2rem 1rem 2rem',
          flexShrink: 0
        }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          marginBottom: '1rem',
          justifyContent: 'space-between'
        }}>
          <h2 style={{ 
            color: '#ffffff', 
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1.1rem'
          }}>
            <TrendingUp size={20} style={{ color: '#2d7c2d' }} />
            Live Asset Prices
          </h2>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#2d7c2d',
            fontSize: '0.8rem'
          }}>
            <div style={{ width: '8px', height: '8px', background: '#2d7c2d', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
            LIVE • Updated {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
        
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1rem',
          paddingBottom: '0.5rem'
        }}>
          {Object.entries(marketData).map(([key, asset]) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + Object.keys(marketData).indexOf(key) * 0.1 }}
              style={{
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(100, 100, 110, 0.2)',
                borderRadius: '8px',
                padding: '1rem',
                position: 'relative',
                minHeight: '120px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              {/* Asset Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {getAssetIcon(key)}
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    marginBottom: '0.25rem'
                  }}>
                    {asset.symbol}
                  </div>
                  <div style={{ 
                    color: '#b0b0b0',
                    fontSize: '0.7rem'
                  }}>
                    {asset.name}
                  </div>
                </div>
                <div style={{
                  padding: '0.2rem 0.4rem',
                  background: `rgba(${asset.color.replace('#', '')}, 0.1)`,
                  border: `1px solid ${asset.color}40`,
                  borderRadius: '8px',
                  fontSize: '0.6rem',
                  color: asset.color,
                  fontWeight: '600'
                }}>
                  {asset.liquidity}
                </div>
              </div>

              {/* Price and Change */}
              <div style={{ marginBottom: '0.75rem' }}>
                <div className="crypto-number" style={{ 
                  fontSize: '1.1rem', 
                  fontWeight: '700',
                  color: '#ffffff',
                  marginBottom: '0.25rem'
                }}>
                  {formatCurrency(asset.currentPrice, 4)}
                </div>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.25rem',
                  fontSize: '0.8rem'
                }}>
                  {asset.change24h >= 0 ? (
                    <TrendingUp size={12} style={{ color: '#2d7c2d' }} />
                  ) : (
                    <TrendingDown size={12} style={{ color: '#ff6b6b' }} />
                  )}
                  <span className="crypto-number" style={{ 
                    color: asset.change24h >= 0 ? '#2d7c2d' : '#ff6b6b',
                    fontWeight: '600'
                  }}>
                    {asset.change24h >= 0 ? '+' : ''}{asset.change24h.toFixed(2)}%
                  </span>
                </div>
              </div>

              {/* Market Stats */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                fontSize: '0.65rem', 
                color: '#a0a0a0',
                paddingTop: '0.5rem',
                borderTop: '1px solid rgba(100, 100, 110, 0.2)'
              }}>
                <span>Vol: {formatNumber(asset.volume24h / 1000000, 1)}M</span>
                <span>Spread: {((asset.spread / asset.currentPrice) * 100).toFixed(2)}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Asset Converter - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{
          background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
          border: '1px solid rgba(100, 100, 110, 0.3)',
          borderRadius: '16px',
          padding: '1.5rem',
          margin: '0 2rem 2rem 2rem',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <h2 style={{ 
          color: '#ffffff', 
          marginBottom: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '1.1rem'
        }}>
          <ArrowLeftRight size={18} style={{ color: '#2d7c2d' }} />
          Asset Converter
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '1rem', flex: 1, marginTop: '0.5rem' }}>
          {/* From Asset */}
          <div>
            <label style={{ 
              display: 'block', 
              color: '#b0b0b0', 
              fontSize: '0.8rem', 
              marginBottom: '0.4rem' 
            }}>
              From
            </label>
            <div style={{
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '8px',
              padding: '0.75rem'
            }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <select
                  value={fromAsset}
                  onChange={(e) => setFromAsset(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    background: 'rgba(0, 0, 0, 0.6)',
                    border: '1px solid rgba(100, 100, 110, 0.4)',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem'
                  }}
                >
                  {Object.entries(assetTypes).map(([key, asset]) => (
                    <option key={key} value={key}>{asset.symbol} - {asset.name}</option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                placeholder="0.0"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  fontFamily: 'JetBrains Mono, monospace',
                  outline: 'none'
                }}
              />
              <div style={{ 
                fontSize: '0.7rem', 
                color: '#a0a0a0',
                marginTop: '0.5rem'
              }}>
                ≈ {fromAmount ? formatCurrency(parseFloat(fromAmount || 0) * marketData[fromAsset].currentPrice) : '$0.00'}
              </div>
            </div>
          </div>

          {/* Swap Button */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: '1.5rem' }}>
            <button
              onClick={handleSwapAssets}
              style={{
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
                gap: '0.25rem'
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
              <ArrowLeftRight size={12} />
              SWAP
            </button>
          </div>

          {/* To Asset */}
          <div>
            <label style={{ 
              display: 'block', 
              color: '#b0b0b0', 
              fontSize: '0.8rem', 
              marginBottom: '0.4rem' 
            }}>
              To
            </label>
            <div style={{
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '8px',
              padding: '0.75rem'
            }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <select
                  value={toAsset}
                  onChange={(e) => setToAsset(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    background: 'rgba(0, 0, 0, 0.6)',
                    border: '1px solid rgba(100, 100, 110, 0.4)',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem'
                  }}
                >
                  {Object.entries(assetTypes).map(([key, asset]) => (
                    <option key={key} value={key}>{asset.symbol} - {asset.name}</option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                placeholder="0.0"
                value={toAmount}
                readOnly
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'transparent',
                  border: 'none',
                  color: conversionRate ? '#2d7c2d' : '#666666',
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  fontFamily: 'JetBrains Mono, monospace',
                  outline: 'none'
                }}
              />
              <div style={{ 
                fontSize: '0.7rem', 
                color: '#a0a0a0',
                marginTop: '0.5rem'
              }}>
                ≈ {toAmount ? formatCurrency(parseFloat(toAmount || 0) * marketData[toAsset].currentPrice) : '$0.00'}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Conversion Details, Slippage, and Trade Button */}
        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Conversion Details */}
          {conversionRate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                background: 'rgba(45, 124, 45, 0.05)',
                border: '1px solid rgba(45, 124, 45, 0.2)',
                borderRadius: '8px',
                padding: '0.6rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Calculator size={14} style={{ color: '#2d7c2d' }} />
                <span style={{ color: '#2d7c2d', fontWeight: '600', fontSize: '0.8rem' }}>
                  Conversion Details
                </span>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.7rem', color: '#b0b0b0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Rate:</span>
                  <span className="crypto-number">{conversionRate.rate.toFixed(4)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Impact:</span>
                  <span className="crypto-number" style={{ color: conversionRate.priceImpact > 1 ? '#ff6b6b' : '#2d7c2d' }}>
                    {conversionRate.priceImpact.toFixed(2)}%
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Fee ({tradingFee}%):</span>
                  <span className="crypto-number">{formatCurrency(conversionRate.fee)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Min Received:</span>
                  <span className="crypto-number">{conversionRate.minReceived.toFixed(4)}</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Slippage Settings and Trade Button Row */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
            {/* Slippage Settings */}
            <div style={{ flex: 1 }}>
              <label style={{ 
                display: 'block', 
                color: '#b0b0b0', 
                fontSize: '0.7rem', 
                marginBottom: '0.4rem' 
              }}>
                Slippage Tolerance
              </label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {[0.1, 0.5, 1.0].map(value => (
                  <button
                    key={value}
                    onClick={() => setSlippage(value)}
                    style={{
                      padding: '0.4rem 0.6rem',
                      background: slippage === value ? 'rgba(45, 124, 45, 0.2)' : 'rgba(100, 100, 110, 0.1)',
                      border: `1px solid ${slippage === value ? 'rgba(45, 124, 45, 0.5)' : 'rgba(100, 100, 110, 0.3)'}`,
                      borderRadius: '4px',
                      color: slippage === value ? '#2d7c2d' : '#a0a0a0',
                      cursor: 'pointer',
                      fontSize: '0.7rem',
                      fontFamily: 'monospace'
                    }}
                  >
                    {value}%
                  </button>
                ))}
                <input
                  type="number"
                  value={slippage}
                  onChange={(e) => setSlippage(parseFloat(e.target.value) || 0)}
                  style={{
                    flex: 1,
                    padding: '0.4rem',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(100, 100, 110, 0.3)',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontSize: '0.7rem',
                    fontFamily: 'monospace',
                    textAlign: 'center'
                  }}
                  placeholder="Custom %"
                />
              </div>
            </div>

            {/* Trade Button */}
            <button
              onClick={handleTrade}
              disabled={!conversionRate || !fromAmount || loading || fromAsset === toAsset}
              style={{
                padding: '0.5rem 0.75rem',
                background: (!conversionRate || !fromAmount || loading || fromAsset === toAsset) 
                  ? 'rgba(100, 100, 110, 0.2)'
                  : 'rgba(45, 124, 45, 0.2)',
                border: (!conversionRate || !fromAmount || loading || fromAsset === toAsset)
                  ? '1px solid rgba(100, 100, 110, 0.4)'
                  : '1px solid rgba(45, 124, 45, 0.5)',
                borderRadius: '4px',
                color: (!conversionRate || !fromAmount || loading || fromAsset === toAsset) 
                  ? '#666666'
                  : '#2d7c2d',
                fontWeight: '700',
                fontSize: '0.75rem',
                fontFamily: 'monospace',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                cursor: (!conversionRate || !fromAmount || loading || fromAsset === toAsset) 
                  ? 'not-allowed'
                  : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                if (!(!conversionRate || !fromAmount || loading || fromAsset === toAsset)) {
                  e.target.style.background = 'rgba(45, 124, 45, 0.3)';
                  e.target.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (!(!conversionRate || !fromAmount || loading || fromAsset === toAsset)) {
                  e.target.style.background = 'rgba(45, 124, 45, 0.2)';
                  e.target.style.color = '#2d7c2d';
                }
              }}
            >
              {loading ? (
                <>
                  <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Executing...
                </>
              ) : (
                <>
                  Convert
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default CrossAssetTrading;