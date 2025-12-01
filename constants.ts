import { Ticker, UserWallet } from './types';

export const INITIAL_WALLET: UserWallet = {
  USDT: 10000.00,
  BTC: 0.05,
  ETH: 1.2,
  SOL: 15.5
};

export const AVAILABLE_PAIRS = [
  { symbol: 'BTCUSDT', base: 'BTC', quote: 'USDT' },
  { symbol: 'ETHUSDT', base: 'ETH', quote: 'USDT' },
  { symbol: 'SOLUSDT', base: 'SOL', quote: 'USDT' },
];

export const MOCK_INITIAL_TICKERS: Record<string, Ticker> = {
  'BTCUSDT': { symbol: 'BTCUSDT', price: 64230.50, change24h: 2.45, high24h: 65100.00, low24h: 63500.00, volume24h: 45200.55 },
  'ETHUSDT': { symbol: 'ETHUSDT', price: 3450.20, change24h: -1.20, high24h: 3550.00, low24h: 3400.00, volume24h: 250000.12 },
  'SOLUSDT': { symbol: 'SOLUSDT', price: 145.80, change24h: 5.60, high24h: 148.00, low24h: 138.00, volume24h: 1200000.00 },
};

// Colors matching standard crypto exchange themes
export const COLORS = {
  buy: '#0ecb81', // Green
  sell: '#f6465d', // Red
  textPrimary: '#eaecef',
  textSecondary: '#848e9c',
  bgDark: '#0b0e11',
  bgCard: '#1e2329',
  border: '#2b3139',
  primary: '#FCD535', // Binance Yellow
};