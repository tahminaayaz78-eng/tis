# Total Chemicals Inventory Web App

## Overview
A web-based inventory management and point-of-sale (POS) system for managing chemical products. Features camera-based barcode scanning for quick product lookup and checkout.

## Key Features
- **Dashboard**: View sales, profit, low stock alerts, and top selling products
- **Inventory Management**: Add, edit, and search products with barcode scanning
- **POS System**: Quick checkout with camera barcode scanning
- **Purchase Tracking**: Record incoming stock purchases
- **Supplier Management**: Manage supplier contacts and information

## Tech Stack
- React 18 with TypeScript
- Vite for build/dev server
- Tailwind CSS for styling
- html5-qrcode for camera barcode scanning
- LocalStorage for data persistence
- React Router for navigation

## Project Structure
```
/
├── App.tsx           # Main app with routing
├── index.tsx         # Entry point
├── types.ts          # TypeScript type definitions
├── components/
│   ├── Layout.tsx    # App layout with navigation
│   ├── UI.tsx        # Reusable UI components
│   └── BarcodeScanner.tsx  # Camera barcode scanner
├── pages/
│   ├── Dashboard.tsx # Main dashboard
│   ├── Inventory.tsx # Inventory management
│   ├── POS.tsx       # Point of sale checkout
│   ├── Purchases.tsx # Purchase tracking
│   └── Suppliers.tsx # Supplier management
└── services/
    └── db.ts         # LocalStorage data service
```

## Running the App
The app runs on port 5000 with `npm run dev`

## Barcode Scanning
The app uses the device camera for barcode scanning:
- **POS Page**: Click the green "Scan" button to open camera and scan product barcodes
- **Inventory Page**: Use the camera button to scan barcodes when adding/editing products or searching

## Recent Changes
- December 11, 2025: Converted from Capacitor mobile app to web app with full camera barcode scanning functionality using html5-qrcode library
