const logger = require('../utils/logger');

class TechnicalAnalyzer {
  constructor() {
    this.history = {};
  }

  // Simple Moving Average
  static calculateSMA(prices, period) {
    if (prices.length < period) return null;
    const sum = prices.slice(-period).reduce((a, b) => a + b, 0);
    return sum / period;
  }

  // Exponential Moving Average
  static calculateEMA(prices, period) {
    if (prices.length < period) return null;
    const k = 2 / (period + 1);
    let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;

    for (let i = period; i < prices.length; i++) {
      ema = prices[i] * k + ema * (1 - k);
    }
    return ema;
  }

  // Relative Strength Index
  static calculateRSI(prices, period = 14) {
    if (prices.length < period + 1) return null;

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const change = prices[prices.length - i] - prices[prices.length - i - 1];
      if (change > 0) {
        gains += change;
      } else {
        losses += Math.abs(change);
      }
    }

    const avgGain = gains / period;
    const avgLoss = losses / period;
    const rs = avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);

    return rsi;
  }

  // MACD (Moving Average Convergence Divergence)
  static calculateMACD(prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
    if (prices.length < slowPeriod) return null;

    const ema12 = this.calculateEMA(prices, fastPeriod);
    const ema26 = this.calculateEMA(prices, slowPeriod);

    if (!ema12 || !ema26) return null;

    const macdLine = ema12 - ema26;
    return { macdLine, ema12, ema26 };
  }

  // Bollinger Bands
  static calculateBollingerBands(prices, period = 20, stdDevMultiplier = 2) {
    if (prices.length < period) return null;

    const sma = this.calculateSMA(prices, period);
    const recentPrices = prices.slice(-period);

    const variance =
      recentPrices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
    const stdDev = Math.sqrt(variance);

    return {
      upper: sma + stdDev * stdDevMultiplier,
      middle: sma,
      lower: sma - stdDev * stdDevMultiplier,
    };
  }

  // ATR (Average True Range)
  static calculateATR(candles, period = 14) {
    if (candles.length < period) return null;

    let trueRanges = [];

    for (let i = 1; i < candles.length; i++) {
      const current = candles[i];
      const previous = candles[i - 1];

      const tr1 = current.high - current.low;
      const tr2 = Math.abs(current.high - previous.close);
      const tr3 = Math.abs(current.low - previous.close);

      const tr = Math.max(tr1, tr2, tr3);
      trueRanges.push(tr);
    }

    const atr = trueRanges.slice(-period).reduce((a, b) => a + b, 0) / period;
    return atr;
  }

  // Analyze candles and return signals
  static analyzeCandles(symbol, candles) {
    if (candles.length < 26) {
      return { signal: 'HOLD', confidence: 0, reason: 'Not enough data' };
    }

    const closes = candles.map((c) => c.close);

    // Calculate indicators
    const rsi = TechnicalAnalyzer.calculateRSI(closes, 14);
    const macd = TechnicalAnalyzer.calculateMACD(closes, 12, 26, 9);
    const ema12 = TechnicalAnalyzer.calculateEMA(closes, 12);
    const ema26 = TechnicalAnalyzer.calculateEMA(closes, 26);
    const bb = TechnicalAnalyzer.calculateBollingerBands(closes, 20);
    const atr = TechnicalAnalyzer.calculateATR(candles, 14);

    let signal = 'HOLD';
    let confidence = 0;
    let signals = [];

    // RSI signals
    if (rsi < 30) {
      signals.push('RSI_OVERSOLD');
      signal = 'BUY';
      confidence += 25;
    } else if (rsi > 70) {
      signals.push('RSI_OVERBOUGHT');
      signal = 'SELL';
      confidence += 25;
    }

    // EMA signals
    if (ema12 > ema26) {
      signals.push('EMA_BULLISH');
      if (signal === 'HOLD') signal = 'BUY';
      confidence += 25;
    } else if (ema12 < ema26) {
      signals.push('EMA_BEARISH');
      if (signal === 'HOLD') signal = 'SELL';
      confidence += 25;
    }

    // Bollinger Bands signals
    const lastClose = closes[closes.length - 1];
    if (lastClose < bb.lower) {
      signals.push('BB_OVERSOLD');
      if (signal === 'HOLD') signal = 'BUY';
      confidence += 15;
    } else if (lastClose > bb.upper) {
      signals.push('BB_OVERBOUGHT');
      if (signal === 'HOLD') signal = 'SELL';
      confidence += 15;
    }

    return {
      symbol,
      signal,
      confidence: Math.min(confidence, 100),
      indicators: {
        rsi: rsi.toFixed(2),
        macdLine: macd.macdLine.toFixed(6),
        ema12: ema12.toFixed(5),
        ema26: ema26.toFixed(5),
        bbUpper: bb.upper.toFixed(5),
        bbLower: bb.lower.toFixed(5),
        atr: atr.toFixed(5),
      },
      signals,
      lastPrice: lastClose.toFixed(5),
    };
  }
}

module.exports = TechnicalAnalyzer;
