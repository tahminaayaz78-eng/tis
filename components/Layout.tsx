import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Truck, Menu } from 'lucide-react';

const NavItem = ({ to, icon: Icon, label }: any) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => 
      `flex flex-col items-center justify-center w-full py-3 gap-1 transition-colors ${isActive ? 'text-app-accent' : 'text-gray-500 hover:text-gray-300'}`
    }
  >
    <Icon size={24} />
    <span className="text-[10px] font-medium">{label}</span>
  </NavLink>
);

export const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col h-screen bg-app-bg text-app-text overflow-hidden font-sans">
      
      {/* Top Bar - Simplified */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800 bg-app-surface shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-app-accent flex items-center justify-center text-black font-bold text-lg">
            T
          </div>
          <h1 className="font-bold text-lg tracking-tight">Total Chemicals</h1>
        </div>
        <div className="text-xs text-app-textDim bg-gray-900 px-2 py-1 rounded">
          Offline Mode
        </div>
      </div>

      {/* Main Content Area - Scrollable */}
      <main className="flex-1 overflow-y-auto pb-24 p-4">
        <div className="max-w-4xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="h-16 bg-app-surface border-t border-gray-800 flex items-center justify-around px-2 fixed bottom-0 w-full z-20 md:max-w-4xl md:left-1/2 md:-translate-x-1/2">
        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
        <NavItem to="/inventory" icon={Package} label="Inventory" />
        
        {/* Floating Action Button Effect for POS */}
        <div className="relative -top-5">
           <NavLink to="/pos" className={({isActive}) => `
             w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-green-900/50 transition-transform active:scale-95 border-4 border-app-bg
             ${isActive ? 'bg-white text-app-accent' : 'bg-app-accent text-black'}
           `}>
             <ShoppingCart size={28} strokeWidth={2.5} />
           </NavLink>
        </div>

        <NavItem to="/purchases" icon={Truck} label="Purchases" />
        <NavItem to="/suppliers" icon={Menu} label="More" />
      </nav>
    </div>
  );
};