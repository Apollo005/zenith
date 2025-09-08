import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  Award, 
  Zap, 
  TrendingUp,
  ShoppingCart,
  Eye,
  Star,
  CheckCircle2
} from 'lucide-react';
import { formatCurrency, formatNumber, formatChartValue } from '../utils/formatNumbers';

const Marketplace = ({ user }) => {
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({
    projectType: 'all',
    priceRange: 'all',
    verification: 'all',
    vintage: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  // Sample marketplace data
  const sampleListings = [
    {
      id: 1,
      projectName: "Amazon Rainforest Conservation",
      projectType: "Forest",
      location: "Brazil",
      vintageYear: 2023,
      verification: "VCS",
      amount: 2500,
      pricePerCredit: 28.50,
      sellerName: "EcoGuard International",
      rating: 4.8,
      image: "🌳",
      features: ["Biodiversity Protection", "Indigenous Communities", "REDD+ Certified"]
    },
    {
      id: 2,
      projectName: "Solar Farm Rajasthan",
      projectType: "Solar",
      location: "India",
      vintageYear: 2023,
      verification: "Gold Standard",
      amount: 1800,
      pricePerCredit: 32.20,
      sellerName: "SolarTech Solutions",
      rating: 4.9,
      image: "☀️",
      features: ["Grid Connected", "Rural Employment", "Clean Energy"]
    },
    {
      id: 3,
      projectName: "Wind Power Texas",
      projectType: "Wind",
      location: "Texas, USA",
      vintageYear: 2023,
      verification: "VCS",
      amount: 3200,
      pricePerCredit: 25.75,
      sellerName: "WindForce Energy",
      rating: 4.7,
      image: "💨",
      features: ["High Efficiency", "Grid Scale", "Job Creation"]
    },
    {
      id: 4,
      projectName: "Reforestation Kenya",
      projectType: "Reforestation",
      location: "Kenya",
      vintageYear: 2022,
      verification: "CDM",
      amount: 900,
      pricePerCredit: 24.10,
      sellerName: "AfriCarbon Ltd",
      rating: 4.6,
      image: "🌱",
      features: ["Community Driven", "Soil Restoration", "Wildlife Habitat"]
    },
    {
      id: 5,
      projectName: "Biogas Indonesia",
      projectType: "Biomass",
      location: "Indonesia",
      vintageYear: 2023,
      verification: "Gold Standard",
      amount: 1500,
      pricePerCredit: 29.80,
      sellerName: "BioEnergy Asia",
      rating: 4.5,
      image: "🔥",
      features: ["Waste-to-Energy", "Methane Reduction", "Rural Development"]
    },
    {
      id: 6,
      projectName: "Hydroelectric Dam Nepal",
      projectType: "Hydro",
      location: "Nepal",
      vintageYear: 2023,
      verification: "VCS",
      amount: 2200,
      pricePerCredit: 26.40,
      sellerName: "Himalayan Power Co",
      rating: 4.4,
      image: "💧",
      features: ["Clean Energy", "Flood Control", "Rural Electrification"]
    },
    {
      id: 7,
      projectName: "Mangrove Restoration Bangladesh",
      projectType: "Mangrove",
      location: "Bangladesh",
      vintageYear: 2022,
      verification: "Gold Standard",
      amount: 800,
      pricePerCredit: 31.20,
      sellerName: "Delta Conservation",
      rating: 4.7,
      image: "🌿",
      features: ["Coastal Protection", "Biodiversity", "Carbon Sequestration"]
    }
  ];

  useEffect(() => {
    setListings(sampleListings);
  }, []);

  const getProjectIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'solar': return <Zap size={16} style={{ color: '#666666' }} />;
      case 'wind': return <Zap size={16} style={{ color: '#666666' }} />;
      case 'forest': return <Award size={16} style={{ color: '#666666' }} />;
      case 'reforestation': return <Award size={16} style={{ color: '#666666' }} />;
      case 'biomass': return <TrendingUp size={16} style={{ color: '#666666' }} />;
      case 'hydro': return <Zap size={16} style={{ color: '#666666' }} />;
      case 'mangrove': return <Award size={16} style={{ color: '#666666' }} />;
      default: return <TrendingUp size={16} style={{ color: '#666666' }} />;
    }
  };

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filters.projectType === 'all' || listing.projectType.toLowerCase() === filters.projectType;
    const matchesPrice = filters.priceRange === 'all' || 
      (filters.priceRange === 'low' && listing.pricePerCredit < 25) ||
      (filters.priceRange === 'mid' && listing.pricePerCredit >= 25 && listing.pricePerCredit < 30) ||
      (filters.priceRange === 'high' && listing.pricePerCredit >= 30);
    
    return matchesSearch && matchesType && matchesPrice;
  });

  const handlePurchase = (listing, amount) => {
    // Simulate purchase
    alert(`Purchase initiated: ${amount} tons from ${listing.projectName} at ${formatCurrency(listing.pricePerCredit)}/ton`);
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
                PROJECT MARKETPLACE
              </h1>
              <p style={{ 
                color: '#a0a0a0', 
                fontSize: '0.9rem',
                margin: 0,
                fontFamily: 'monospace'
              }}>
                Verified Carbon Credit Projects • Real-time Trading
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
                  {listings.length}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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
              placeholder="Search projects, locations, or verification standards..."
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
              <option value="hydro">HYDRO</option>
              <option value="mangrove">MANGROVE</option>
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

        {/* Listings List */}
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
            {filteredListings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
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
                {/* Project Icon */}
                <div style={{ fontSize: '2rem', minWidth: '3rem' }}>
                  {listing.image}
                </div>

                {/* Project Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ 
                      margin: 0, 
                      color: '#ffffff',
                      fontWeight: '600',
                      fontSize: '1rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontFamily: 'monospace'
                    }}>
                      {listing.projectName}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {getProjectIcon(listing.projectType)}
                      <span style={{ color: '#a0a0a0', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {listing.projectType}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Star size={12} style={{ color: '#666666', fill: '#666666' }} />
                      <span className="crypto-number" style={{ color: '#a0a0a0', fontSize: '0.8rem', fontWeight: '600' }}>
                        {listing.rating}
                      </span>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    gap: '1.5rem', 
                    marginBottom: '0.5rem',
                    fontSize: '0.75rem',
                    color: '#808080',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={10} />
                      {listing.location}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={10} />
                      {listing.vintageYear}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <CheckCircle2 size={10} />
                      {listing.verification}
                    </div>
                    <div style={{ color: '#a0a0a0' }}>
                      {listing.sellerName}
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '0.4rem' 
                  }}>
                    {listing.features.slice(0, 2).map((feature, idx) => (
                      <span 
                        key={idx}
                        style={{
                          background: 'rgba(100, 100, 110, 0.15)',
                          color: '#a0a0a0',
                          padding: '0.15rem 0.4rem',
                          borderRadius: '3px',
                          fontSize: '0.65rem',
                          border: '1px solid rgba(100, 100, 110, 0.3)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.3px'
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                    {listing.features.length > 2 && (
                      <span style={{
                        background: 'rgba(100, 100, 110, 0.15)',
                        color: '#a0a0a0',
                        padding: '0.15rem 0.4rem',
                        borderRadius: '3px',
                        fontSize: '0.65rem',
                        border: '1px solid rgba(100, 100, 110, 0.3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.3px'
                      }}>
                        +{listing.features.length - 2}
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount and Price */}
                <div style={{ textAlign: 'right', minWidth: '100px' }}>
                  <div className="crypto-number" style={{ 
                    fontSize: '1.1rem', 
                    fontWeight: '700', 
                    color: '#ffffff',
                    marginBottom: '0.2rem'
                  }}>
                    {formatCurrency(listing.pricePerCredit)}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#808080', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    per ton
                  </div>
                  <div className="crypto-number" style={{ fontSize: '0.75rem', color: '#a0a0a0' }}>
                    {formatNumber(listing.amount)} tons
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', minWidth: '120px' }}>
                  <button
                    style={{
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(100, 100, 110, 0.2)',
                      border: '1px solid rgba(100, 100, 110, 0.4)',
                      borderRadius: '4px',
                      color: '#a0a0a0',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.75rem',
                      fontFamily: 'monospace',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      transition: 'all 0.2s ease'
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
                    <Eye size={12} />
                    VIEW
                  </button>
                  
                  <button
                    onClick={() => handlePurchase(listing, 100)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(45, 124, 45, 0.2)',
                      border: '1px solid rgba(45, 124, 45, 0.5)',
                      borderRadius: '4px',
                      color: '#2d7c2d',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      transition: 'all 0.2s ease'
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
                    <ShoppingCart size={12} />
                    BUY
                  </button>
                </div>
              </motion.div>
            ))}

            {filteredListings.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '4rem 2rem',
                color: '#a0a0a0'
              }}>
                <Filter size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <h3 style={{ margin: '0 0 1rem 0', color: '#ffffff' }}>
                  No listings found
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

export default Marketplace;
