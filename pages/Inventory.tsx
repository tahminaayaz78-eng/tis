import React, { useState, useEffect } from 'react';
import { DB } from '../services/db';
import { InventoryItem, Dimension } from '../types';
import { Card, Button, Input, Select, Badge } from '../components/UI';
import { BarcodeScanner } from '../components/BarcodeScanner';
import { Search, Plus, Camera, X, Save, Edit3 } from 'lucide-react';

export const Inventory = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [dimensions, setDimensions] = useState<Dimension[]>([]);
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [scanMode, setScanMode] = useState<'form' | 'search'>('form');

  const [formData, setFormData] = useState<Partial<InventoryItem>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setItems(DB.getInventory());
    setDimensions(DB.getDimensions());
  };

  const filteredItems = items.filter(i => 
    i.itemName.toLowerCase().includes(search.toLowerCase()) || 
    i.barcode?.includes(search) ||
    i.itemId.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddNew = () => {
    setEditingItem(null);
    setFormData({
      itemId: `P${Math.floor(Math.random() * 10000)}`,
      stockLevel: 0,
      reorderLevel: 5,
      reorderStatus: 'No',
      weightVolume: '1kg'
    });
    setIsFormOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemName || !formData.purchasePrice || !formData.salePrice) return;
    
    DB.saveItem(formData as InventoryItem);
    setIsFormOpen(false);
    loadData();
  };

  const handleScanBarcode = (code: string) => {
    setShowScanner(false);
    if (scanMode === 'form') {
      setFormData({ ...formData, barcode: code });
    } else {
      setSearch(code);
    }
  };

  const openScannerForForm = () => {
    setScanMode('form');
    setShowScanner(true);
  };

  const openScannerForSearch = () => {
    setScanMode('search');
    setShowScanner(true);
  };

  const categories = dimensions.filter(d => d.type === 'Category').map(d => ({ label: d.value, value: d.value }));
  const brands = dimensions.filter(d => d.type === 'Brand').map(d => ({ label: d.value, value: d.value }));

  if (showScanner) {
    return <BarcodeScanner onScan={handleScanBarcode} onClose={() => setShowScanner(false)} />;
  }

  if (isFormOpen) {
    return (
      <div className="space-y-4 animate-in slide-in-from-bottom-5 duration-300">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{editingItem ? 'Edit Product' : 'Add New Product'}</h2>
          <Button variant="ghost" onClick={() => setIsFormOpen(false)}><X /></Button>
        </div>
        
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
             <Input label="Item ID" value={formData.itemId} disabled={true} className="opacity-50" />
             <div className="flex items-end gap-2">
                <Input label="Barcode" value={formData.barcode || ''} onChange={(e: any) => setFormData({...formData, barcode: e.target.value})} />
                <Button type="button" variant="primary" onClick={openScannerForForm} className="mb-0.5">
                  <Camera size={18}/>
                </Button>
             </div>
          </div>

          <Input label="Item Name" value={formData.itemName || ''} onChange={(e: any) => setFormData({...formData, itemName: e.target.value})} autoFocus />
          
          <div className="grid grid-cols-2 gap-4">
            <Select 
              label="Category" 
              value={formData.category} 
              onChange={(e: any) => setFormData({...formData, category: e.target.value})}
              options={[{label: 'Select...', value: ''}, ...categories]}
            />
             <Select 
              label="Brand" 
              value={formData.brand} 
              onChange={(e: any) => setFormData({...formData, brand: e.target.value})}
              options={[{label: 'Select...', value: ''}, ...brands]}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
             <Input label="Size/Vol" value={formData.weightVolume || ''} onChange={(e: any) => setFormData({...formData, weightVolume: e.target.value})} />
             <Input label="Stock" type="number" value={formData.stockLevel} onChange={(e: any) => setFormData({...formData, stockLevel: Number(e.target.value)})} />
             <Input label="Reorder Lvl" type="number" value={formData.reorderLevel} onChange={(e: any) => setFormData({...formData, reorderLevel: Number(e.target.value)})} />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <Input label="Buy Price ($)" type="number" value={formData.purchasePrice} onChange={(e: any) => setFormData({...formData, purchasePrice: Number(e.target.value)})} />
             <Input label="Sell Price ($)" type="number" value={formData.salePrice} onChange={(e: any) => setFormData({...formData, salePrice: Number(e.target.value)})} />
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full h-14 text-lg">
              <Save size={20} />
              Save Product
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="sticky top-0 bg-app-bg pt-2 pb-2 z-10 space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Inventory</h2>
          <Button onClick={handleAddNew} className="h-10 w-10 p-0 rounded-full"><Plus /></Button>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 text-gray-500" size={18} />
            <Input 
              placeholder="Search name, barcode, ID..." 
              value={search} 
              onChange={(e: any) => setSearch(e.target.value)} 
              className="pl-10"
            />
          </div>
          <Button variant="primary" onClick={openScannerForSearch} className="flex items-center gap-2 shrink-0">
            <Camera size={18} />
          </Button>
        </div>
      </div>

      <div className="grid gap-3">
        {filteredItems.map(item => (
          <Card key={item.itemId} onClick={() => handleEdit(item)} className="active:scale-[0.99] transition-transform cursor-pointer border-l-4 border-l-transparent hover:border-l-app-accent">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-bold text-lg">{item.itemName}</div>
                <div className="text-sm text-app-textDim">{item.brand} • {item.weightVolume}</div>
                <div className="text-xs font-mono text-gray-600 mt-1">{item.barcode || 'NO BARCODE'}</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-app-accent">${item.salePrice.toFixed(2)}</div>
                <div className="mt-1 flex justify-end">
                   <Badge color={item.reorderStatus === 'Yes' ? 'red' : 'green'}>
                     Stock: {item.stockLevel}
                   </Badge>
                </div>
              </div>
            </div>
          </Card>
        ))}
        {filteredItems.length === 0 && (
           <div className="text-center py-10 text-gray-500">No items found.</div>
        )}
      </div>
    </div>
  );
};
