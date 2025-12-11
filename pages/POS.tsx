import React, { useState, useRef, useEffect } from 'react';
import { DB } from '../services/db';
import { InventoryItem, CartItem } from '../types';
import { Card, Button, Input } from '../components/UI';
import { BarcodeScanner } from '../components/BarcodeScanner';
import { Camera, Trash2, Plus, Minus, CheckCircle } from 'lucide-react';

export const POS = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [scanInput, setScanInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInventory(DB.getInventory());
    inputRef.current?.focus();
  }, []);

  const addToCart = (item: InventoryItem) => {
    if (item.stockLevel <= 0) {
      setError(`"${item.itemName}" is out of stock!`);
      setTimeout(() => setError(null), 3000);
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.itemId === item.itemId);
      if (existing) {
        if (existing.quantity + 1 > item.stockLevel) {
           setError("Not enough stock!");
           setTimeout(() => setError(null), 2000);
           return prev;
        }
        return prev.map(i => i.itemId === item.itemId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput) return;
    processBarcode(scanInput);
  };

  const processBarcode = (code: string) => {
    const item = inventory.find(i => i.barcode === code || i.itemId === code);
    
    if (item) {
      addToCart(item);
      setScanInput('');
      setError(null);
    } else {
      setError('Item not found!');
      setTimeout(() => setError(null), 2000);
      setScanInput('');
    }
  };

  const handleCameraScan = (code: string) => {
    setShowScanner(false);
    processBarcode(code);
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.itemId === id) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        
        const invItem = inventory.find(i => i.itemId === id);
        if (invItem && newQty > invItem.stockLevel) {
            setError("Max stock reached");
            setTimeout(() => setError(null), 1000);
            return item;
        }

        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(i => i.itemId !== id));
  };

  const handleCompleteSale = () => {
    if (cart.length === 0) return;
    
    DB.processSale(cart.map(c => ({ item: c, qty: c.quantity })));
    setSuccess(true);
    setCart([]);
    setInventory(DB.getInventory());
    setTimeout(() => setSuccess(false), 3000);
    inputRef.current?.focus();
  };

  const total = cart.reduce((sum, item) => sum + (item.salePrice * item.quantity), 0);

  if (showScanner) {
    return <BarcodeScanner onScan={handleCameraScan} onClose={() => setShowScanner(false)} />;
  }

  if (success) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4 animate-in zoom-in duration-300">
        <CheckCircle size={80} className="text-app-accent" />
        <h2 className="text-3xl font-bold text-white">Sale Completed!</h2>
        <Button onClick={() => setSuccess(false)}>Start New Sale</Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="bg-app-surface p-4 rounded-xl shadow-lg border border-gray-800 shrink-0">
        <form onSubmit={handleScan} className="flex gap-2">
           <div className="relative flex-1">
             <input 
               ref={inputRef}
               value={scanInput}
               onChange={(e) => setScanInput(e.target.value)}
               placeholder="Enter barcode or ID..." 
               className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-app-accent focus:outline-none"
               autoFocus
             />
           </div>
           <Button type="submit" variant="secondary">Add</Button>
           <Button 
             type="button" 
             variant="primary" 
             onClick={() => setShowScanner(true)}
             className="flex items-center gap-2"
           >
             <Camera size={20} />
             Scan
           </Button>
        </form>
        {error && <div className="text-app-danger font-bold text-center mt-2 animate-pulse">{error}</div>}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {cart.length === 0 ? (
          <div className="text-center text-gray-600 mt-20">
            <p className="text-lg">Cart is empty</p>
            <p className="text-sm">Scan items or tap the camera button</p>
          </div>
        ) : (
          cart.map(item => (
            <Card key={item.itemId} className="flex justify-between items-center py-3">
              <div className="flex-1">
                <div className="font-bold">{item.itemName}</div>
                <div className="text-sm text-app-accent">${item.salePrice.toFixed(2)} x {item.quantity}</div>
              </div>
              <div className="flex items-center gap-3">
                 <div className="flex items-center gap-1 bg-black rounded-lg p-1">
                    <button onClick={() => updateQty(item.itemId, -1)} className="p-2 hover:text-white text-gray-400"><Minus size={16}/></button>
                    <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                    <button onClick={() => updateQty(item.itemId, 1)} className="p-2 hover:text-white text-gray-400"><Plus size={16}/></button>
                 </div>
                 <button onClick={() => removeItem(item.itemId)} className="text-gray-500 hover:text-app-danger p-2"><Trash2 size={20} /></button>
              </div>
            </Card>
          ))
        )}
      </div>

      <div className="bg-app-surface p-4 rounded-t-2xl border-t border-gray-800 shrink-0 -mx-4 -mb-4 md:mx-0 md:mb-0 md:rounded-2xl">
         <div className="flex justify-between items-end mb-4">
           <span className="text-gray-400 font-medium">Total Bill</span>
           <span className="text-4xl font-bold text-white">${total.toFixed(2)}</span>
         </div>
         <Button 
           variant="primary" 
           className="w-full h-16 text-xl" 
           onClick={handleCompleteSale}
           disabled={cart.length === 0}
         >
           COMPLETE SALE
         </Button>
      </div>
    </div>
  );
};
