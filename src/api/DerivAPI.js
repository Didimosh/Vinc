const WebSocket = require('ws');
const logger = require('../utils/logger');

class DerivAPI {
  constructor(options = {}) {
    this.appId = options.appId;
    this.apiToken = options.apiToken;
    this.url = 'wss://ws.derivws.com/websockets/v3';
    this.ws = null;
    this.messageId = 0;
    this.callbacks = new Map();
    this.connected = false;
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
          logger.info('✅ Connected to Deriv API');
          this.connected = true;
          this.authorize();
          resolve();
        });

        this.ws.on('message', (data) => {
          try {
            const message = JSON.parse(data);
            this.handleMessage(message);
          } catch (error) {
            logger.error('Error parsing message:', error);
          }
        });

        this.ws.on('close', () => {
          logger.warn('⚠️ Disconnected from Deriv API');
          this.connected = false;
        });

        this.ws.on('error', (error) => {
          logger.error('WebSocket error:', error);
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  authorize() {
    this.send({
      authorize: this.apiToken,
    });
  }

  send(request) {
    const msg = {
      ...request,
      req_id: ++this.messageId,
    };

    return new Promise((resolve, reject) => {
      this.callbacks.set(msg.req_id, { resolve, reject });
      this.ws.send(JSON.stringify(msg));
    });
  }

  handleMessage(message) {
    if (message.req_id && this.callbacks.has(message.req_id)) {
      const { resolve, reject } = this.callbacks.get(message.req_id);
      this.callbacks.delete(message.req_id);

      if (message.error) {
        reject(new Error(message.error.message));
      } else {
        resolve(message);
      }
    }
  }

  // Subscribe to ticks
  subscribeTicks(symbol) {
    return this.send({
      ticks: symbol,
    });
  }

  // Get candles
  getCandles(symbol, granularity = 60, count = 100) {
    return this.send({
      ticks_history: symbol,
      adjust_start_time: 1,
      count: count,
      end: 'latest',
      granularity: granularity,
      style: 'candles',
    });
  }

  // Get account balance
  getBalance() {
    return this.send({
      balance: 1,
    });
  }

  // Get open positions
  getOpenPositions() {
    return this.send({
      portfolio: 1,
    });
  }

  // Buy contract
  buyContract(proposal) {
    return this.send({
      buy: proposal.contract_id,
      price: proposal.ask_price,
    });
  }

  // Sell contract
  sellContract(contractId, price) {
    return this.send({
      sell: contractId,
      price: price,
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

module.exports = DerivAPI;
