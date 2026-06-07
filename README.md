# Deriv Trading Bot

An automated trading bot for Deriv that analyzes market conditions and executes trades based on technical indicators.

## Features

- ✅ **Real-time Market Analysis** — Monitors price movements 24/7
- ✅ **Technical Indicators** — RSI, MACD, Moving Averages (EMA, SMA)
- ✅ **Automated Trading** — Execute trades based on strategy signals
- ✅ **Risk Management** — Position sizing, stop-loss, take-profit
- ✅ **Multiple Instruments** — Trade forex, indices, commodities
- ✅ **Detailed Logging** — Track all trades and analysis
- ✅ **WebSocket Connection** — Real-time price streaming from Deriv

## Installation

```bash
git clone https://github.com/Didimosh/Vinc.git
cd Vinc
npm install
```

## Setup

1. **Create Deriv Account** — Sign up at https://deriv.com
2. **Get API Credentials**
   - Go to Account Settings → Security & Limits → API
   - Create a new API token
   - Copy your App ID (if using custom app)

3. **Configure Environment**
   ```bash
   cp .env.example .env
   ```
   Fill in your credentials in `.env`

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## Trading Strategies

### Strategy 1: RSI Oversold/Overbought
- **Buy Signal**: RSI < 30 (oversold)
- **Sell Signal**: RSI > 70 (overbought)

### Strategy 2: MACD Crossover
- **Buy Signal**: MACD crosses above signal line
- **Sell Signal**: MACD crosses below signal line

### Strategy 3: Moving Average Cross
- **Buy Signal**: Fast EMA crosses above Slow EMA
- **Sell Signal**: Fast EMA crosses below Slow EMA

## Configuration

Edit `config/trading.js` to customize:
- Risk per trade (default: 2%)
- Max positions (default: 5)
- Indicators parameters
- Trade symbols

## Risk Disclaimer

⚠️ **WARNING**: Trading involves risk. This bot is for educational purposes. Always test in practice mode first. Start with small amounts. Never invest money you can't afford to lose.

## Support

For issues or questions, open an issue on GitHub.

## License

MIT
