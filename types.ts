export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL'
}

export enum OrderType {
  LIMIT = 'LIMIT',
  MARKET = 'MARKET'
}

export interface Ticker {
  symbol: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

export interface Order {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  amount: number;
  filled: number;
  timestamp: number;
  status: 'OPEN' | 'FILLED' | 'CANCELLED';
}

export interface Trade {
  id: string;
  price: number;
  amount: number;
  side: OrderSide;
  timestamp: number;
}

export interface OrderBookItem {
  price: number;
  amount: number;
  total: number; // Cumulative for depth visualization
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface UserWallet {
  USDT: number;
  BTC: number;
  ETH: number;
  SOL: number;
}