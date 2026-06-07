const TechnicalAnalyzer = require('../src/analysis/TechnicalAnalyzer');

describe('TechnicalAnalyzer', () => {
  const prices = [100, 102, 101, 103, 105, 104, 106, 108, 107, 110, 112, 111, 115, 120, 118];

  test('calculateSMA should return correct moving average', () => {
    const sma = TechnicalAnalyzer.calculateSMA(prices, 5);
    expect(sma).toBeCloseTo(111, 1);
  });

  test('calculateEMA should return exponential moving average', () => {
    const ema = TechnicalAnalyzer.calculateEMA(prices, 5);
    expect(ema).toBeDefined();
    expect(typeof ema).toBe('number');
  });

  test('calculateRSI should return value between 0 and 100', () => {
    const rsi = TechnicalAnalyzer.calculateRSI(prices, 5);
    expect(rsi).toBeGreaterThanOrEqual(0);
    expect(rsi).toBeLessThanOrEqual(100);
  });

  test('calculateMACD should return MACD values', () => {
    const macd = TechnicalAnalyzer.calculateMACD(prices, 5, 10, 5);
    expect(macd).toBeDefined();
    expect(macd.macdLine).toBeDefined();
    expect(macd.ema12).toBeDefined();
    expect(macd.ema26).toBeDefined();
  });

  test('calculateBollingerBands should return upper, middle, lower', () => {
    const bb = TechnicalAnalyzer.calculateBollingerBands(prices, 5);
    expect(bb.upper).toBeGreaterThan(bb.middle);
    expect(bb.middle).toBeGreaterThan(bb.lower);
  });
});
