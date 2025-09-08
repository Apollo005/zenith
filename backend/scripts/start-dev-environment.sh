#!/bin/bash

# Kill any existing processes
echo "🧹 Cleaning up existing processes..."
pkill -f "hardhat node" 2>/dev/null
pkill -f "node server.js" 2>/dev/null
sleep 2

# Start Hardhat node in background
echo "🚀 Starting Hardhat local node..."
cd "$(dirname "$0")/.."
npx hardhat node --hostname 127.0.0.1 --port 8545 &
HARDHAT_PID=$!

# Wait for node to start
echo "⏳ Waiting for node to initialize..."
sleep 8

# Deploy contracts
echo "📄 Deploying contracts to local network..."
npx hardhat run scripts/deploy-carbon-marketplace.js --network localhost

if [ $? -eq 0 ]; then
    echo "✅ Contracts deployed successfully!"
    echo ""
    echo "🎯 READY TO TEST!"
    echo "===================="
    echo "• Frontend: http://localhost:3000"
    echo "• Blockchain: http://127.0.0.1:8545 (Chain ID: 31337)"
    echo "• Test Account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
    echo "• Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
    echo ""
    echo "🔧 MetaMask Setup:"
    echo "1. Add Network: localhost:8545, Chain ID: 31337"
    echo "2. Import the test account using the private key above"
    echo "3. Go to Web3 Integration page and connect!"
    echo ""
    
    # Start backend server
    echo "🌐 Starting backend server..."
    node server.js
else
    echo "❌ Contract deployment failed!"
    kill $HARDHAT_PID 2>/dev/null
    exit 1
fi

# Cleanup on exit
trap "echo '🛑 Shutting down...'; kill $HARDHAT_PID 2>/dev/null; exit 0" INT TERM
wait

