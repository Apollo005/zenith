# 🌐 Online Testing Guide for Zenith Carbon Credit Tokenization

## 🚀 **Quick Start - Test the Live System**

### **Option 1: Deploy to Public Testnet (Recommended)**

#### 1. **Deploy Smart Contracts to Sepolia Testnet**

```bash
# Navigate to backend
cd backend

# Install dependencies if not done
npm install

# Set up environment variables
echo "RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY" >> .env
echo "PRIVATE_KEY=YOUR_PRIVATE_KEY" >> .env

# Deploy to Sepolia testnet
npx hardhat run scripts/deploy-testnet.js --network sepolia
```

#### 2. **Get Testnet ETH**
- **Sepolia**: https://sepoliafaucet.com/
- **Polygon Mumbai**: https://faucet.polygon.technology/
- **Base Sepolia**: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet

#### 3. **Configure Frontend**
```bash
# Navigate to frontend
cd frontend

# Create .env file with contract addresses (from deployment output)
echo "REACT_APP_CARBON_CREDIT_ADDRESS=0x..." >> .env
echo "REACT_APP_MARKETPLACE_ADDRESS=0x..." >> .env
echo "REACT_APP_ORACLE_ADDRESS=0x..." >> .env
echo "REACT_APP_NETWORK_ID=11155111" >> .env
```

#### 4. **Deploy Frontend to Vercel/Netlify**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod

# Or use Netlify
npm run build
# Upload build folder to Netlify
```

---

### **Option 2: Use Already Deployed Contracts**

We can deploy the contracts for you! Here are the live contract addresses:

#### **Sepolia Testnet Deployment** *(will be populated after deployment)*
```
🪙 Carbon Credit Token: 0x...
🏪 Marketplace: 0x...
🔗 Oracle: 0x...
📋 ESG Registry: 0x...

🌐 Network: Sepolia (Chain ID: 11155111)
🔗 Explorer: https://sepolia.etherscan.io
```

---

### **Option 3: Local Development with Public Access**

Use **ngrok** to expose your local development server:

```bash
# Install ngrok
npm install -g ngrok

# Start your local hardhat node
cd backend
npx hardhat node

# In another terminal, start the server
node server.js

# In another terminal, start frontend
cd frontend
npm start

# Expose frontend publicly
ngrok http 3000
```

---

## 🧪 **Testing Features**

### **1. Wallet Connection**
- Install MetaMask browser extension
- Add Sepolia network to MetaMask:
  - Network Name: Sepolia Test Network
  - RPC URL: https://sepolia.infura.io/v3/YOUR_KEY
  - Chain ID: 11155111
  - Currency: ETH
  - Explorer: https://sepolia.etherscan.io

### **2. Token Import**
- Import carbon credit token to MetaMask:
  - Contract Address: `[FROM_DEPLOYMENT_OUTPUT]`
  - Symbol: ZCC
  - Decimals: 18

### **3. Test Tokenization Features**

#### **A. View Tokenized Credits**
```javascript
// Check your balance
const balance = await carbonCreditContract.balanceOf(yourAddress);
const balanceInTons = await carbonCreditContract.getCreditsInTons(yourAddress);
```

#### **B. Purchase Credits from Marketplace**
```javascript
// Purchase 1 ton of carbon credits
await marketplaceContract.purchaseCredits(listingId, ethers.parseUnits("1", 18), {
  value: ethers.parseEther("25") // 25 ETH per ton
});
```

#### **C. Retire Credits (Permanent Burn)**
```javascript
// Retire 1 ton for carbon offsetting
await carbonCreditContract.retireCredits(
  ethers.parseUnits("1", 18),
  "Testing carbon offsetting"
);
```

#### **D. View Oracle Attestations**
```javascript
// Check external registry linkage
const registryRecord = await oracleContract.getRegistryRecord(projectId);
// Returns: externalId, registryType, totalCredits, retiredCredits, etc.
```

### **4. Verify Anti-Double-Counting**
```javascript
// Try to issue more credits than external registry allows
const canIssue = await oracleContract.canIssueCredits(projectId, amount);
// Should return false if exceeding external registry limits
```

---

## 📱 **Frontend Features to Test**

### **Dashboard**
- ✅ Real-time carbon credit balance
- ✅ Portfolio value tracking
- ✅ Transaction history
- ✅ Market statistics

### **Marketplace**
- ✅ Browse tokenized carbon credits
- ✅ Purchase credits with ETH
- ✅ Create listings (if you own credits)
- ✅ View project details

### **Portfolio**
- ✅ Holdings overview
- ✅ **Scrollable transactions table** *(now fixed)*
- ✅ Retirement tracking
- ✅ Performance metrics

### **Web3 Integration**
- ✅ MetaMask connection
- ✅ Network switching
- ✅ Transaction signing
- ✅ Balance updates

---

## 🔗 **API Endpoints to Test**

### **Carbon Credits**
```bash
# Get marketplace listings
curl https://your-api.com/marketplace/listings

