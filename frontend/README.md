# Zenith Carbon Credit Marketplace - Frontend

A modern, crypto-inspired dashboard for trading carbon credits with real-time analytics and ESG tracking.

## 🌱 Features

- **Real-Time Market Data**: Live carbon credit prices, trading volumes, and market sentiment
- **Interactive Charts**: Price trends, volume analysis, and ESG performance tracking
- **Portfolio Management**: Track carbon credit holdings and performance
- **Marketplace**: Browse and trade carbon credits from verified projects
- **ESG Compliance**: Monitor environmental, social, and governance metrics
- **Responsive Design**: Optimized for desktop and mobile devices

## 🚀 Technologies Used

- **React 18** - Modern React with hooks and functional components
- **Recharts** - Interactive charts and data visualization
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful, customizable icons
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls

## 📦 Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd /Users/adity1/Desktop/zenith/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser and visit:**
   ```
   http://localhost:3000
   ```

## 🏗️ Project Structure

```
frontend/
├── public/
│   └── index.html              # Main HTML file
├── src/
│   ├── components/
│   │   ├── Dashboard.js        # Main dashboard component
│   │   ├── MarketplaceListing.js   # Carbon credit listings
│   │   ├── PortfolioOverview.js    # Portfolio summary
│   │   ├── RealTimeMetrics.js      # Live market data
│   │   └── charts/
│   │       ├── PriceChart.js       # Price trend visualization
│   │       ├── VolumeChart.js      # Trading volume charts
│   │       └── ESGChart.js         # ESG performance radar
│   ├── utils/
│   │   └── sampleData.js       # Sample data generator
│   ├── App.js                  # Main app component
│   ├── App.css                 # Global styles
│   ├── index.js                # React entry point
│   └── index.css               # Base CSS styles
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## 🎨 Design System

### Colors
- **Primary Green**: `#00ff88` - Carbon credits, success states
- **Blue**: `#00aaff` - Information, secondary actions
- **Orange**: `#ffaa00` - Warnings, neutral states
- **Red**: `#ff4444` - Errors, negative changes
- **Background**: Dark gradient (`#0f0f23` to `#16213e`)

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

## 📊 Dashboard Components

### 1. Market Statistics
- Total market volume with 24h change
- Average carbon credit price
- Total CO₂ tons offset
- Active traders count

### 2. Real-Time Metrics
- Global trading volume
- Active markets across countries
- Live transaction rate
- Market sentiment indicator

### 3. Interactive Charts
- **Price Chart**: Area chart showing carbon credit price trends
- **Volume Chart**: Bar chart displaying trading volumes
- **ESG Chart**: Radar chart for ESG performance metrics

### 4. Portfolio Overview
- Portfolio value and holdings distribution
- Pie chart of credits by project type
- Recent trading activity
- Performance metrics

### 5. Marketplace Listings
- Real-time carbon credit listings
- Filter by project type and verification standard
- Sort by price, amount, or vintage year
- Interactive purchase interface

## 🔧 Customization

### Adding New Chart Types
1. Create a new component in `src/components/charts/`
2. Import Recharts components as needed
3. Add custom tooltips and styling
4. Include in the main Dashboard component

### Updating Sample Data
Edit `src/utils/sampleData.js` to modify:
- Market statistics
- Price/volume history
- Portfolio holdings
- Marketplace listings

### Styling Changes
- Global styles: `src/App.css`
- Component-specific styles: Inline styles with theme variables
- Responsive breakpoints: Media queries in CSS

## 🌐 API Integration

The frontend is designed to work with the Zenith Carbon Marketplace API:

```javascript
// Example API calls (to be implemented)
const API_BASE = 'http://localhost:3000';

// Get market statistics
const marketStats = await fetch(`${API_BASE}/analytics/marketplace`);

// Get portfolio data
const portfolio = await fetch(`${API_BASE}/portfolio`, {
  headers: { Authorization: `Bearer ${token}` }
});

// Get marketplace listings
const listings = await fetch(`${API_BASE}/marketplace/listings`);
```

## 📱 Responsive Design

The dashboard is fully responsive with breakpoints:
- **Desktop**: 1200px+
- **Tablet**: 768px - 1199px
- **Mobile**: < 768px

Key responsive features:
- Collapsible navigation
- Stacked chart layouts
- Touch-friendly buttons
- Optimized font sizes

## 🎭 Animations

Powered by Framer Motion:
- **Page Load**: Staggered fade-in animations
- **Hover Effects**: Smooth scale and color transitions
- **Chart Updates**: Animated value changes
- **Loading States**: Skeleton screens and spinners

## 🔒 Security Considerations

- API tokens stored securely
- Input validation on all forms
- XSS protection through React's built-in sanitization
- HTTPS-only cookies for production

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Environment Variables
Create a `.env` file:
```
REACT_APP_API_URL=http://localhost:3000
REACT_APP_ENVIRONMENT=development
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Follow the existing code style
2. Use meaningful component and variable names
3. Add comments for complex logic
4. Test on multiple screen sizes
5. Ensure accessibility compliance

## 📄 License

This project is part of the Zenith Carbon Credit Marketplace platform.

---

For questions or support, contact the development team.

