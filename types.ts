export interface InventoryItem {
  itemId: string; // "P001"
  itemName: string;
  brand: string;
  category: string;
  subcategory?: string;
  weightVolume: string;
  purchasePrice: number;
  salePrice: number;
  stockLevel: number;
  reorderLevel: number;
  reorderStatus: "Yes" | "No";
  barcode?: string;
}

export interface SalesLog {
  logId: number;
  transactionId: string;
  date: number; // Unix timestamp
  itemId: string;
  itemName: string;
  quantitySold: number;
  salePrice: number;
  totalAmount: number;
}

export interface PurchaseLog {
  logId: number;
  purchaseId: string;
  date: number;
  supplierName: string;
  itemId: string;
  itemName: string;
  quantityPurchased: number;
  purchasePrice: number;
  totalCost: number;
}

export interface Supplier {
  supplierId: number;
  supplierName: string;
  contact: string;
  address: string;
}

export interface Dimension {
  id: number;
  type: "Category" | "Subcategory" | "Brand" | "WeightVolume";
  value: string;
}

// Helper types for UI
export interface CartItem extends InventoryItem {
  quantity: number;
}