# Get project details
curl https://your-api.com/projects/1

# Get user dashboard data
curl -H "Authorization: Bearer YOUR_TOKEN" https://your-api.com/dashboard
```

### **Analytics**
```bash
# Market statistics
curl https://your-api.com/analytics/marketplace

# ESG leaderboard
curl https://your-api.com/esg/leaderboard
```

---

## 🛠 **Hardhat Network Configuration**

Add these networks to `hardhat.config.ts`:

```typescript
export default {
  networks: {
    sepolia: {
      url: process.env.RPC_URL || "https://sepolia.infura.io/v3/YOUR_KEY",
      accounts: [process.env.PRIVATE_KEY!],
      gasPrice: 20000000000 // 20 gwei
    },
    mumbai: {
      url: "https://rpc-mumbai.matic.today",
      accounts: [process.env.PRIVATE_KEY!],
      gasPrice: 20000000000
    },
    baseSepolia: {
      url: "https://sepolia.base.org",
      accounts: [process.env.PRIVATE_KEY!],
      gasPrice: 1000000000 // 1 gwei
    }
  }
};
```

---

## ✅ **Verification Checklist**

### **Smart Contract Verification**
- [ ] Contracts deployed successfully
- [ ] Oracle linked to external registry
- [ ] Test project registered and verified
- [ ] Initial credits issued and tokenized
- [ ] Marketplace listing created

### **Frontend Integration**
- [ ] MetaMask connects successfully
- [ ] Contract addresses configured
- [ ] Token balance displays correctly
- [ ] Transactions submit and confirm
- [ ] **Portfolio transactions scroll properly**

### **Anti-Double-Counting**
- [ ] Oracle prevents over-issuance
- [ ] Retirement burns tokens permanently
- [ ] External registry verification works
- [ ] Audit trail is complete

### **User Experience**
- [ ] Responsive design works on mobile
- [ ] Loading states are smooth
- [ ] Error handling is clear
- [ ] Transaction confirmations appear

---

## 🎯 **Test Scenarios**

### **Scenario 1: First-Time User**
1. Connect MetaMask wallet
2. Switch to Sepolia network
3. Get testnet ETH from faucet
4. Import carbon credit token
5. Purchase 1 ton of credits
6. View updated portfolio balance

### **Scenario 2: Credit Trading**
1. List owned credits for sale
2. Browse marketplace listings
3. Purchase credits from another user
4. Verify transaction history

### **Scenario 3: Carbon Offsetting**
1. Retire credits for offsetting
2. View retirement certificate
3. Verify credits burned permanently
4. Check updated total supply

### **Scenario 4: Oracle Integration**
1. View external registry linkage
2. Verify project authenticity
3. Check anti-double-counting
4. Test real-world attestations

---

## 🚀 **Production Deployment**

### **Mainnet Deployment** *(when ready)*
```bash
# Deploy to Ethereum mainnet
npx hardhat run scripts/deploy-testnet.js --network mainnet

# Deploy to Polygon
npx hardhat run scripts/deploy-testnet.js --network polygon

# Deploy to Base
npx hardhat run scripts/deploy-testnet.js --network base
```

### **Frontend Environment Variables**
```bash
# Production environment
REACT_APP_CARBON_CREDIT_ADDRESS=0x...
REACT_APP_MARKETPLACE_ADDRESS=0x...
REACT_APP_ORACLE_ADDRESS=0x...
REACT_APP_NETWORK_ID=1  # Mainnet
REACT_APP_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
```

---

## 💡 **Tips for Testing**

1. **Use Browser DevTools** - Monitor console for errors
2. **Check MetaMask Activity** - Verify transaction details
3. **Explore Contract on Etherscan** - View all transactions
4. **Test Edge Cases** - Try invalid inputs, insufficient funds
5. **Test Mobile Experience** - Ensure responsive design
6. **Monitor Gas Usage** - Optimize for cost efficiency

---

## 🆘 **Troubleshooting**

### **Common Issues:**

**"Transaction Reverted"**
- Check your ETH balance for gas fees
- Verify contract address is correct
- Ensure sufficient allowance for token transfers

**"MetaMask Connection Failed"**
- Refresh page and try again
- Check if MetaMask is unlocked
- Verify network settings

**"Portfolio Not Loading"**
- Check if contracts are deployed on current network
- Verify environment variables are set
- Check browser console for errors

**"Transactions Table Not Scrolling"**
- This has been fixed! Table now has `maxHeight: 400px` with `overflowY: auto`
- Clear browser cache if issue persists

---

## 📞 **Support**

If you encounter issues:
1. Check the browser console for error messages
2. Verify contract addresses match deployment output
3. Ensure you're on the correct network
4. Check that you have sufficient testnet ETH

**Your carbon credit tokenization system is ready for the world! 🌱**

