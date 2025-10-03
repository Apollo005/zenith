import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, CircleMarker, useMap } from 'react-leaflet';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Search, 
  Filter,
  Building2,
  Zap,
  Fuel,
  Users,
  DollarSign
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const Map = ({ data }) => {
  const [selectedUtility, setSelectedUtility] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [utilities, setUtilities] = useState([]);
  const [layers, setLayers] = useState({
    territories: true,
    iouBackbone: false,
    ownerConditions: false,
    regulatoryConditions: false,
    utilityConditions: false,
    utilitygenicHarms: false
  });
  const [territoriesGeojson, setTerritoriesGeojson] = useState(null);
  const [territoryFilterField, setTerritoryFilterField] = useState('STATE');
  const [territoryFilterValue, setTerritoryFilterValue] = useState('');
  const [iouBackbone, setIouBackbone] = useState([]);
  const [ownerConditions, setOwnerConditions] = useState([]);
  const [regulatoryConditions, setRegulatoryConditions] = useState([]);
  const [utilityConditions, setUtilityConditions] = useState([]);
  const [utilitygenicHarms, setUtilitygenicHarms] = useState([]);
  const [mapReady, setMapReady] = useState(false);
  const [datasetKey, setDatasetKey] = useState('ownerConditions');
  const [availableMetrics, setAvailableMetrics] = useState([]);
  const [metricKey, setMetricKey] = useState('');

  // Sample utility data - in a real app this would come from an API
  useEffect(() => {
    const sampleUtilities = [
      {
        id: 1,
        name: 'ACME Electric & Gas',
        ticker: 'ACME',
        type: 'dual',
        state: 'California',
        coordinates: [34.0522, -118.2437],
        customers: 2500000,
        revenue: 1250000000,
        powerSupply: {
          gas: 45,
          coal: 20,
          nuclear: 15,
          solar: 12,
          wind: 8
        },
        customerBreakdown: {
          residential: 35,
          commercial: 40,
          industrial: 25
        }
      },
      {
        id: 2,
        name: 'Texas Power Co',
        ticker: 'TXP',
        type: 'electric',
        state: 'Texas',
        coordinates: [30.2672, -97.7431],
        customers: 1800000,
        revenue: 950000000,
        powerSupply: {
          gas: 50,
          coal: 25,
          nuclear: 10,
          solar: 10,
          wind: 5
        },
        customerBreakdown: {
          residential: 40,
          commercial: 35,
          industrial: 25
        }
      },
      {
        id: 3,
        name: 'New York Gas & Electric',
        ticker: 'NYGE',
        type: 'dual',
        state: 'New York',
        coordinates: [40.7128, -74.0060],
        customers: 3200000,
        revenue: 1800000000,
        powerSupply: {
          gas: 40,
          coal: 15,
          nuclear: 20,
          solar: 15,
          wind: 10
        },
        customerBreakdown: {
          residential: 30,
          commercial: 45,
          industrial: 25
        }
      },
      {
        id: 4,
        name: 'Florida Power Corp',
        ticker: 'FPC',
        type: 'electric',
        state: 'Florida',
        coordinates: [25.7617, -80.1918],
        customers: 2100000,
        revenue: 1100000000,
        powerSupply: {
          gas: 55,
          coal: 20,
          nuclear: 15,
          solar: 8,
          wind: 2
        },
        customerBreakdown: {
          residential: 45,
          commercial: 30,
          industrial: 25
        }
      },
      {
        id: 5,
        name: 'Illinois Gas Company',
        ticker: 'IGC',
        type: 'gas',
        state: 'Illinois',
        coordinates: [41.8781, -87.6298],
        customers: 1200000,
        revenue: 650000000,
        powerSupply: {
          gas: 100,
          coal: 0,
          nuclear: 0,
          solar: 0,
          wind: 0
        },
        customerBreakdown: {
          residential: 50,
          commercial: 35,
          industrial: 15
        }
      }
    ];
    setUtilities(sampleUtilities);

    // Try loading utilities from static-data if available (e.g., GeoJSON/JSON)
    (async () => {
      try {
        const res = await fetch('/static-data/utilities.geojson');
        if (res.ok) {
          const gj = await res.json();
          if (gj && gj.features) {
            const mapped = gj.features.map((f, idx) => ({
              id: idx + 1,
              name: f.properties?.name || `Utility ${idx + 1}`,
              ticker: f.properties?.ticker || 'TICK',
              type: f.properties?.type || 'electric',
              state: f.properties?.state || 'Unknown',
              coordinates: [f.geometry.coordinates[1], f.geometry.coordinates[0]],
              customers: f.properties?.customers || 100000,
              revenue: f.properties?.revenue || 500000000,
              powerSupply: f.properties?.powerSupply || { gas: 50, coal: 20, nuclear: 10, solar: 10, wind: 10 },
              customerBreakdown: f.properties?.customerBreakdown || { residential: 40, commercial: 35, industrial: 25 }
            }));
            setUtilities(mapped);
          }
        }
        // Load the large retail service territories GeoJSON if present
        // Use filtered endpoint by default to avoid loading the full 43MB file
        const terrRes = await fetch('/static-data/territories?field=STATE&value=&limit=2000');
        if (terrRes.ok) {
          const gj = await terrRes.json();
          setTerritoriesGeojson(gj);
        }
        // Load CSV-backed JSON endpoints
        const [bb, oc, rc, uc, uh] = await Promise.all([
          fetch('/static-data/iou-backbone').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/owner-conditions').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/regulatory-conditions').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/utility-conditions').then(r => r.ok ? r.json() : { data: [] }),
          fetch('/static-data/utilitygenic-harms').then(r => r.ok ? r.json() : { data: [] })
        ]);
        setIouBackbone(bb.data || []);
        setOwnerConditions(oc.data || []);
        setRegulatoryConditions(rc.data || []);
        setUtilityConditions(uc.data || []);
        setUtilitygenicHarms(uh.data || []);
      } catch (e) {}
    })();
  }, []);

  // Refetch territories when filter changes (server-side filtering of large GeoJSON)
  useEffect(() => {
    const fetchFiltered = async () => {
      try {
        const url = `/static-data/territories?field=${encodeURIComponent(territoryFilterField)}&value=${encodeURIComponent(territoryFilterValue)}&limit=2000`;
        const res = await fetch(url);
        if (res.ok) {
          const gj = await res.json();
          setTerritoriesGeojson(gj);
        }
      } catch (e) {}
    };
    if (layers.territories) fetchFiltered();
  }, [territoryFilterField, territoryFilterValue, layers.territories]);

  // Fit bounds to territories once loaded
  const FitBounds = ({ geojson }) => {
    const map = useMap();
    React.useEffect(() => {
      if (geojson && geojson.features && geojson.features.length > 0) {
        const bounds = L.geoJSON(geojson).getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [20, 20] });
        }
      }
    }, [geojson, map]);
    return null;
  };

  const getFilteredTerritories = () => {
    if (!territoriesGeojson || !territoryFilterValue) return territoriesGeojson;
    const val = String(territoryFilterValue).toLowerCase();
    const field = territoryFilterField;
    const filtered = {
      ...territoriesGeojson,
      features: (territoriesGeojson.features || []).filter(f => {
        const prop = f.properties?.[field];
        return prop && String(prop).toLowerCase().includes(val);
      })
    };
    return filtered;
  };

  // Detect numeric metrics from a CSV array
  const detectNumericColumns = (rows) => {
    if (!rows || rows.length === 0) return [];
    const sample = rows[0];
    return Object.keys(sample).filter(k => typeof sample[k] === 'number');
  };

  // Build index by (NAME, STATE)
  const buildIndexByNameState = (rows) => {
    const idx = new Map();
    rows.forEach(r => {
      const name = (r.utility_name_eia || '').toString().trim().toLowerCase();
      const state = (r.state || '').toString().trim().toLowerCase();
      if (!name) return;
      const key = `${name}|${state}`;
      if (!idx.has(key)) idx.set(key, []);
      idx.get(key).push(r);
    });
    return idx;
  };

  // Join CSV metrics into territories based on selected dataset and metric
  const getChoroplethGeoJSON = () => {
    const base = getFilteredTerritories();
    if (!base) return null;
    let rows = [];
    if (datasetKey === 'ownerConditions') rows = ownerConditions;
    if (datasetKey === 'regulatoryConditions') rows = regulatoryConditions;
    if (datasetKey === 'utilityConditions') rows = utilityConditions;
    if (datasetKey === 'utilitygenicHarms') rows = utilitygenicHarms;
    const idx = buildIndexByNameState(rows);
    const metrics = detectNumericColumns(rows);
    // Update available metrics state
    if (availableMetrics.length === 0 && metrics.length > 0) {
      setAvailableMetrics(metrics);
      if (!metricKey) setMetricKey(metrics[0]);
    }

    const features = (base.features || []).map(f => {
      const p = f.properties || {};
      const name = (p.NAME || '').toString().trim().toLowerCase();
      const state = (p.STATE || '').toString().trim().toLowerCase();
      const key = `${name}|${state}`;
      const rowsForFeat = idx.get(key) || [];
      const agg = {};
      metrics.forEach(m => {
        agg[m] = rowsForFeat.reduce((sum, r) => sum + (typeof r[m] === 'number' ? r[m] : 0), 0);
      });
      return { ...f, properties: { ...p, _metrics: agg } };
    });
    return { ...base, features };
  };

  // Color scale for choropleth
  const colorForValue = (v, stops = [0, 1, 2, 3, 4, 5]) => {
    if (v === undefined || v === null || isNaN(v)) return '#333333';
    const palette = ['#1b5e20', '#2e7d32', '#43a047', '#66bb6a', '#a5d6a7', '#e8f5e9'];
    let idx = 0;
    for (let i = 0; i < stops.length; i++) {
      if (v >= stops[i]) idx = i;
    }
    return palette[Math.min(idx, palette.length - 1)];
  };

  const computeStops = (features) => {
    const values = [];
    features.forEach(f => {
      const v = f.properties?._metrics?.[metricKey];
      if (typeof v === 'number') values.push(v);
    });
    if (values.length === 0) return [0, 1, 2, 3, 4, 5];
    values.sort((a, b) => a - b);
    const quant = (q) => values[Math.floor(q * (values.length - 1))];
    return [quant(0), quant(0.2), quant(0.4), quant(0.6), quant(0.8), quant(1)];
  };

  const filteredUtilities = utilities.filter(utility => {
    const matchesSearch = utility.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         utility.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         utility.state.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || utility.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case 'gas': return Fuel;
      case 'electric': return Zap;
      case 'dual': return Building2;
      default: return Building2;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'gas': return '#ff6b6b';
      case 'electric': return '#2d7c2d';
      case 'dual': return '#4169e1';
      default: return '#666666';
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1) + 'B';
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#000000'
    }}>
      {/* Header with Search and Filters */}
      <div style={{
        background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.8), rgba(30, 30, 35, 0.6))',
        borderBottom: '1px solid rgba(70, 70, 80, 0.3)',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={24} style={{ color: '#2d7c2d' }} />
          <h2 style={{ 
            margin: 0, 
            color: '#ffffff', 
            fontSize: '1.5rem',
            fontWeight: '600'
          }}>
            Utility Map
          </h2>
        </div>

        {/* Search Bar */}
        <div style={{
          position: 'relative',
          flex: 1,
          minWidth: '300px'
        }}>
          <Search size={20} style={{
            position: 'absolute',
            left: '0.75rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#666666'
          }} />
          <input
            type="text"
            placeholder="Search by utility name, ticker, or state..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 0.75rem 0.75rem 2.5rem',
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(70, 70, 80, 0.5)',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>

        {/* Filter Dropdown */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={{
            padding: '0.75rem',
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(70, 70, 80, 0.5)',
            borderRadius: '8px',
            color: '#ffffff',
            fontSize: '0.9rem',
            outline: 'none',
            minWidth: '120px'
          }}
        >
          <option value="all">All Types</option>
          <option value="gas">Gas Only</option>
          <option value="electric">Electric Only</option>
          <option value="dual">Dual Utility</option>
        </select>
      </div>

      {/* Map and Sidebar */}
      <div style={{ 
        flex: 1, 
        display: 'flex',
        minHeight: 0
      }}>
        {/* Map Container */}
        <div style={{ 
          flex: 1,
          position: 'relative'
        }}>
          <MapContainer
            center={[39.8283, -98.5795]} // Center of US
            zoom={4}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Territories GeoJSON layer with choropleth join */}
            {layers.territories && territoriesGeojson && (
              (() => {
                const choropleth = getChoroplethGeoJSON();
                const dataToUse = choropleth || getFilteredTerritories();
                const stops = dataToUse ? computeStops(dataToUse.features || []) : [0,1,2,3,4,5];
                return (
                  <>
                    <GeoJSON
                      data={dataToUse}
                      style={(feature) => {
                        const v = feature?.properties?._metrics?.[metricKey];
                        return { color: '#2d7c2d', weight: 1, fillOpacity: 0.5, fillColor: colorForValue(v, stops) };
                      }}
                      onEachFeature={(feature, layer) => {
                        const p = feature.properties || {};
                        const title = p.NAME || p.iou_backbone_owner_company_name || p.HOLDING_CO || 'Territory';
                        const metricsHtml = p._metrics ? Object.entries(p._metrics).map(([k,v]) => `<div>${k}: ${v}</div>`).join('') : '';
                        layer.bindPopup(
                          `<div style="font-size:12px;">
                             <div><strong>${title}</strong></div>
                             <div>STATE: ${p.STATE ?? ''}</div>
                             <div>ID: ${p.ID ?? ''}</div>
                             ${metricsHtml}
                           </div>`
                        );
                      }}
                    />
                    <FitBounds geojson={dataToUse} />
                  </>
                );
              })()
            )}

            {/* CSV layers mapped to circle markers if lat/lon columns present */}
            {layers.iouBackbone && iouBackbone.map((row, idx) => {
              const lat = row.latitude ?? row.lat ?? row.Latitude ?? row.LAT ?? row.y ?? row.Y;
              const lon = row.longitude ?? row.lon ?? row.Longitude ?? row.LON ?? row.x ?? row.X;
              return (lat && lon) ? (
                <CircleMarker key={`bb-${idx}`} center={[lat, lon]} radius={3} pathOptions={{ color: '#00e0ff' }}>
                  <Popup>
                    <div style={{ fontSize: '0.8rem' }}>
                      <div><strong>IOU Backbone</strong></div>
                      <div>{JSON.stringify(row)}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ) : null;
            })}

            {layers.ownerConditions && ownerConditions.map((row, idx) => {
              const lat = row.latitude ?? row.lat ?? row.Latitude ?? row.LAT ?? row.y ?? row.Y;
              const lon = row.longitude ?? row.lon ?? row.Longitude ?? row.LON ?? row.x ?? row.X;
              return (lat && lon) ? (
                <CircleMarker key={`oc-${idx}`} center={[lat, lon]} radius={3} pathOptions={{ color: '#ffaa00' }}>
                  <Popup>
                    <div style={{ fontSize: '0.8rem' }}>
                      <div><strong>Owner Conditions</strong></div>
                      <div>{JSON.stringify(row)}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ) : null;
            })}

            {layers.regulatoryConditions && regulatoryConditions.map((row, idx) => {
              const lat = row.latitude ?? row.lat ?? row.Latitude ?? row.LAT ?? row.y ?? row.Y;
              const lon = row.longitude ?? row.lon ?? row.Longitude ?? row.LON ?? row.x ?? row.X;
              return (lat && lon) ? (
                <CircleMarker key={`rc-${idx}`} center={[lat, lon]} radius={3} pathOptions={{ color: '#ff6b6b' }}>
                  <Popup>
                    <div style={{ fontSize: '0.8rem' }}>
                      <div><strong>Regulatory Conditions</strong></div>
                      <div>{JSON.stringify(row)}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ) : null;
            })}

            {layers.utilityConditions && utilityConditions.map((row, idx) => {
              const lat = row.latitude ?? row.lat ?? row.Latitude ?? row.LAT ?? row.y ?? row.Y;
              const lon = row.longitude ?? row.lon ?? row.Longitude ?? row.LON ?? row.x ?? row.X;
              return (lat && lon) ? (
                <CircleMarker key={`uc-${idx}`} center={[lat, lon]} radius={3} pathOptions={{ color: '#9b59b6' }}>
                  <Popup>
                    <div style={{ fontSize: '0.8rem' }}>
                      <div><strong>Utility Conditions</strong></div>
                      <div>{JSON.stringify(row)}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ) : null;
            })}

            {layers.utilitygenicHarms && utilitygenicHarms.map((row, idx) => {
              const lat = row.latitude ?? row.lat ?? row.Latitude ?? row.LAT ?? row.y ?? row.Y;
              const lon = row.longitude ?? row.lon ?? row.Longitude ?? row.LON ?? row.x ?? row.X;
              return (lat && lon) ? (
                <CircleMarker key={`uh-${idx}`} center={[lat, lon]} radius={3} pathOptions={{ color: '#e67e22' }}>
                  <Popup>
                    <div style={{ fontSize: '0.8rem' }}>
                      <div><strong>Utilitygenic Harms</strong></div>
                      <div>{JSON.stringify(row)}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ) : null;
            })}
            
            {filteredUtilities.map(utility => {
              const TypeIcon = getTypeIcon(utility.type);
              const typeColor = getTypeColor(utility.type);
              
              return (
                <Marker
                  key={utility.id}
                  position={utility.coordinates}
                  eventHandlers={{
                    click: () => setSelectedUtility(utility)
                  }}
                >
                  <Popup>
                    <div style={{ minWidth: '200px' }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        marginBottom: '0.5rem'
                      }}>
                        <TypeIcon size={16} style={{ color: typeColor }} />
                        <div>
                          <div style={{ fontWeight: '600', color: '#000' }}>
                            {utility.name}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#666' }}>
                            {utility.ticker} • {utility.state}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#666' }}>
                        <div>Customers: {formatNumber(utility.customers)}</div>
                        <div>Revenue: ${formatNumber(utility.revenue)}</div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Sidebar with Utility Details and Layer Toggles */}
        {selectedUtility && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            style={{
              width: '400px',
              background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.95), rgba(30, 30, 35, 0.9))',
              borderLeft: '1px solid rgba(70, 70, 80, 0.3)',
              padding: '1.5rem',
              overflowY: 'auto',
              maxHeight: '100%'
            }}
          >
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {(() => {
                  const TypeIcon = getTypeIcon(selectedUtility.type);
                  const typeColor = getTypeColor(selectedUtility.type);
                  return (
                    <div style={{
                      background: `${typeColor}20`,
                      border: `1px solid ${typeColor}40`,
                      borderRadius: '8px',
                      padding: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <TypeIcon size={20} style={{ color: typeColor }} />
                    </div>
                  );
                })()}
                <div>
                  <h3 style={{ 
                    margin: 0, 
                    color: '#ffffff', 
                    fontSize: '1.1rem',
                    fontWeight: '600'
                  }}>
                    {selectedUtility.name}
                  </h3>
                  <div style={{ 
                    fontSize: '0.8rem', 
                    color: '#b0b0b0'
                  }}>
                    {selectedUtility.ticker} • {selectedUtility.state}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedUtility(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#666666',
                  cursor: 'pointer',
                  fontSize: '1.2rem'
                }}
              >
                ×
              </button>
            </div>

            {/* Utility Stats */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  background: 'rgba(45, 124, 45, 0.1)',
                  border: '1px solid rgba(45, 124, 45, 0.3)',
                  borderRadius: '6px',
                  padding: '0.75rem',
                  textAlign: 'center'
                }}>
                  <Users size={16} style={{ color: '#2d7c2d', marginBottom: '0.25rem' }} />
                  <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>Customers</div>
                  <div style={{ 
                    fontSize: '1.1rem', 
                    fontWeight: '700', 
                    color: '#ffffff',
                    fontFamily: 'Orbitron, monospace'
                  }}>
                    {formatNumber(selectedUtility.customers)}
                  </div>
                </div>
                <div style={{
                  background: 'rgba(45, 124, 45, 0.1)',
                  border: '1px solid rgba(45, 124, 45, 0.3)',
                  borderRadius: '6px',
                  padding: '0.75rem',
                  textAlign: 'center'
                }}>
                  <DollarSign size={16} style={{ color: '#2d7c2d', marginBottom: '0.25rem' }} />
                  <div style={{ fontSize: '0.8rem', color: '#b0b0b0' }}>Revenue</div>
                  <div style={{ 
                    fontSize: '1.1rem', 
                    fontWeight: '700', 
                    color: '#ffffff',
                    fontFamily: 'Orbitron, monospace'
                  }}>
                    ${formatNumber(selectedUtility.revenue)}
                  </div>
                </div>
              </div>

              {/* Power Supply Mix */}
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ 
                  color: '#ffffff', 
                  fontSize: '0.9rem', 
                  marginBottom: '0.5rem',
                  fontWeight: '600'
                }}>
                  Power Supply Mix
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {Object.entries(selectedUtility.powerSupply).map(([source, percentage]) => (
                    <div key={source} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.25rem 0'
                    }}>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        color: '#b0b0b0',
                        textTransform: 'capitalize'
                      }}>
                        {source}
                      </span>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        color: '#ffffff',
                        fontFamily: 'monospace',
                        fontWeight: '600'
                      }}>
                        {percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Breakdown */}
              <div>
                <h4 style={{ 
                  color: '#ffffff', 
                  fontSize: '0.9rem', 
                  marginBottom: '0.5rem',
                  fontWeight: '600'
                }}>
                  Customer Breakdown
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {Object.entries(selectedUtility.customerBreakdown).map(([type, percentage]) => (
                    <div key={type} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.25rem 0'
                    }}>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        color: '#b0b0b0',
                        textTransform: 'capitalize'
                      }}>
                        {type}
                      </span>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        color: '#ffffff',
                        fontFamily: 'monospace',
                        fontWeight: '600'
                      }}>
                        {percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
        {!selectedUtility && (
          <div style={{
            width: '320px',
            background: 'linear-gradient(145deg, rgba(20, 20, 25, 0.95), rgba(30, 30, 35, 0.9))',
            borderLeft: '1px solid rgba(70, 70, 80, 0.3)',
            padding: '1rem',
            overflowY: 'auto'
          }}>
            <div style={{ color: '#ffffff', fontWeight: 600, marginBottom: '0.75rem' }}>Layers</div>
            {[
              ['territories','Retail Service Territories'],
              ['iouBackbone','IOU Backbone'],
              ['ownerConditions','Owner Conditions'],
              ['regulatoryConditions','Regulatory Conditions'],
              ['utilityConditions','Utility Conditions'],
              ['utilitygenicHarms','Utilitygenic Harms']
            ].map(([key, label]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b0b0b0', marginBottom: '0.5rem' }}>
                <input 
                  type="checkbox" 
                  checked={layers[key]}
                  onChange={() => setLayers(prev => ({ ...prev, [key]: !prev[key] }))}
                />
                <span>{label}</span>
              </label>
            ))}

            {/* Territory filter UI */}
            <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(70,70,80,0.3)', paddingTop: '0.75rem' }}>
              <div style={{ color: '#ffffff', fontWeight: 600, marginBottom: '0.5rem' }}>Filter Territories</div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <select 
                  value={territoryFilterField}
                  onChange={(e) => setTerritoryFilterField(e.target.value)}
                  style={{ background: 'rgba(0,0,0,0.3)', color: '#fff', border: '1px solid rgba(70,70,80,0.5)', borderRadius: 6, padding: '0.5rem' }}
                >
                  <option value="STATE">STATE</option>
                  <option value="NAME">NAME</option>
                  <option value="HOLDING_CO">HOLDING_CO</option>
                  <option value="ID">ID</option>
                </select>
                <input 
                  type="text"
                  placeholder="Enter value..."
                  value={territoryFilterValue}
                  onChange={(e) => setTerritoryFilterValue(e.target.value)}
                  style={{ flex: 1, background: 'rgba(0,0,0,0.3)', color: '#fff', border: '1px solid rgba(70,70,80,0.5)', borderRadius: 6, padding: '0.5rem' }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Map;


