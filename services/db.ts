import { InventoryItem, SalesLog, PurchaseLog, Supplier, Dimension } from '../types';

// Keys for LocalStorage
const KEYS = {
  INVENTORY: 'tc_inventory',
  SALES: 'tc_sales',
  PURCHASES: 'tc_purchases',
  SUPPLIERS: 'tc_suppliers',
  DIMENSIONS: 'tc_dimensions',
};

// Seed Data
const SEED_INVENTORY: InventoryItem[] = [
  { itemId: 'P001', itemName: 'Bleach Regular', brand: 'Total Chemicals', category: 'Cleaning', weightVolume: '1L', purchasePrice: 1.50, salePrice: 2.50, stockLevel: 50, reorderLevel: 10, reorderStatus: 'No', barcode: '111111' },
  { itemId: 'P002', itemName: 'Detergent Powder', brand: 'Surf Excel', category: 'Laundry', weightVolume: '500g', purchasePrice: 3.00, salePrice: 4.50, stockLevel: 5, reorderLevel: 20, reorderStatus: 'Yes', barcode: '222222' },
  { itemId: 'P003', itemName: 'Dish Soap', brand: 'Vim', category: 'Kitchen', weightVolume: '250ml', purchasePrice: 0.80, salePrice: 1.20, stockLevel: 100, reorderLevel: 15, reorderStatus: 'No', barcode: '333333' },
];

const SEED_DIMENSIONS: Dimension[] = [
  { id: 1, type: 'Category', value: 'Cleaning' },
  { id: 2, type: 'Category', value: 'Laundry' },
  { id: 3, type: 'Category', value: 'Kitchen' },
  { id: 4, type: 'Brand', value: 'Total Chemicals' },
  { id: 5, type: 'Brand', value: 'Surf Excel' },
];

// Helper to get data
const get = <T>(key: string, seed: T[] = []): T[] => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(data);
};

// Helper to set data
const set = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const DB = {
  // Inventory
  getInventory: (): InventoryItem[] => get<InventoryItem>(KEYS.INVENTORY, SEED_INVENTORY),
  saveItem: (item: InventoryItem) => {
    const items = get<InventoryItem>(KEYS.INVENTORY, SEED_INVENTORY);
    const index = items.findIndex(i => i.itemId === item.itemId);
    
    // Auto calculate reorder status
    item.reorderStatus = item.stockLevel <= item.reorderLevel ? 'Yes' : 'No';

    if (index >= 0) {
      items[index] = item;
    } else {
      items.push(item);
    }
    set(KEYS.INVENTORY, items);
  },
  
  // Sales
  getSales: (): SalesLog[] => get<SalesLog>(KEYS.SALES, []),
  processSale: (cartItems: { item: InventoryItem; qty: number }[]) => {
    const sales = get<SalesLog>(KEYS.SALES, []);
    const inventory = get<InventoryItem>(KEYS.INVENTORY, SEED_INVENTORY);
    const transactionId = `TXN-${Date.now()}`;
    const date = Date.now();

    cartItems.forEach(cartItem => {
      // 1. Add Log
      const log: SalesLog = {
        logId: Date.now() + Math.random(),
        transactionId,
        date,
        itemId: cartItem.item.itemId,
        itemName: cartItem.item.itemName,
        quantitySold: cartItem.qty,
        salePrice: cartItem.item.salePrice,
        totalAmount: cartItem.qty * cartItem.item.salePrice,
      };
      sales.push(log);

      // 2. Update Stock
      const invIndex = inventory.findIndex(i => i.itemId === cartItem.item.itemId);
      if (invIndex >= 0) {
        inventory[invIndex].stockLevel -= cartItem.qty;
        // Recalc reorder status
        inventory[invIndex].reorderStatus = 
          inventory[invIndex].stockLevel <= inventory[invIndex].reorderLevel ? 'Yes' : 'No';
      }
    });

    set(KEYS.SALES, sales);
    set(KEYS.INVENTORY, inventory);
  },

  // Purchases
  getPurchases: (): PurchaseLog[] => get<PurchaseLog>(KEYS.PURCHASES, []),
  processPurchase: (item: InventoryItem, qty: number, costPrice: number, supplier: string) => {
    const purchases = get<PurchaseLog>(KEYS.PURCHASES, []);
    const inventory = get<InventoryItem>(KEYS.INVENTORY, SEED_INVENTORY);
    const date = Date.now();
    const purchaseId = `PUR-${Date.now()}`;

    // 1. Add Log
    const log: PurchaseLog = {
      logId: Date.now() + Math.random(),
      purchaseId,
      date,
      supplierName: supplier,
      itemId: item.itemId,
      itemName: item.itemName,
      quantityPurchased: qty,
      purchasePrice: costPrice,
      totalCost: qty * costPrice,
    };
    purchases.push(log);

    // 2. Update Stock & Cost Price
    const invIndex = inventory.findIndex(i => i.itemId === item.itemId);
    if (invIndex >= 0) {
      inventory[invIndex].stockLevel += qty;
      inventory[invIndex].purchasePrice = costPrice; // Update latest cost
       // Recalc reorder status
       inventory[invIndex].reorderStatus = 
       inventory[invIndex].stockLevel <= inventory[invIndex].reorderLevel ? 'Yes' : 'No';
    }

    set(KEYS.PURCHASES, purchases);
    set(KEYS.INVENTORY, inventory);
  },

  // Dimensions & Suppliers
  getDimensions: (): Dimension[] => get<Dimension>(KEYS.DIMENSIONS, SEED_DIMENSIONS),
  saveDimension: (dim: Dimension) => {
    const dims = get<Dimension>(KEYS.DIMENSIONS, SEED_DIMENSIONS);
    dims.push(dim);
    set(KEYS.DIMENSIONS, dims);
  },
  
  getSuppliers: (): Supplier[] => get<Supplier>(KEYS.SUPPLIERS, []),
  saveSupplier: (sup: Supplier) => {
    const sups = get<Supplier>(KEYS.SUPPLIERS, []);
    sups.push({ ...sup, supplierId: Date.now() });
    set(KEYS.SUPPLIERS, sups);
  }
};
