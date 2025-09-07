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
      case 'solar': return <Zap size={16} style={{ color: '#ffaa00' }} />;
      case 'wind': return <Zap size={16} style={{ color: '#00aaff' }} />;
      case 'forest': return <Award size={16} style={{ color: '#00ff88' }} />;
      case 'reforestation': return <Award size={16} style={{ color: '#00cc66' }} />;
      case 'biomass': return <TrendingUp size={16} style={{ color: '#ff6600' }} />;
      case 'hydro': return <Zap size={16} style={{ color: '#0066cc' }} />;
      case 'mangrove': return <Award size={16} style={{ color: '#00aa66' }} />;
      default: return <TrendingUp size={16} style={{ color: '#ffffff' }} />;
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
          style={{ marginBottom: '1.5rem', padding: '0 2rem', paddingTop: '2rem' }}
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
            PROJECT MARKETPLACE
          </h1>
          <p style={{ 
            textAlign: 'center', 
            color: '#b0b0b0', 
            fontSize: '1.1rem',
            marginBottom: '1.5rem'
          }}>
            Discover and invest in verified environmental projects worldwide
          </p>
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
            padding: '0 2rem'
          }}
        >
          {/* Search */}
          <div style={{ position: 'relative', flex: '1', minWidth: '300px' }}>
            <Search size={20} style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#666666',
              opacity: 0.7
            }} />
            <input
              type="text"
              placeholder="Search projects or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '1rem 1rem 1rem 3rem',
                background: 'rgba(20, 20, 25, 0.8)',
                border: '1px solid rgba(100, 100, 110, 0.3)',
                borderRadius: '12px',
                color: '#ffffff',
                fontSize: '0.95rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Filters */}
          <select
            value={filters.projectType}
            onChange={(e) => setFilters({ ...filters, projectType: e.target.value })}
            style={{
              padding: '1rem',
              background: 'rgba(20, 20, 25, 0.8)',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '8px',
              color: '#ffffff',
              minWidth: '150px'
            }}
          >
            <option value="all">All Types</option>
            <option value="solar">Solar</option>
            <option value="wind">Wind</option>
            <option value="forest">Forest</option>
            <option value="reforestation">Reforestation</option>
            <option value="biomass">Biomass</option>
            <option value="hydro">Hydro</option>
            <option value="mangrove">Mangrove</option>
          </select>

          <select
            value={filters.priceRange}
            onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
            style={{
              padding: '1rem',
              background: 'rgba(20, 20, 25, 0.8)',
              border: '1px solid rgba(100, 100, 110, 0.3)',
              borderRadius: '8px',
              color: '#ffffff',
              minWidth: '150px'
            }}
          >
            <option value="all">All Prices</option>
            <option value="low">Under $25</option>
            <option value="mid">$25 - $30</option>
            <option value="high">$30+</option>
          </select>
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
                whileHover={{ x: 5 }}
                style={{
                  background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
                  border: '1px solid rgba(100, 100, 110, 0.3)',
                  borderRadius: '12px',
                  padding: '1rem 1.5rem',
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5rem',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                {/* Project Icon */}
                <div style={{ fontSize: '2rem', minWidth: '3rem' }}>
                  {listing.image}
                </div>

                {/* Project Info */}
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
                      {listing.projectName}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      {getProjectIcon(listing.projectType)}
                      <span style={{ color: '#b0b0b0', fontSize: '0.85rem' }}>
                        {listing.projectType}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Star size={14} style={{ color: '#ffaa00', fill: '#ffaa00' }} />
                      <span style={{ color: '#ffaa00', fontSize: '0.85rem', fontWeight: '600' }}>
                        {listing.rating}
                      </span>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    gap: '1.5rem', 
                    marginBottom: '0.5rem',
                    fontSize: '0.8rem',
                    color: '#a0a0a0',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={12} />
                      {listing.location}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={12} />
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

                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '0.5rem' 
                  }}>
                    {listing.features.slice(0, 3).map((feature, idx) => (
                      <span 
                        key={idx}
                        style={{
                          background: 'rgba(100, 100, 110, 0.1)',
                          color: '#b0b0b0',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          border: '1px solid rgba(100, 100, 110, 0.2)'
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                    {listing.features.length > 3 && (
                      <span style={{
                        background: 'rgba(100, 100, 110, 0.1)',
                        color: '#b0b0b0',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        border: '1px solid rgba(100, 100, 110, 0.2)'
                      }}>
                        +{listing.features.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount and Price */}
                <div style={{ textAlign: 'right', minWidth: '120px' }}>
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
                    {formatNumber(listing.amount)} tons
                  </div>
                </div>

                {/* Actions */}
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
                    onClick={() => handlePurchase(listing, 100)}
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
