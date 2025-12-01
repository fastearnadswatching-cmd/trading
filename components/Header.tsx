import React from 'react';
import { UserWallet } from '../types';
import { COLORS } from '../constants';
import { LayoutDashboard, Wallet, User, Bell } from 'lucide-react';

interface HeaderProps {
  wallet: UserWallet;
}

const Header: React.FC<HeaderProps> = ({ wallet }) => {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b" style={{ backgroundColor: '#181a20', borderColor: COLORS.border }}>
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 flex items-center justify-center rounded bg-yellow-400">
             <LayoutDashboard className="text-black w-5 h-5" />
           </div>
           <span className="text-xl font-bold tracking-tight text-white">BitScale</span>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
          <a href="#" className="text-white hover:text-yellow-400 transition-colors">Markets</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Trade</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Derivatives</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Earn</a>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center gap-4 text-xs mr-4">
            <div className="flex flex-col items-end">
                <span className="text-gray-400">Est. Portfolio Value</span>
                <span className="text-white font-mono font-medium">
                    {wallet.USDT.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-gray-500">USDT</span>
                </span>
            </div>
        </div>
        
        <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-gray-800 rounded-full transition-colors relative">
                <Bell size={18} className="text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                <Wallet size={18} className="text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                <User size={18} className="text-gray-400" />
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;