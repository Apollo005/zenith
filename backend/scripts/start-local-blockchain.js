#!/usr/bin/env node

const { spawn } = require('child_process');
const { ethers } = require('hardhat');

console.log('🚀 Starting Local Blockchain for Carbon Credit Testing...\n');

// Start Hardhat node
console.log('📡 Starting Hardhat node on localhost:8545...');
const hardhatNode = spawn('npx', ['hardhat', 'node'], {
    stdio: 'inherit',
    cwd: __dirname + '/..'
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    hardhatNode.kill('SIGINT');
    process.exit(0);
});

process.on('SIGTERM', () => {
    hardhatNode.kill('SIGTERM');
    process.exit(0);
});

hardhatNode.on('close', (code) => {
    console.log(`\n📡 Hardhat node exited with code ${code}`);
    process.exit(code);
});

console.log('\n✅ Hardhat node starting...');
console.log('📋 To deploy contracts, run in another terminal:');
console.log('   npx hardhat run scripts/deploy-carbon-marketplace.js --network localhost');
console.log('\n🌐 MetaMask Connection:');
console.log('   Network Name: Hardhat Local');
console.log('   RPC URL: http://127.0.0.1:8545');
console.log('   Chain ID: 31337');
console.log('   Currency: ETH');
console.log('\n💡 Use Ctrl+C to stop\n');

