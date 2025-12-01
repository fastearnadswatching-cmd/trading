import React, { useMemo } from 'react';
import { OrderBookItem } from '../types';
import { COLORS } from '../constants';

interface OrderBookProps {
  asks: OrderBookItem[];
  bids: OrderBookItem[];
  currentPrice: number;
}

const OrderBook: React.FC<OrderBookProps> = ({ asks, bids, currentPrice }) => {
  
  // Calculate max total for depth bars
  const maxTotal = useMemo(() => {
    const maxAsk = Math.max(...asks.map(a => a.total));
    const maxBid = Math.max(...bids.map(b => b.total));
    return Math.max(maxAsk, maxBid);
  }, [asks, bids]);

  const renderRow = (item: OrderBookItem, type: 'ask' | 'bid') => {
    const widthPercent = (item.total / maxTotal) * 100;
    const color = type === 'ask' ? COLORS.sell : COLORS.buy;
    const bgFill = type === 'ask' ? 'rgba(246, 70, 93, 0.1)' : 'rgba(14, 203, 129, 0.1)';

    return (
      <div key={item.price} className="relative flex justify-between text-xs py-0.5 cursor-pointer hover:bg-gray-800">
        <div 
          className="absolute top-0 right-0 bottom-0 transition-all duration-300"
          style={{ width: `${widthPercent}%`, backgroundColor: bgFill }}
        />
        <span className="relative z-10 pl-2 font-mono" style={{ color: color }}>
          {item.price.toFixed(2)}
        </span>
        <span className="relative z-10 text-right text-gray-400 font-mono">
          {item.amount.toFixed(4)}
        </span>
        <span className="relative z-10 pr-2 text-right text-gray-500 font-mono hidden xl:block">
          {item.total.toFixed(2)}
        </span>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full overflow-hidden border-l border-b" style={{ borderColor: COLORS.border, backgroundColor: '#161a1e' }}>
      <div className="p-3 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-gray-300">Order Book</h3>
      </div>
      
      {/* Header */}
      <div className="flex justify-between text-xs text-gray-500 px-2 py-2">
        <span>Price(USDT)</span>
        <span>Amount</span>
        <span className="hidden xl:block">Total</span>
      </div>

      {/* Asks (Sell Orders) - Reversed to show lowest ask at bottom */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end pb-1">
        {asks.slice().reverse().map(ask => renderRow(ask, 'ask'))}
      </div>

      {/* Current Price Indicator */}
      <div className="py-2 px-3 flex items-center justify-center border-y border-gray-800 my-1 bg-gray-900">
        <span className={`text-xl font-bold font-mono ${Math.random() > 0.5 ? 'text-green-500' : 'text-red-500'}`}>
          {currentPrice.toFixed(2)}
        </span>
        <span className="text-xs text-gray-500 ml-2">≈ ${(currentPrice).toFixed(2)}</span>
      </div>

      {/* Bids (Buy Orders) */}
      <div className="flex-1 overflow-hidden pt-1">
        {bids.map(bid => renderRow(bid, 'bid'))}
      </div>
    </div>
  );
};

export default OrderBook;