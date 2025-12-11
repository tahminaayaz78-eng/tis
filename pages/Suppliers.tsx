import React, { useState, useEffect } from 'react';
import { DB } from '../services/db';
import { Supplier } from '../types';
import { Card, Input, Button } from '../components/UI';
import { User, MapPin, Phone } from 'lucide-react';

export const Suppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [newSup, setNewSup] = useState({ supplierName: '', contact: '', address: '' });

  useEffect(() => {
    setSuppliers(DB.getSuppliers());
  }, []);

  const addSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSup.supplierName) return;
    DB.saveSupplier(newSup as Supplier);
    setSuppliers(DB.getSuppliers());
    setNewSup({ supplierName: '', contact: '', address: '' });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Suppliers</h2>

      <Card>
        <h3 className="font-bold mb-4 text-gray-400">ADD NEW SUPPLIER</h3>
        <form onSubmit={addSupplier} className="space-y-4">
          <Input label="Name" value={newSup.supplierName} onChange={(e: any) => setNewSup({...newSup, supplierName: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Contact" value={newSup.contact} onChange={(e: any) => setNewSup({...newSup, contact: e.target.value})} />
            <Input label="Address" value={newSup.address} onChange={(e: any) => setNewSup({...newSup, address: e.target.value})} />
          </div>
          <Button type="submit" variant="secondary" className="w-full">Save Supplier</Button>
        </form>
      </Card>

      <div className="grid gap-3">
        {suppliers.map(s => (
          <div key={s.supplierId} className="bg-app-surface p-4 rounded-lg border border-gray-800 flex flex-col gap-1">
            <div className="flex items-center gap-2 font-bold text-lg text-white">
              <User size={18} className="text-gray-500" /> {s.supplierName}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Phone size={14} /> {s.contact || 'No contact'}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <MapPin size={14} /> {s.address || 'No address'}
            </div>
          </div>
        ))}
        {suppliers.length === 0 && <div className="text-center text-gray-600">No suppliers saved.</div>}
      </div>
    </div>
  );
};
