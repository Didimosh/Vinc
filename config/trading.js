// Trading Configuration
module.exports = {
  // Trading symbols to monitor
  symbols: ['R_100', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'NZDUSD', 'USDCAD'],

  // Risk management
  riskPerTrade: 0.02, // 2% of account per trade
  maxPositions: 5, // Maximum concurrent positions
  maxDailyLoss: 0.10, // Stop trading if daily loss exceeds 10%

  // Technical Indicator Parameters
  indicators: {
    // RSI
    rsi: {
      period: 14,
      oversold: 30,
      overbought: 70,
    },

    // Moving Averages
    ema: {
      fast: 12,
      slow: 26,
    },

    // Bollinger Bands
    bollingerBands: {
      period: 20,
      stdDevMultiplier: 2,
    },

    // MACD
    macd: {
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
    },

    // ATR (Average True Range)
    atr: {
      period: 14,
    },
  },

  // Candle settings
  candleSize: 60, // in seconds (60 = 1 minute)
  checkInterval: 60000, // Check every 60 seconds

  // Stop Loss and Take Profit (multiplied by ATR)
  stopLossMultiplier: 2, // 2 x ATR
  takeProfitMultiplier: 3, // 3 x ATR

  // Trading hours (UTC)
  tradingHoursEnabled: false, // Enable/disable trading hours
  tradingHours: {
    start: 0, // 00:00 UTC
    end: 24, // 24:00 UTC
  },
};
