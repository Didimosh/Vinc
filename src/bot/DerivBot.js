const DerivAPI = require('../api/DerivAPI');
const TechnicalAnalyzer = require('../analysis/TechnicalAnalyzer');
const TradingStrategy = require('../trading/TradingStrategy');
const logger = require('../utils/logger');

class DerivBot {
  constructor(options = {}) {
    this.appId = options.appId;
    this.apiToken = options.apiToken;
    this.tradingEnabled = options.tradingEnabled || false;
    this.riskPerTrade = options.riskPerTrade || 0.02;
    this.maxPositions = options.maxPositions || 5;
    this.checkInterval = parseInt(process.env.CHECK_INTERVAL || 60000);
    this.candleSize = parseInt(process.env.CANDLE_SIZE || 60);

    this.api = new DerivAPI({
      appId: this.appId,
      apiToken: this.apiToken,
    });

    this.strategy = new TradingStrategy({
      riskPerTrade: this.riskPerTrade,
      maxPositions: this.maxPositions,
    });

    this.symbols = ['R_100', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD'];
    this.running = false;
    this.accountBalance = 0;
  }

  async initialize() {
    try {
      logger.info('🔧 Initializing Deriv Bot...');
      await this.api.connect();
      logger.info('✅ Bot initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize bot:', error);
      throw error;
    }
  }

  async start() {
    this.running = true;
    logger.info('🚀 Bot started');
    logger.info(`Trading Mode: ${this.tradingEnabled ? '✅ ENABLED' : '⛔ DISABLED (Analysis Only)'}`);

    // Get initial balance
    try {
      const balanceData = await this.api.getBalance();
      this.accountBalance = balanceData.balance.balance || 0;
      logger.info(`💰 Account Balance: ${this.accountBalance.toFixed(2)}`);
    } catch (error) {
      logger.warn('Could not fetch balance:', error.message);
    }

    // Start main analysis loop
    this.mainLoop();
  }

  async mainLoop() {
    while (this.running) {
      try {
        for (const symbol of this.symbols) {
          await this.analyzeSymbol(symbol);
        }
      } catch (error) {
        logger.error('Error in main loop:', error.message);
      }

      // Wait before next analysis
      await new Promise((resolve) => setTimeout(resolve, this.checkInterval));
    }
  }

  async analyzeSymbol(symbol) {
    try {
      // Get candles
      const candlesData = await this.api.getCandles(symbol, this.candleSize, 100);

      if (!candlesData.candles || candlesData.candles.length === 0) {
        logger.warn(`No candle data for ${symbol}`);
        return;
      }

      // Convert to candle format
      const candles = candlesData.candles.map((c) => ({
        open: c.o,
        high: c.h,
        low: c.l,
        close: c.c,
        tick_count: c.t,
      }));

      // Analyze
      const analysis = TechnicalAnalyzer.analyzeCandles(symbol, candles);

      // Log analysis
      if (analysis.signal !== 'HOLD') {
        logger.info(`📈 ${symbol}: ${analysis.signal} (Confidence: ${analysis.confidence}%)`);
        logger.debug(`   RSI: ${analysis.indicators.rsi}, EMA12: ${analysis.indicators.ema12}, EMA26: ${analysis.indicators.ema26}`);
        logger.debug(`   Signals: ${analysis.signals.join(', ')}`);
      }

      // Check exit conditions for open positions
      this.strategy.checkExitConditions(symbol, analysis.lastPrice);

      // Execute trade if conditions met
      if (this.tradingEnabled && analysis.signal !== 'HOLD') {
        const trade = this.strategy.evaluateTrade(analysis, this.accountBalance);
        if (trade) {
          await this.strategy.executeTrade(trade, this.api);
        }
      }
    } catch (error) {
      logger.error(`Error analyzing ${symbol}:`, error.message);
    }
  }

  async stop() {
    this.running = false;
    this.api.disconnect();
    logger.info('👋 Bot stopped');

    // Print statistics
    const stats = this.strategy.getStats();
    logger.info('📊 Trading Statistics:');
    logger.info(`   Total Trades: ${stats.totalTrades}`);
    logger.info(`   Winning Trades: ${stats.winningTrades}`);
    logger.info(`   Win Rate: ${stats.winRate}`);
    logger.info(`   Total P&L: ${stats.totalPnL}`);
  }
}

module.exports = DerivBot;
