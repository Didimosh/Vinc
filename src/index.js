const dotenv = require('dotenv');
const DerivBot = require('./bot/DerivBot');
const logger = require('./utils/logger');

dotenv.config();

const main = async () => {
  try {
    logger.info('🤖 Starting Deriv Trading Bot...');

    const bot = new DerivBot({
      appId: process.env.DERIV_APP_ID,
      apiToken: process.env.DERIV_API_KEY,
      tradingEnabled: process.env.TRADING_ENABLED === 'true',
      riskPerTrade: parseFloat(process.env.RISK_PER_TRADE || 0.02),
      maxPositions: parseInt(process.env.MAX_POSITIONS || 5),
    });

    await bot.initialize();
    await bot.start();

    // Graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('⛔ Shutting down bot...');
      await bot.stop();
      process.exit(0);
    });
  } catch (error) {
    logger.error('Fatal error:', error);
    process.exit(1);
  }
};

main();
