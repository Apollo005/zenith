// Professional number formatting utilities

export const formatCurrency = (value, decimals = 2) => {
  if (value === null || value === undefined) return '$0.00';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    notation: value >= 1000000 ? 'compact' : 'standard',
    compactDisplay: 'short'
  }).format(value);
};

export const formatNumber = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0';
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    notation: value >= 1000000 ? 'compact' : 'standard',
    compactDisplay: 'short'
  }).format(value);
};

export const formatPercentage = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0.0%';
  
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value / 100);
};

export const formatLargeNumber = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0';
  
  const absValue = Math.abs(value);
  
  if (absValue >= 1000000000) {
    return (value / 1000000000).toFixed(decimals) + 'B';
  } else if (absValue >= 1000000) {
    return (value / 1000000).toFixed(decimals) + 'M';
  } else if (absValue >= 1000) {
    return (value / 1000).toFixed(decimals) + 'K';
  }
  
  return value.toString();
};

export const formatCryptoNumber = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0.00';
  
  const absValue = Math.abs(value);
  
  if (absValue >= 1000000000) {
    return (value / 1000000000).toFixed(decimals) + 'B';
  } else if (absValue >= 1000000) {
    return (value / 1000000).toFixed(decimals) + 'M';
  } else if (absValue >= 1000) {
    return (value / 1000).toFixed(decimals) + 'K';
  }
  
  return value.toFixed(decimals);
};

export const formatTokenAmount = (value, symbol = '', decimals = 2) => {
  if (value === null || value === undefined) return `0.00 ${symbol}`.trim();
  
  const formattedValue = formatCryptoNumber(value, decimals);
  return `${formattedValue} ${symbol}`.trim();
};

// Specifically for chart data - ensures all numbers are properly rounded and clean
export const formatChartValue = (value, type = 'number', decimals = 0) => {
  if (value === null || value === undefined || isNaN(value)) return 0;
  
  // Round to specified decimal places
  const rounded = Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  
  switch (type) {
    case 'currency':
      return Math.round(rounded * 100) / 100; // Always round currency to 2 decimal places
    case 'percentage':
      return Math.round(rounded * 10) / 10; // Round percentages to 1 decimal place
    case 'large':
      return Math.round(rounded); // Round large numbers to whole numbers
    default:
      return rounded;
  }
};
