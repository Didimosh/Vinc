// Basic usage example
const dotenv = require('dotenv');
const DerivBot = require('../src/bot/DerivBot');

dotenv.config();

// Example 1: Run bot in analysis mode (no actual trading)
async function runAnalysisOnly() {
  const bot = new DerivBot({
    appId: process.env.DERIV_APP_ID,
    apiToken: process.env.DERIV_API_KEY,
    tradingEnabled: false, // Analysis only
  });

  await bot.initialize();
  await bot.start();
}

// Example 2: Run bot with trading enabled
async function runWithTrading() {
  const bot = new DerivBot({
    appId: process.env.DERIV_APP_ID,
    apiToken: process.env.DERIV_API_KEY,
    tradingEnabled: true, // Enable trading
    riskPerTrade: 0.01, // 1% risk per trade
    maxPositions: 3, // Max 3 open positions
  });

  await bot.initialize();
  await bot.start();
}

// Run analysis mode by default
runAnalysisOnly().catch(console.error);
