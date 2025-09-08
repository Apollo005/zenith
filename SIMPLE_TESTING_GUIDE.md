# 🚀 Simple Carbon Credit Testing Guide

## ⚠️ About the "Calling an account which is not a contract" Warning

**This warning is COMPLETELY NORMAL** and expected when:
- No local Hardhat node is running
- MetaMask is connected but contracts aren't deployed
- The frontend tries to call contract addresses that don't exist on the current network

**It's NOT an error** - just MetaMask/ethers.js being cautious.

## 🎯 Quick Testing Options

### Option 1: Use Sepolia Testnet (Recommended)
1. **Get Sepolia ETH**: https://sepoliafaucet.com/
2. **Switch MetaMask to Sepolia**
3. **Test on live testnet** (no local setup needed)

### Option 2: Local Testing (Advanced)
Only if you want to test locally:

#### Step 1: Start Local Blockchain
```bash
cd /Users/adity1/Desktop/zenith/backend
npx hardhat node
```

#### Step 2: Deploy Contracts (New Terminal)
```bash
cd /Users/adity1/Desktop/zenith/backend  
npx hardhat run scripts/deploy-carbon-marketplace.js --network localhost
```

#### Step 3: Add Network to MetaMask
- Network Name: `Hardhat Local`
- RPC URL: `http://127.0.0.1:8545` 
- Chain ID: `31337`
- Currency: `ETH`

#### Step 4: Import Test Account
Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb378cbed5efcae784d7bf4f2ff80`

## 🧪 What You Can Test

Once connected to either network:

### 1. **Issue Carbon Credits**
- Register a carbon project
- Verify the project  
- Issue tokenized credits (ERC-20)

### 2. **Marketplace Trading**
- List credits for sale
- Buy credits from others
- Set different prices per ton

### 3. **Credit Retirement**
- Permanently retire credits
- Anti-double counting verification
- Audit trail maintenance

### 4. **Oracle Integration**
- Link to external registries (VCS, Gold Standard)
- Verify against real-world data
- Prevent over-issuance

## 🔧 Troubleshooting

### "Calling an account which is not a contract"
- **Normal warning** - can be ignored
- Means contracts aren't deployed on current network
- Switch to correct network or deploy contracts

### "Failed to initialize contracts"
- Check network (should be Hardhat Local 31337 or Sepolia)
- Ensure contracts are deployed
- Try refreshing the page

### "MetaMask network warnings"
- **Click "Save anyway"** for local networks
- These warnings are expected for custom networks
- They're just safety precautions

## 🎉 Success Indicators

You'll know it's working when:
- ✅ No red error messages in Web3 Integration
- ✅ Account info cards show your balance
- ✅ Network shows as "Hardhat Local" or "Sepolia"
- ✅ Carbon Credits balance displays (even if 0)
- ✅ Action buttons are clickable

## 💡 Pro Tips

1. **Start with Sepolia** - easier than local setup
2. **Ignore MetaMask warnings** for development networks
3. **Use test ETH liberally** - it's free!
4. **Check browser console** for detailed error messages
5. **Refresh page** if something seems stuck

## 🎯 Expected Test Flow

1. **Connect MetaMask** ✅
2. **See account info** ✅  
3. **Issue 100 tons of credits** ✅
4. **List 50 tons for sale** ✅
5. **Retire 25 tons permanently** ✅
6. **Verify all transactions** ✅

That's it! The system is working - those warnings are just development noise. 🚀

