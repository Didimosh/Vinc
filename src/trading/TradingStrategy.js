const logger = require('../utils/logger');
const TechnicalAnalyzer = require('../analysis/TechnicalAnalyzer');

class TradingStrategy {
  constructor(options = {}) {
    this.riskPerTrade = options.riskPerTrade || 0.02;
    this.maxPositions = options.maxPositions || 5;
    this.positions = new Map();
    this.tradeHistory = [];
  }

  // Evaluate trade opportunity
  evaluateTrade(analysis, accountBalance) {
    if (analysis.signal === 'HOLD' || analysis.confidence < 50) {
      return null;
    }

    // Check if we can take more positions
    if (this.positions.size >= this.maxPositions) {
      logger.warn(`Max positions (${this.maxPositions}) reached`);
      return null;
    }

    const riskAmount = accountBalance * this.riskPerTrade;
    const lastPrice = parseFloat(analysis.lastPrice);
    const atr = parseFloat(analysis.indicators.atr);

    // Calculate stop loss based on ATR
    const stopLossDistance = atr * 2;
    const takeProfitDistance = atr * 3;

    let trade = {
      symbol: analysis.symbol,
      signal: analysis.signal,
      confidence: analysis.confidence,
      entryPrice: lastPrice,
      quantity: Math.floor(riskAmount / stopLossDistance),
      riskAmount,
      stopLoss:
        analysis.signal === 'BUY'
          ? (lastPrice - stopLossDistance).toFixed(5)
          : (lastPrice + stopLossDistance).toFixed(5),
      takeProfit:
        analysis.signal === 'BUY'
          ? (lastPrice + takeProfitDistance).toFixed(5)
          : (lastPrice - takeProfitDistance).toFixed(5),
      timestamp: new Date(),
      indicators: analysis.indicators,
      signals: analysis.signals,
    };

    return trade;
  }

  // Execute trade
  executeTrade(trade, tradingAPI) {
    return new Promise(async (resolve, reject) => {
      try {
        logger.info(`📊 Executing ${trade.signal} trade for ${trade.symbol}`);
        logger.info(`Entry: ${trade.entryPrice}, SL: ${trade.stopLoss}, TP: ${trade.takeProfit}`);

        // Here you would place the actual trade via Deriv API
        // For now, we simulate it
        trade.id = `TRADE_${Date.now()}`;
        trade.status = 'OPEN';
        this.positions.set(trade.id, trade);

        logger.info(`✅ Trade ${trade.id} opened`);
        resolve(trade);
      } catch (error) {
        logger.error(`❌ Failed to execute trade: ${error.message}`);
        reject(error);
      }
    });
  }

  // Close position
  closePosition(tradeId, closePrice, reason) {
    if (!this.positions.has(tradeId)) {
      logger.warn(`Trade ${tradeId} not found`);
      return null;
    }

    const trade = this.positions.get(tradeId);
    const pnl = trade.signal === 'BUY' 
      ? (closePrice - trade.entryPrice) * trade.quantity
      : (trade.entryPrice - closePrice) * trade.quantity;

    trade.closePrice = closePrice;
    trade.pnl = pnl;
    trade.pnlPercent = ((pnl / trade.riskAmount) * 100).toFixed(2);
    trade.closeReason = reason;
    trade.status = 'CLOSED';
    trade.closedAt = new Date();

    this.positions.delete(tradeId);
    this.tradeHistory.push(trade);

    const color = pnl >= 0 ? '✅' : '❌';
    logger.info(`${color} Trade ${tradeId} closed: PnL ${pnl.toFixed(2)} (${trade.pnlPercent}%) - ${reason}`);

    return trade;
  }

  // Check for stop loss and take profit
  checkExitConditions(symbol, currentPrice) {
    const closedTrades = [];

    for (const [tradeId, trade] of this.positions.entries()) {
      if (trade.symbol !== symbol) continue;

      const currentPriceDec = parseFloat(currentPrice);
      const stopLossDec = parseFloat(trade.stopLoss);
      const takeProfitDec = parseFloat(trade.takeProfit);

      if (trade.signal === 'BUY') {
        if (currentPriceDec <= stopLossDec) {
          closedTrades.push(this.closePosition(tradeId, stopLossDec, 'STOP_LOSS'));
        } else if (currentPriceDec >= takeProfitDec) {
          closedTrades.push(this.closePosition(tradeId, takeProfitDec, 'TAKE_PROFIT'));
        }
      } else if (trade.signal === 'SELL') {
        if (currentPriceDec >= stopLossDec) {
          closedTrades.push(this.closePosition(tradeId, stopLossDec, 'STOP_LOSS'));
        } else if (currentPriceDec <= takeProfitDec) {
          closedTrades.push(this.closePosition(tradeId, takeProfitDec, 'TAKE_PROFIT'));
        }
      }
    }

    return closedTrades;
  }

  // Get trading statistics
  getStats() {
    const totalTrades = this.tradeHistory.length;
    const winningTrades = this.tradeHistory.filter((t) => t.pnl >= 0).length;
    const losingTrades = totalTrades - winningTrades;
    const totalPnL = this.tradeHistory.reduce((sum, t) => sum + t.pnl, 0);
    const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(2) : 0;

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      winRate: `${winRate}%`,
      totalPnL: totalPnL.toFixed(2),
      openPositions: this.positions.size,
    };
  }
}

module.exports = TradingStrategy;
