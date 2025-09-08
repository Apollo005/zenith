// Sample data generator for Carbon Credit Marketplace Dashboard

export const generateSampleData = () => {
  const now = new Date();
  
  return {
    marketStats: {
      totalVolume: 12500000 + Math.random() * 1000000,
      volumeChange: 8.5 + Math.random() * 2,
      avgPrice: 25.4 + Math.random() * 2,
      priceChange: 4.2 + Math.random() * 2,
      totalCredits: 8750000 + Math.random() * 500000,
      creditsChange: 12.3 + Math.random() * 3,
      activeTraders: 1250 + Math.floor(Math.random() * 100),
      tradersChange: 15.7 + Math.random() * 5
    },

    realTimeMetrics: {
      globalVolume: {
        value: 2800000 + Math.random() * 200000,
        change: 6.2 + Math.random() * 4
      },
      activeMarkets: {
        value: 47 + Math.floor(Math.random() * 5),
        countries: 23
      },
      transactionsPerMin: {
        value: 18 + Math.floor(Math.random() * 10),
        total: 25420 + Math.floor(Math.random() * 1000)
      },
      marketSentiment: {
        value: 72.5 + Math.random() * 15,
        trend: 'Bullish'
      },
      recentEvents: [
        {
          type: 'large_trade',
          description: 'Large solar credit trade: 5,000 tons @ $26.50',
          time: '2 min ago'
        },
        {
          type: 'new_listing',
          description: 'New forest project listed from Brazil',
          time: '3 min ago'
        },
        {
          type: 'price_movement',
          description: 'Wind credits up 3.2% in last hour',
          time: '4 min ago'
        },
        {
          type: 'verification',
          description: 'Reforestation project verified - 10K tons',
          time: '5 min ago'
        }
      ]
    },

    priceHistory: generatePriceHistory(),
    volumeHistory: generateVolumeHistory(),

    esgMetrics: [
      { category: 'Environmental', score: 85 },
      { category: 'Social', score: 78 },
      { category: 'Governance', score: 92 }
    ],

    portfolio: {
      summary: {
        totalValue: 187500 + Math.random() * 20000,
        totalCredits: 7500 + Math.random() * 500,
        totalRetired: 2100 + Math.random() * 200,
        valueChange: 5.8 + Math.random() * 3
      },
      distribution: [
        { name: 'Solar', amount: 2800, avgPrice: 25.2 },
        { name: 'Forest', amount: 2100, avgPrice: 24.8 },
        { name: 'Wind', amount: 1600, avgPrice: 26.1 },
        { name: 'Reforestation', amount: 1000, avgPrice: 23.5 }
      ],
      holdings: [
        {
          id: 1,
          projectType: 'Solar',
          location: 'California, USA',
          vintage: '2023',
          amount: 1200,
          currentPrice: 25.20,
          purchasePrice: 24.80,
          gainLoss: 1.6
        },
        {
          id: 2,
          projectType: 'Forest Conservation',
          location: 'Amazon, Brazil',
          vintage: '2022',
          amount: 800,
          currentPrice: 24.80,
          purchasePrice: 23.90,
          gainLoss: 3.8
        },
        {
          id: 3,
          projectType: 'Wind',
          location: 'Texas, USA',
          vintage: '2023',
          amount: 600,
          currentPrice: 26.10,
          purchasePrice: 26.50,
          gainLoss: -1.5
        },
        {
          id: 4,
          projectType: 'Reforestation',
          location: 'Indonesia',
          vintage: '2021',
          amount: 400,
          currentPrice: 23.50,
          purchasePrice: 22.80,
          gainLoss: 3.1
        }
      ],
      recentActivity: [
        {
          type: 'purchase',
          amount: 200,
          time: '2 hours ago'
        },
        {
          type: 'retirement',
          amount: 150,
          time: '1 day ago'
        }
      ]
    },

    marketplaceListings: generateMarketplaceListings(),

    projectTypes: [
      {
        name: 'Solar Energy',
        projects: 156,
        percentage: 32.8,
        credits: 2400000
      },
      {
        name: 'Forest Conservation',
        projects: 143,
        percentage: 28.5,
        credits: 2100000
      },
      {
        name: 'Wind Energy',
        projects: 98,
        percentage: 19.2,
        credits: 1600000
      },
      {
        name: 'Reforestation',
        projects: 87,
        percentage: 15.7,
        credits: 1200000
      },
      {
        name: 'Biomass',
        projects: 23,
        percentage: 3.8,
        credits: 350000
      }
    ],

    globalImpact: {
      renewableEnergy: 125400 + Math.random() * 10000,
      treesPlanted: 2850000 + Math.random() * 100000,
      countriesActive: 67
    }
  };
};

const generatePriceHistory = () => {
  const data = [];
  const basePrice = 25.0;
  let currentPrice = basePrice;
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Add some realistic price movement
    const change = (Math.random() - 0.5) * 2; // -1 to +1
    currentPrice += change;
    currentPrice = Math.max(20, Math.min(35, currentPrice)); // Keep within bounds
    
    data.push({
      time: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      price: parseFloat(currentPrice.toFixed(2)),
      volume: 15000 + Math.random() * 10000,
      change: change
    });
  }
  
  return data;
};

const generateVolumeHistory = () => {
  const data = [];
  
  for (let i = 23; i >= 0; i--) {
    const date = new Date();
    date.setHours(date.getHours() - i);
    
    // Higher volume during business hours
    const hour = date.getHours();
    const businessHourMultiplier = (hour >= 9 && hour <= 17) ? 1.5 : 0.7;
    const baseVolume = 8000 * businessHourMultiplier;
    
    data.push({
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        hour12: true 
      }),
      volume: Math.floor(baseVolume + Math.random() * 5000),
      transactions: Math.floor(50 + Math.random() * 100),
      avgPrice: 24.5 + Math.random() * 2
    });
  }
  
  return data;
};

const generateMarketplaceListings = () => {
  const projectTypes = ['Solar', 'Wind', 'Forest', 'Reforestation', 'Biomass'];
  const locations = [
    'California, USA', 'Texas, USA', 'Amazon, Brazil', 'Indonesia',
    'India', 'Kenya', 'Costa Rica', 'Australia', 'Germany', 'China'
  ];
  const verificationStandards = ['VCS', 'Gold Standard', 'CDM', 'CAR'];
  const companies = [
    'EcoVert Solutions', 'GreenFuture Corp', 'SolarWind Ltd', 'ForestGuard Inc',
    'CleanEnergy Partners', 'CarbonZero Group', 'EarthFirst Co', 'SustainableTech'
  ];
  
  const listings = [];
  
  for (let i = 0; i < 15; i++) {
    const projectType = projectTypes[Math.floor(Math.random() * projectTypes.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const company = companies[Math.floor(Math.random() * companies.length)];
    
    listings.push({
      id: i + 1,
      projectName: `${projectType} Project ${location.split(',')[0]}`,
      projectType: projectType,
      location: location,
      vintageYear: 2021 + Math.floor(Math.random() * 3),
      verificationStandard: verificationStandards[Math.floor(Math.random() * verificationStandards.length)],
      amount: 100 + Math.floor(Math.random() * 5000),
      pricePerCredit: 20 + Math.random() * 15,
      sellerName: company,
      recentActivity: Math.random() > 0.7 // 30% chance of being "hot"
    });
  }
  
  return listings.sort((a, b) => a.pricePerCredit - b.pricePerCredit);
};

