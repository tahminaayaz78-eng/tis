import React, { useState, useEffect } from 'react';
import { DB } from '../services/db';
import { InventoryItem } from '../types';
import { Card, Button, Input, Select } from '../components/UI';
import { Truck, Save } from 'lucide-react';

export const Purchases = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [qty, setQty] = useState('');
  const [cost, setCost] = useState('');
  const [supplier, setSupplier] = useState('');
  const [msg, setMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  useEffect(() => {
    setItems(DB.getInventory());
  }, []);

  const handleStockIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !qty || !cost || !supplier) {
      setMsg({ type: 'error', text: 'All fields required' });
      return;
    }

    const item = items.find(i => i.itemId === selectedItem);
    if (!item) return;

    DB.processPurchase(item, Number(qty), Number(cost), supplier);
    
    setMsg({ type: 'success', text: `Added ${qty} ${item.weightVolume} of ${item.itemName}!` });
    setQty('');
    setCost('');
    setTimeout(() => setMsg(null), 3000);
  };

  // Pre-fill cost price when item selected
  useEffect(() => {
    const item = items.find(i => i.itemId === selectedItem);
    if (item) {
      setCost(item.purchasePrice.toString());
    }
  }, [selectedItem, items]);

  return (
    <div className="space-y-6">
       <div className="flex items-center gap-3">
         <div className="p-3 bg-gray-800 rounded-full"><Truck size={24} className="text-blue-400"/></div>
         <h2 className="text-2xl font-bold">Stock In</h2>
       </div>

       <Card className="p-6">
         <form onSubmit={handleStockIn} className="space-y-6">
           
           <div className="space-y-2">
             <label className="text-sm font-bold text-gray-400">SELECT PRODUCT</label>
             <select 
               value={selectedItem} 
               onChange={(e) => setSelectedItem(e.target.value)}
               className="w-full bg-black border border-gray-700 rounded-lg p-4 text-white text-lg focus:border-app-accent"
             >
               <option value="">-- Choose Item --</option>
               {items.map(i => (
                 <option key={i.itemId} value={i.itemId}>{i.itemName} ({i.stockLevel} in stock)</option>
               ))}
             </select>
           </div>

           <Input label="Supplier Name" value={supplier} onChange={(e: any) => setSupplier(e.target.value)} placeholder="e.g. Acme Corp" />

           <div className="grid grid-cols-2 gap-4">
             <Input label="Quantity" type="number" value={qty} onChange={(e: any) => setQty(e.target.value)} placeholder="0" />
             <Input label="Unit Cost ($)" type="number" value={cost} onChange={(e: any) => setCost(e.target.value)} placeholder="0.00" />
           </div>

           {msg && (
             <div className={`p-3 rounded-lg text-center font-bold ${msg.type === 'success' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
               {msg.text}
             </div>
           )}

           <Button type="submit" className="w-full h-14 text-lg bg-blue-600 hover:bg-blue-500">
             <Save size={20} />
             Log Purchase
           </Button>
         </form>
       </Card>

       <div className="text-center text-sm text-gray-500">
         <p>This will update stock levels and re-calculate average cost price.</p>
       </div>
    </div>
  );
};
