import React, { useState } from 'react';
import { UserWallet, OrderSide } from '../types';
import { COLORS } from '../constants';

interface TradeFormProps {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  currentPrice: number;
  wallet: UserWallet;
  onPlaceOrder: (side: OrderSide, price: number, amount: number) => void;
}

const TradeForm: React.FC<TradeFormProps> = ({ 
  symbol, baseAsset, quoteAsset, currentPrice, wallet, onPlaceOrder 
}) => {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [price, setPrice] = useState<string>(currentPrice.toString());
  const [amount, setAmount] = useState<string>('');

  // Updates price if market moves (optional UX choice, kept static for limit order feel)
  // useEffect(() => { setPrice(currentPrice.toString()) }, [currentPrice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !price) return;
    onPlaceOrder(
      activeTab === 'buy' ? OrderSide.BUY : OrderSide.SELL,
      parseFloat(price),
      parseFloat(amount)
    );
    setAmount('');
  };

  const maxBuy = wallet[quoteAsset as keyof UserWallet] / parseFloat(price || '1');
  const maxSell = wallet[baseAsset as keyof UserWallet];

  return (
    <div className="h-full p-4 bg-[#161a1e] border-l border-t" style={{ borderColor: COLORS.border }}>
      
      <div className="flex gap-4 mb-4">
        <button 
          className={`flex-1 py-2 text-sm font-bold rounded ${activeTab === 'buy' ? 'bg-green-500 text-white' : 'bg-gray-800 text-gray-400'}`}
          onClick={() => setActiveTab('buy')}
        >
          Buy {baseAsset}
        </button>
        <button 
          className={`flex-1 py-2 text-sm font-bold rounded ${activeTab === 'sell' ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400'}`}
          onClick={() => setActiveTab('sell')}
        >
          Sell {baseAsset}
        </button>
      </div>

      <div className="flex gap-2 text-xs font-semibold text-gray-500 mb-4">
        <span className="text-gray-300">Limit</span>
        <span className="hover:text-yellow-400 cursor-pointer">Market</span>
        <span className="hover:text-yellow-400 cursor-pointer">Stop-Limit</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Price Input */}
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Price ({quoteAsset})</label>
          <div className="flex bg-[#2b3139] rounded overflow-hidden border border-transparent focus-within:border-yellow-500">
            <input 
              type="number" 
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-transparent text-white text-sm p-2 outline-none text-right font-mono"
            />
            <span className="flex items-center px-2 text-xs text-gray-400 bg-gray-800">{quoteAsset}</span>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Amount ({baseAsset})</label>
          <div className="flex bg-[#2b3139] rounded overflow-hidden border border-transparent focus-within:border-yellow-500">
            <input 
              type="number" 
              step="0.0001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-transparent text-white text-sm p-2 outline-none text-right font-mono"
              placeholder="0.00"
            />
            <span className="flex items-center px-2 text-xs text-gray-400 bg-gray-800">{baseAsset}</span>
          </div>
        </div>

        {/* Slider Mock */}
        <div className="pt-2 pb-4">
           <input type="range" className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
        </div>

        {/* Balance Display */}
        <div className="flex justify-between text-xs text-gray-400">
          <span>Avail:</span>
          <span className="text-white font-mono">
             {activeTab === 'buy' 
                ? `${wallet[quoteAsset as keyof UserWallet]?.toFixed(2)} ${quoteAsset}`
                : `${wallet[baseAsset as keyof UserWallet]?.toFixed(4)} ${baseAsset}`
             }
          </span>
        </div>

        <button 
          type="submit"
          className={`w-full py-3 rounded font-bold text-sm transition-opacity hover:opacity-90 ${
            activeTab === 'buy' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}
        >
          {activeTab === 'buy' ? `Buy ${baseAsset}` : `Sell ${baseAsset}`}
        </button>

      </form>
    </div>
  );
};

export default TradeForm;