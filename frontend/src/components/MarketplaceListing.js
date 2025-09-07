import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Calendar, 
  Award, 
  Zap, 
  TrendingUp,
  Clock,
  Users,
  CheckCircle
} from 'lucide-react';

const getProjectIcon = (type) => {
  switch (type.toLowerCase()) {
    case 'solar': return <Zap size={16} />;
    case 'wind': return <Zap size={16} />;
    case 'forest': return <Award size={16} />;
    case 'reforestation': return <Award size={16} />;
    default: return <TrendingUp size={16} />;
  }
};

const getProjectTypeColor = (type) => {
  switch (type.toLowerCase()) {
    case 'solar': return '#ffaa00';
    case 'wind': return '#00aaff';
    case 'forest': return '#00ff88';
    case 'reforestation': return '#00cc66';
    default: return '#ffffff';
  }
};

const MarketplaceListing = ({ listings }) => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('price');

  const filteredListings = listings
    .filter(listing => filter === 'all' || listing.projectType.toLowerCase() === filter)
    .sort((a, b) => {
      switch (sortBy) {
        case 'price': return a.pricePerCredit - b.pricePerCredit;
        case 'amount': return b.amount - a.amount;
        case 'vintage': return b.vintageYear - a.vintageYear;
        default: return 0;
      }
    });

  return (
    <div>
      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ color: '#a0a0a0', fontSize: '0.9rem' }}>Filter:</span>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '0.25rem',
              color: '#ffffff',
              padding: '0.25rem 0.5rem',
              fontSize: '0.9rem'
            }}
          >
            <option value="all">All Projects</option>
            <option value="solar">Solar</option>
            <option value="wind">Wind</option>
            <option value="forest">Forest</option>
            <option value="reforestation">Reforestation</option>
          </select>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ color: '#a0a0a0', fontSize: '0.9rem' }}>Sort by:</span>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '0.25rem',
              color: '#ffffff',
              padding: '0.25rem 0.5rem',
              fontSize: '0.9rem'
            }}
          >
            <option value="price">Price (Low to High)</option>
            <option value="amount">Amount (High to Low)</option>
            <option value="vintage">Vintage Year</option>
          </select>
        </div>

        <div style={{ 
          marginLeft: 'auto',
          color: '#00ff88',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem'
        }}>
          <Clock size={14} />
          {filteredListings.length} listings available
        </div>
      </div>

      {/* Listings */}
      <div className="market-listings">
        {filteredListings.map((listing, index) => (
          <motion.div
            key={listing.id}
            className="listing-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
          >
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
              {/* Project Icon & Type */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                minWidth: '120px'
              }}>
                <div style={{ 
                  color: getProjectTypeColor(listing.projectType),
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {getProjectIcon(listing.projectType)}
                </div>
                <div>
                  <div style={{ 
                    fontWeight: '600', 
                    color: getProjectTypeColor(listing.projectType),
                    fontSize: '0.9rem'
                  }}>
                    {listing.projectType}
                  </div>
                  <div style={{ 
                    fontSize: '0.8rem', 
                    color: '#a0a0a0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <CheckCircle size={12} />
                    {listing.verificationStandard}
                  </div>
                </div>
              </div>

              {/* Project Details */}
              <div style={{ flex: 1 }}>
                <h4 style={{ 
                  margin: '0 0 0.25rem 0', 
                  color: '#ffffff',
                  fontSize: '1rem'
                }}>
                  {listing.projectName}
                </h4>
                <div style={{ 
                  display: 'flex', 
                  gap: '1rem', 
                  alignItems: 'center',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.25rem',
                    color: '#a0a0a0',
                    fontSize: '0.8rem'
                  }}>
                    <MapPin size={12} />
                    {listing.location}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.25rem',
                    color: '#a0a0a0',
                    fontSize: '0.8rem'
                  }}>
                    <Calendar size={12} />
                    {listing.vintageYear}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.25rem',
                    color: '#a0a0a0',
                    fontSize: '0.8rem'
                  }}>
                    <Users size={12} />
                    {listing.sellerName}
                  </div>
                </div>
              </div>

              {/* Amount Available */}
              <div style={{ textAlign: 'center', minWidth: '100px' }}>
                <div style={{ 
                  fontSize: '1.1rem', 
                  fontWeight: '600', 
                  color: '#ffffff' 
                }}>
                  {listing.amount.toLocaleString()}
                </div>
                <div style={{ 
                  fontSize: '0.8rem', 
                  color: '#a0a0a0' 
                }}>
                  tons available
                </div>
              </div>
            </div>

            {/* Price & Action */}
            <div className="listing-price" style={{ minWidth: '120px' }}>
              <div className="price-value" style={{ fontSize: '1.3rem' }}>
                ${listing.pricePerCredit}
              </div>
              <div className="price-unit">per ton CO₂</div>
              <div style={{ marginTop: '0.5rem' }}>
                <button 
                  className="btn btn-primary"
                  style={{ 
                    padding: '0.375rem 0.75rem',
                    fontSize: '0.85rem',
                    width: '100%'
                  }}
                  onClick={() => {
                    // Handle purchase action
                    console.log('Purchase listing:', listing.id);
                  }}
                >
                  Buy Now
                </button>
              </div>
              
              {/* Recent Activity Indicator */}
              {listing.recentActivity && (
                <div style={{ 
                  marginTop: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  justifyContent: 'center',
                  color: '#00ff88',
                  fontSize: '0.7rem'
                }}>
                  <TrendingUp size={10} />
                  Hot
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {filteredListings.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '2rem',
          color: '#a0a0a0'
        }}>
          No listings found for the selected filters.
        </div>
      )}
    </div>
  );
};

export default MarketplaceListing;
