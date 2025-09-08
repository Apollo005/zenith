import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Eye,
  Star,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Zap,
  Award,
  Leaf,
  Gavel,
  Timer,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { formatCurrency, formatNumber, formatChartValue } from '../utils/formatNumbers';

const TradingMarketplace = ({ user }) => {
  const [listings, setListings] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [activeTab, setActiveTab] = useState('listings'); // 'listings' or 'auctions'
  const [filters, setFilters] = useState({
    projectType: 'all',
    priceRange: 'all',
    verification: 'all',
    vintage: 'all',
    sortBy: 'price_asc'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  // Sample carbon credit listings for direct trading
  const sampleListings = [
    {
      id: 1,
      creditId: 'CC-2024-001',
      projectName: "Amazon Rainforest Conservation",
      projectType: "Forest",
      location: "Brazil",
      vintageYear: 2023,
      verification: "VCS",
      amount: 2500,
      pricePerCredit: 28.50,
      totalValue: 71250,
      sellerName: "EcoGuard International",
      sellerRating: 4.8,
      image: "🌳",
      features: ["Biodiversity Protection", "Indigenous Communities", "REDD+ Certified"],
      listingType: "fixed", // 'fixed', 'negotiable'
      expiryDate: "2024-12-31",
      transactionFee: 2.5, // 2.5% fee
      availableAmount: 2500,
      minPurchase: 10
    },
    {
      id: 2,
      creditId: 'CC-2024-002',
      projectName: "Solar Farm Rajasthan",
      projectType: "Solar",
      location: "India",
      vintageYear: 2023,
      verification: "Gold Standard",
      amount: 1800,
      pricePerCredit: 32.20,
      totalValue: 57960,
      sellerName: "SolarTech Solutions",
      sellerRating: 4.9,
      image: "☀️",
      features: ["Grid Connected", "Rural Employment", "Clean Energy"],
      listingType: "negotiable",
      expiryDate: "2024-11-30",
      transactionFee: 2.5,
      availableAmount: 1800,
      minPurchase: 5
    },
    {
      id: 3,
      creditId: 'CC-2024-003',
      projectName: "Wind Power Texas",
      projectType: "Wind",
      location: "Texas, USA",
      vintageYear: 2023,
      verification: "VCS",
      amount: 3200,
      pricePerCredit: 25.75,
      totalValue: 82400,
      sellerName: "WindForce Energy",
      sellerRating: 4.7,
      image: "💨",
      features: ["High Efficiency", "Grid Scale", "Job Creation"],
      listingType: "fixed",
      expiryDate: "2025-01-15",
      transactionFee: 2.5,
      availableAmount: 3200,
      minPurchase: 25
    }
  ];

  // Sample auction data
  const sampleAuctions = [
    {
      id: 1,
      creditId: 'CC-AUC-001',
      projectName: "Reforestation Kenya",
      projectType: "Reforestation",
      location: "Kenya",
      vintageYear: 2022,
      verification: "CDM",
      totalAmount: 900,
      startingPrice: 24.10,
      currentBid: 28.50,
      bidIncrement: 0.50,
      sellerName: "AfriCarbon Ltd",
      sellerRating: 4.6,
      image: "🌱",
      features: ["Community Driven", "Soil Restoration", "Wildlife Habitat"],
      auctionEnd: "2024-09-15T18:00:00Z",
      timeRemaining: "2d 4h 32m",
      bidCount: 12,
      highestBidder: "GreenInvest Corp",
      minBid: 28.50
    },
    {
      id: 2,
      creditId: 'CC-AUC-002',
      projectName: "Biogas Indonesia",
      projectType: "Biomass",
      location: "Indonesia",
      vintageYear: 2023,
      verification: "Gold Standard",
      totalAmount: 1500,
      startingPrice: 29.80,
      currentBid: 35.20,
      bidIncrement: 1.00,
      sellerName: "BioEnergy Asia",
      sellerRating: 4.5,
      image: "🔥",
      features: ["Waste-to-Energy", "Methane Reduction", "Rural Development"],
      auctionEnd: "2024-09-12T14:30:00Z",
      timeRemaining: "1d 8h 15m",
      bidCount: 8,
      highestBidder: "CarbonTraders Inc",
      minBid: 35.20
    }
  ];

  useEffect(() => {
    setListings(sampleListings);
    setAuctions(sampleAuctions);
  }, []);

  const getProjectIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'solar': return <Zap size={18} style={{ color: '#666666' }} />;
      case 'wind': return <Zap size={18} style={{ color: '#666666' }} />;
      case 'forest': return <Award size={18} style={{ color: '#666666' }} />;
      case 'reforestation': return <Award size={18} style={{ color: '#666666' }} />;
      case 'biomass': return <TrendingUp size={18} style={{ color: '#666666' }} />;
      default: return <Leaf size={18} style={{ color: '#666666' }} />;
    }
  };

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.creditId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filters.projectType === 'all' || listing.projectType.toLowerCase() === filters.projectType;
    const matchesPrice = filters.priceRange === 'all' || 
      (filters.priceRange === 'low' && listing.pricePerCredit < 25) ||
      (filters.priceRange === 'mid' && listing.pricePerCredit >= 25 && listing.pricePerCredit < 30) ||
      (filters.priceRange === 'high' && listing.pricePerCredit >= 30);
    
    return matchesSearch && matchesType && matchesPrice;
  });

  const filteredAuctions = auctions.filter(auction => {
    const matchesSearch = auction.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.creditId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filters.projectType === 'all' || auction.projectType.toLowerCase() === filters.projectType;
    
    return matchesSearch && matchesType;
  });

  const handlePurchase = (listing, amount) => {
    const totalPrice = amount * listing.pricePerCredit;
    const fee = totalPrice * (listing.transactionFee / 100);
    const finalPrice = totalPrice + fee;
    
    alert(`Purchase Order:\n${amount} credits from ${listing.creditId}\nPrice: ${formatCurrency(listing.pricePerCredit)}/credit\nTotal: ${formatCurrency(totalPrice)}\nFee (${listing.transactionFee}%): ${formatCurrency(fee)}\nFinal Price: ${formatCurrency(finalPrice)}`);
  };

  const handleBid = (auction, bidAmount) => {
    if (bidAmount <= auction.minBid) {
      alert(`Bid must be higher than current highest bid of ${formatCurrency(auction.minBid)}`);
      return;
    }
    
    const fee = bidAmount * 0.025; // 2.5% fee
    alert(`Bid Placed:\n${auction.creditId}\nBid Amount: ${formatCurrency(bidAmount)}\nFee (2.5%): ${formatCurrency(fee)}\nTotal: ${formatCurrency(bidAmount + fee)}`);
  };

  return (
    <div style={{ 
      height: '100vh', 
      background: '#000000',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ 
            marginBottom: '1.5rem', 
            padding: '0 2rem', 
            paddingTop: '2rem',
            borderBottom: '2px solid rgba(100, 100, 110, 0.2)',
            paddingBottom: '1.5rem'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem'
          }}>
            <div>
              <h1 style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: '#ffffff',
                fontFamily: 'Orbitron, monospace',
                margin: '0 0 0.5rem 0',
                letterSpacing: '1px'
              }}>
                TRADING MARKETPLACE
              </h1>
              <p style={{ 
                color: '#a0a0a0', 
                fontSize: '0.9rem',
                margin: 0,
                fontFamily: 'monospace'
              }}>
                Direct Trading • Live Auctions • Real-time Execution
              </p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              background: 'rgba(20, 20, 25, 0.8)',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: '1px solid rgba(100, 100, 110, 0.3)'
            }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#a0a0a0', fontSize: '0.8rem' }}>LIVE</div>
                <div style={{ color: '#2d7c2d', fontSize: '0.9rem', fontWeight: '600' }}>●</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#a0a0a0', fontSize: '0.8rem' }}>ACTIVE</div>
                <div className="crypto-number" style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: '600' }}>
                  {activeTab === 'listings' ? filteredListings.length : filteredAuctions.length}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '1.5rem',
            justifyContent: 'center',
            padding: '0 2rem'
          }}
        >
          <button
            onClick={() => setActiveTab('listings')}
            style={{
              padding: '0.875rem 1.5rem',
              background: activeTab === 'listings' 
                ? 'rgba(0, 0, 0, 0.8)'
                : 'rgba(20, 20, 25, 0.6)',
              border: `1px solid ${activeTab === 'listings' ? 'rgba(100, 100, 110, 0.6)' : 'rgba(100, 100, 110, 0.3)'}`,
              borderRadius: '4px',
              color: activeTab === 'listings' ? '#ffffff' : '#a0a0a0',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s ease',
              fontFamily: 'monospace',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            <ShoppingCart size={16} />
            Direct Trading ({filteredListings.length})
          </button>
          
          <button
            onClick={() => setActiveTab('auctions')}
            style={{
              padding: '0.875rem 1.5rem',
              background: activeTab === 'auctions' 
                ? 'rgba(0, 0, 0, 0.8)'
                : 'rgba(20, 20, 25, 0.6)',
              border: `1px solid ${activeTab === 'auctions' ? 'rgba(100, 100, 110, 0.6)' : 'rgba(100, 100, 110, 0.3)'}`,
              borderRadius: '4px',
              color: activeTab === 'auctions' ? '#ffffff' : '#a0a0a0',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s ease',
              fontFamily: 'monospace',
              fontSize: '0.9rem',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            <Gavel size={16} />
            Auctions ({filteredAuctions.length})
          </button>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            display: 'flex',
            gap: '1rem',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            alignItems: 'center',
            padding: '0 2rem',
            background: 'rgba(15, 15, 20, 0.6)',
            padding: '1.5rem 2rem',
            borderRadius: '8px',
            border: '1px solid rgba(100, 100, 110, 0.2)'
          }}
        >
          {/* Search */}
          <div style={{ position: 'relative', flex: '1', minWidth: '300px' }}>
            <Search size={18} style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#666666'
            }} />
            <input
              type="text"
              placeholder="Search credits, projects, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.875rem 1rem 0.875rem 2.75rem',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(100, 100, 110, 0.4)',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '0.9rem',
                outline: 'none',
                fontFamily: 'monospace',
                transition: 'border-color 0.3s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = 'rgba(100, 100, 110, 0.8)'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(100, 100, 110, 0.4)'}
            />
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <select
              value={filters.projectType}
              onChange={(e) => setFilters({ ...filters, projectType: e.target.value })}
              style={{
                padding: '0.875rem 1rem',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(100, 100, 110, 0.4)',
                borderRadius: '6px',
                color: '#ffffff',
                minWidth: '140px',
                fontSize: '0.9rem',
                fontFamily: 'monospace',
                cursor: 'pointer'
              }}
            >
              <option value="all">ALL TYPES</option>
              <option value="solar">SOLAR</option>
              <option value="wind">WIND</option>
              <option value="forest">FOREST</option>
              <option value="reforestation">REFORESTATION</option>
              <option value="biomass">BIOMASS</option>
            </select>

            <select
              value={filters.priceRange}
              onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
              style={{
                padding: '0.875rem 1rem',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(100, 100, 110, 0.4)',
                borderRadius: '6px',
                color: '#ffffff',
                minWidth: '140px',
                fontSize: '0.9rem',
                fontFamily: 'monospace',
                cursor: 'pointer'
              }}
            >
              <option value="all">ALL PRICES</option>
              <option value="low">UNDER $25</option>
              <option value="mid">$25 - $30</option>
              <option value="high">$30+</option>
            </select>

            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              style={{
                padding: '0.875rem 1rem',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(100, 100, 110, 0.4)',
                borderRadius: '6px',
                color: '#ffffff',
                minWidth: '140px',
                fontSize: '0.9rem',
                fontFamily: 'monospace',
                cursor: 'pointer'
              }}
            >
              <option value="price_asc">PRICE: LOW-HIGH</option>
              <option value="price_desc">PRICE: HIGH-LOW</option>
              <option value="amount_desc">AMOUNT: HIGH-LOW</option>
              <option value="newest">NEWEST FIRST</option>
            </select>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#a0a0a0',
              fontSize: '0.8rem',
              fontFamily: 'monospace'
            }}>
              <Filter size={16} />
              FILTERS
            </div>
          </div>
        </motion.div>

        {/* Content based on active tab */}
        <div style={{
          flex: 1,
          overflow: 'hidden',
          padding: '0 2rem 2rem 2rem'
        }}>
          <div style={{
            height: '100%',
            overflowY: 'auto',
            paddingRight: '0.5rem'
          }}>
            {activeTab === 'listings' ? (
              filteredListings.map((listing, index) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  style={{
                    background: 'rgba(10, 10, 15, 0.9)',
                    border: '1px solid rgba(100, 100, 110, 0.2)',
                    borderRadius: '4px',
                    padding: '1rem 1.25rem',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.25rem',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                    fontFamily: 'monospace'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = 'rgba(100, 100, 110, 0.5)';
                    e.target.style.background = 'rgba(15, 15, 20, 0.95)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'rgba(100, 100, 110, 0.2)';
                    e.target.style.background = 'rgba(10, 10, 15, 0.9)';
                  }}
                >
                  {/* Credit Icon */}
                  <div style={{ fontSize: '2rem', minWidth: '3rem' }}>
                    {listing.image}
                  </div>

                  {/* Credit Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ 
                        margin: 0, 
                        color: '#ffffff',
                        fontWeight: '700',
                        fontSize: '1.1rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {listing.creditId}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {getProjectIcon(listing.projectType)}
                        <span style={{ color: '#b0b0b0', fontSize: '0.85rem' }}>
                          {listing.projectType}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Star size={14} style={{ color: '#666666', fill: '#666666' }} />
                        <span style={{ color: '#b0b0b0', fontSize: '0.85rem', fontWeight: '600' }}>
                          {listing.sellerRating}
                        </span>
                      </div>
                    </div>

                    <div style={{ marginBottom: '0.5rem' }}>
                      <h4 style={{ color: '#ffffff', margin: '0 0 0.25rem 0', fontSize: '0.95rem' }}>
                        {listing.projectName}
                      </h4>
                      <div style={{ 
                        display: 'flex', 
                        gap: '1.5rem', 
                        marginBottom: '0.5rem',
                        fontSize: '0.8rem',
                        color: '#a0a0a0',
                        flexWrap: 'wrap'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span>📍</span>
                          {listing.location}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span>📅</span>
                          {listing.vintageYear}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CheckCircle2 size={12} />
                          {listing.verification}
                        </div>
                        <div style={{ color: '#b0b0b0' }}>
                          {listing.sellerName}
                        </div>
                      </div>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      gap: '1rem',
                      fontSize: '0.75rem',
                      color: '#b0b0b0'
                    }}>
                      <span>Available: {formatNumber(listing.availableAmount)} tons</span>
                      <span>Min: {formatNumber(listing.minPurchase)} tons</span>
                      <span>Fee: {listing.transactionFee}%</span>
                      <span style={{ 
                        color: listing.listingType === 'fixed' ? '#2d7c2d' : '#ffaa00',
                        textTransform: 'uppercase',
                        fontWeight: '600'
                      }}>
                        {listing.listingType}
                      </span>
                    </div>
                  </div>

                  {/* Price and Actions */}
                  <div style={{ textAlign: 'right', minWidth: '140px' }}>
                    <div style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700', 
                      color: '#ffffff',
                      fontFamily: 'Orbitron, monospace',
                      marginBottom: '0.25rem'
                    }}>
                      {formatCurrency(listing.pricePerCredit)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#a0a0a0', marginBottom: '0.5rem' }}>
                      per ton CO₂
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#b0b0b0' }}>
                      {formatNumber(listing.amount)} total
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', minWidth: '140px' }}>
                    <button
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: '#ffffff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.85rem'
                      }}
                    >
                      <Eye size={14} />
                      Details
                    </button>
                    
                    <button
                      onClick={() => handlePurchase(listing, listing.minPurchase)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, #2d7c2d 0%, #1e5a1e 100%)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#ffffff',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '0.85rem'
                      }}
                    >
                      <ShoppingCart size={14} />
                      BUY
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              filteredAuctions.map((auction, index) => (
                <motion.div
                  key={auction.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  style={{
                    background: 'rgba(10, 10, 15, 0.9)',
                    border: '1px solid rgba(100, 100, 110, 0.2)',
                    borderRadius: '4px',
                    padding: '1rem 1.25rem',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.25rem',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                    fontFamily: 'monospace'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = 'rgba(100, 100, 110, 0.5)';
                    e.target.style.background = 'rgba(15, 15, 20, 0.95)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'rgba(100, 100, 110, 0.2)';
                    e.target.style.background = 'rgba(10, 10, 15, 0.9)';
                  }}
                >
                  {/* Auction Icon */}
                  <div style={{ fontSize: '2rem', minWidth: '3rem' }}>
                    {auction.image}
                  </div>

                  {/* Auction Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ 
                        margin: 0, 
                        color: '#ffffff',
                        fontWeight: '700',
                        fontSize: '1.1rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {auction.creditId}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {getProjectIcon(auction.projectType)}
                        <span style={{ color: '#b0b0b0', fontSize: '0.85rem' }}>
                          {auction.projectType}
                        </span>
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.25rem',
                        background: 'rgba(255, 170, 0, 0.1)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        border: '1px solid rgba(255, 170, 0, 0.3)'
                      }}>
                        <Gavel size={12} style={{ color: '#666666' }} />
                        <span style={{ color: '#b0b0b0', fontSize: '0.7rem', fontWeight: '600' }}>
                          AUCTION
                        </span>
                      </div>
                    </div>

                    <div style={{ marginBottom: '0.5rem' }}>
                      <h4 style={{ color: '#ffffff', margin: '0 0 0.25rem 0', fontSize: '0.95rem' }}>
                        {auction.projectName}
                      </h4>
                      <div style={{ 
                        display: 'flex', 
                        gap: '1.5rem', 
                        marginBottom: '0.5rem',
                        fontSize: '0.8rem',
                        color: '#a0a0a0',
                        flexWrap: 'wrap'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span>📍</span>
                          {auction.location}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span>📅</span>
                          {auction.vintageYear}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CheckCircle2 size={12} />
                          {auction.verification}
                        </div>
                        <div style={{ color: '#b0b0b0' }}>
                          {auction.sellerName}
                        </div>
                      </div>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      gap: '1rem',
                      fontSize: '0.75rem',
                      color: '#b0b0b0'
                    }}>
                      <span>Total: {formatNumber(auction.totalAmount)} tons</span>
                      <span>Bids: {auction.bidCount}</span>
                      <span>Increment: {formatCurrency(auction.bidIncrement)}</span>
                      <span style={{ color: '#ff6600', fontWeight: '600' }}>
                        {auction.timeRemaining}
                      </span>
                    </div>
                  </div>

                  {/* Bid Info and Actions */}
                  <div style={{ textAlign: 'right', minWidth: '140px' }}>
                    <div style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: '700', 
                      color: '#2d7c2d',
                      fontFamily: 'Orbitron, monospace',
                      marginBottom: '0.25rem'
                    }}>
                      {formatCurrency(auction.currentBid)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#a0a0a0', marginBottom: '0.5rem' }}>
                      current bid
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#b0b0b0' }}>
                      Min: {formatCurrency(auction.minBid)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', minWidth: '140px' }}>
                    <button
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: '#ffffff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.85rem'
                      }}
                    >
                      <Eye size={14} />
                      Details
                    </button>
                    
                    <button
                      onClick={() => handleBid(auction, auction.minBid + auction.bidIncrement)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, #ff6600 0%, #cc5500 100%)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#ffffff',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '0.85rem'
                      }}
                    >
                      <Gavel size={14} />
                      BID
                    </button>
                  </div>
                </motion.div>
              ))
            )}

            {((activeTab === 'listings' && filteredListings.length === 0) || (activeTab === 'auctions' && filteredAuctions.length === 0)) && (
              <div style={{
                textAlign: 'center',
                padding: '4rem 2rem',
                color: '#a0a0a0'
              }}>
                <Filter size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <h3 style={{ margin: '0 0 1rem 0', color: '#ffffff' }}>
                  No {activeTab} found
                </h3>
                <p>Try adjusting your filters or search terms</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingMarketplace;
