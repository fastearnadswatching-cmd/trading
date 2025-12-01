import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import OrderBook from './components/OrderBook';
import MarketChart from './components/MarketChart';
import TradeForm from './components/TradeForm';
import { 
  Ticker, UserWallet, Order, OrderSide, OrderType, 
  OrderBookItem, Candle, Trade 
} from './types';
import { 
  INITIAL_WALLET, AVAILABLE_PAIRS, MOCK_INITIAL_TICKERS 
} from './constants';
import { analyzeMarket } from './services/geminiService';
import { History, LayoutList, Wallet, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [currentPair, setCurrentPair] = useState(AVAILABLE_PAIRS[0]);
  const [ticker, setTicker] = useState<Ticker>(MOCK_INITIAL_TICKERS[currentPair.symbol]);
  const [wallet, setWallet] = useState<UserWallet>(INITIAL_WALLET);
  
  // Market Data State
  const [asks, setAsks] = useState<OrderBookItem[]>([]);
  const [bids, setBids] = useState<OrderBookItem[]>([]);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // Refs for simulation loop
  const priceRef = useRef(ticker.price);

  // --- Simulation Helpers ---
  
  // Generate initial random candles
  useEffect(() => {
    const now = Date.now();
    const initialCandles: Candle[] = [];
    let price = ticker.price;
    for (let i = 60; i > 0; i--) {
      const open = price;
      const change = (Math.random() - 0.5) * (price * 0.005);
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * (price * 0.002);
      const low = Math.min(open, close) - Math.random() * (price * 0.002);
      initialCandles.push({
        time: new Date(now - i * 60000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        open, high, low, close
      });
      price = close;
    }
    setCandles(initialCandles);
    priceRef.current = price;
  }, [currentPair]);

  // Generate Order Book based on current price
  const generateOrderBook = useCallback((centerPrice: number) => {
    const newAsks: OrderBookItem[] = [];
    const newBids: OrderBookItem[] = [];
    let totalAsk = 0;
    let totalBid = 0;

    for (let i = 1; i <= 15; i++) {
      const askPrice = centerPrice + (i * (centerPrice * 0.0005)) + (Math.random() * centerPrice * 0.0001);
      const askAmount = Math.random() * 2;
      totalAsk += askAmount;
      newAsks.push({ price: askPrice, amount: askAmount, total: totalAsk });

      const bidPrice = centerPrice - (i * (centerPrice * 0.0005)) - (Math.random() * centerPrice * 0.0001);
      const bidAmount = Math.random() * 2;
      totalBid += bidAmount;
      newBids.push({ price: bidPrice, amount: bidAmount, total: totalBid });
    }
    setAsks(newAsks);
    setBids(newBids);
  }, []);

  // Main Ticker Loop (Simulates Websocket)
  useEffect(() => {
    const interval = setInterval(() => {
      // Random walk price
      const volatility = 0.0005; // 0.05% move max per tick
      const change = (Math.random() - 0.5) * 2 * (priceRef.current * volatility);
      const newPrice = priceRef.current + change;
      priceRef.current = newPrice;

      // Update Ticker
      setTicker(prev => ({
        ...prev,
        price: newPrice,
        change24h: prev.change24h + (Math.random() - 0.5) * 0.1
      }));

      // Update Order Book
      generateOrderBook(newPrice);

      // Randomly add a trade
      if (Math.random() > 0.7) {
        const newTrade: Trade = {
          id: Math.random().toString(36).substr(2, 9),
          price: newPrice,
          amount: Math.random() * 0.5,
          side: Math.random() > 0.5 ? OrderSide.BUY : OrderSide.SELL,
          timestamp: Date.now()
        };
        setTrades(prev => [newTrade, ...prev].slice(0, 20));
      }

      // Update current candle or create new one (simplified logic: update last candle)
      setCandles(prev => {
        const last = prev[prev.length - 1];
        if (!last) return prev;
        
        const updatedLast = {
          ...last,
          close: newPrice,
          high: Math.max(last.high, newPrice),
          low: Math.min(last.low, newPrice)
        };
        return [...prev.slice(0, -1), updatedLast];
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [generateOrderBook]);


  // --- Actions ---

  const handlePlaceOrder = (side: OrderSide, price: number, amount: number) => {
    const totalCost = price * amount;
    
    // Simple Validation
    if (side === OrderSide.BUY && wallet.USDT < totalCost) {
      alert("Insufficient USDT Balance");
      return;
    }
    const assetKey = currentPair.base as keyof UserWallet;
    if (side === OrderSide.SELL && wallet[assetKey] < amount) {
      alert(`Insufficient ${currentPair.base} Balance`);
      return;
    }

    // Deduct Balance Immediately (Simulating Freeze)
    if (side === OrderSide.BUY) {
      setWallet(prev => ({ ...prev, USDT: prev.USDT - totalCost }));
    } else {
      setWallet(prev => ({ ...prev, [assetKey]: prev[assetKey] - amount }));
    }

    // Add Order
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      symbol: currentPair.symbol,
      side,
      type: OrderType.LIMIT,
      price,
      amount,
      filled: 0,
      timestamp: Date.now(),
      status: 'OPEN'
    };
    
    setOrders(prev => [newOrder, ...prev]);

    // Simulate Match (Immediate for demo if price crosses)
    // In a real app, the matching engine runs on the server
    setTimeout(() => {
        const isMatch = side === OrderSide.BUY ? price >= ticker.price : price <= ticker.price;
        if (isMatch) {
            newOrder.status = 'FILLED';
            setOrders(prev => prev.map(o => o.id === newOrder.id ? { ...o, status: 'FILLED', filled: amount } : o));
            
            // Credit matching asset
            if (side === OrderSide.BUY) {
                 setWallet(prev => ({ ...prev, [assetKey]: prev[assetKey] + amount }));
            } else {
                 setWallet(prev => ({ ...prev, USDT: prev.USDT + totalCost }));
            }
        }
    }, 2000);
  };

  const handleGeminiAnalysis = async () => {
    setIsAnalyzing(true);
    setAiResult(null);
    const result = await analyzeMarket(currentPair.symbol, ticker.price, candles);
    setAiResult(result);
    setIsAnalyzing(false);
  };

  // --- Render ---

  return (
    <div className="flex flex-col h-screen bg-[#0b0e11] text-[#eaecef] overflow-hidden">
      <Header wallet={wallet} />
      
      {/* Main Grid */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Col: Chart & Orders */}
        <div className="flex-1 flex flex-col min-w-0">
            {/* Ticker Bar */}
            <div className="bg-[#161a1e] border-b border-[#2b3139] px-4 py-2 flex items-center justify-between">
                <div>
                   <h2 className="text-xl font-bold flex items-center gap-2">
                       {currentPair.symbol} 
                       <span className={`text-xs px-1 rounded ${ticker.change24h >= 0 ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'}`}>
                           {ticker.change24h > 0 ? '+' : ''}{ticker.change24h.toFixed(2)}%
                       </span>
                   </h2>
                   <span className={`text-sm font-mono ${ticker.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                       {ticker.price.toFixed(2)}
                   </span>
                </div>
                <div className="hidden md:flex gap-8 text-xs">
                    <div>
                        <span className="block text-gray-500">24h High</span>
                        <span>{ticker.high24h.toFixed(2)}</span>
                    </div>
                    <div>
                        <span className="block text-gray-500">24h Low</span>
                        <span>{ticker.low24h.toFixed(2)}</span>
                    </div>
                    <div>
                        <span className="block text-gray-500">24h Vol({currentPair.base})</span>
                        <span>{ticker.volume24h.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Chart Area */}
            <div className="flex-1 min-h-[400px]">
                <MarketChart 
                    data={candles} 
                    symbol={currentPair.symbol} 
                    onAnalyze={handleGeminiAnalysis}
                    isAnalyzing={isAnalyzing}
                    analysisResult={aiResult}
                />
            </div>

            {/* Bottom Orders Panel */}
            <div className="h-[300px] bg-[#161a1e] border-t border-[#2b3139] flex flex-col">
                <div className="flex border-b border-[#2b3139]">
                    <button className="px-4 py-2 text-sm text-yellow-500 font-bold border-t-2 border-yellow-500 bg-[#2b3139]">Open Orders ({orders.filter(o => o.status === 'OPEN').length})</button>
                    <button className="px-4 py-2 text-sm text-gray-400 hover:text-white">Order History</button>
                    <button className="px-4 py-2 text-sm text-gray-400 hover:text-white">Trade History</button>
                </div>
                <div className="flex-1 overflow-auto p-0">
                    <table className="w-full text-xs text-left">
                        <thead className="text-gray-500 bg-[#1e2329] sticky top-0">
                            <tr>
                                <th className="p-2">Date</th>
                                <th className="p-2">Pair</th>
                                <th className="p-2">Type</th>
                                <th className="p-2">Side</th>
                                <th className="p-2">Price</th>
                                <th className="p-2">Amount</th>
                                <th className="p-2">Filled</th>
                                <th className="p-2">Total</th>
                                <th className="p-2">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="text-center py-10 text-gray-500">No open orders</td>
                                </tr>
                            ) : (
                                orders.map(order => (
                                    <tr key={order.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]">
                                        <td className="p-2 text-gray-400">{new Date(order.timestamp).toLocaleTimeString()}</td>
                                        <td className="p-2 font-bold">{order.symbol}</td>
                                        <td className="p-2">{order.type}</td>
                                        <td className={`p-2 font-bold ${order.side === OrderSide.BUY ? 'text-green-500' : 'text-red-500'}`}>{order.side}</td>
                                        <td className="p-2">{order.price.toFixed(2)}</td>
                                        <td className="p-2">{order.amount}</td>
                                        <td className="p-2">{order.filled}</td>
                                        <td className="p-2">{(order.price * order.amount).toFixed(2)}</td>
                                        <td className="p-2">
                                            <span className={`px-1 rounded ${order.status === 'FILLED' ? 'bg-green-900 text-green-400' : 'bg-yellow-900 text-yellow-400'}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        {/* Right Col: Order Book & Trade Form */}
        <div className="w-full md:w-[320px] lg:w-[350px] flex flex-col border-l border-[#2b3139]">
            
            {/* Order Book (Top Half) */}
            <div className="flex-1 min-h-[300px]">
                <OrderBook asks={asks} bids={bids} currentPrice={ticker.price} />
            </div>

            {/* Recent Trades (Middle Small) */}
            <div className="h-[200px] border-t border-[#2b3139] bg-[#161a1e] flex flex-col">
                <div className="px-3 py-2 text-sm font-semibold text-gray-300 border-b border-[#2b3139]">Market Trades</div>
                <div className="flex-1 overflow-hidden relative">
                    <div className="absolute inset-0 overflow-y-auto">
                        <table className="w-full text-xs">
                            <thead className="text-gray-500 sticky top-0 bg-[#161a1e]">
                                <tr>
                                    <th className="text-left pl-3 py-1">Price</th>
                                    <th className="text-right py-1">Amount</th>
                                    <th className="text-right pr-3 py-1">Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trades.map(trade => (
                                    <tr key={trade.id} className="hover:bg-[#2b3139]">
                                        <td className={`pl-3 py-0.5 font-mono ${trade.side === OrderSide.BUY ? 'text-green-500' : 'text-red-500'}`}>
                                            {trade.price.toFixed(2)}
                                        </td>
                                        <td className="text-right py-0.5 text-gray-300 font-mono">{trade.amount.toFixed(4)}</td>
                                        <td className="text-right pr-3 py-0.5 text-gray-500">{new Date(trade.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Trade Form (Bottom) */}
            <div className="h-auto">
                <TradeForm 
                    symbol={currentPair.symbol}
                    baseAsset={currentPair.base}
                    quoteAsset={currentPair.quote}
                    currentPrice={ticker.price}
                    wallet={wallet}
                    onPlaceOrder={handlePlaceOrder}
                />
            </div>
        </div>

      </div>
    </div>
  );
};

export default App;