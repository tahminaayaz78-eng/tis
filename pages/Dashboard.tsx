import React, { useEffect, useState } from 'react';
import { DB } from '../services/db';
import { SalesLog, InventoryItem } from '../types';
import { Card } from '../components/UI';
import { DollarSign, AlertTriangle, TrendingUp, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const Dashboard = () => {
  const [metrics, setMetrics] = useState({
    salesToday: 0,
    profitToday: 0,
    reorderCount: 0,
    topProducts: [] as any[],
    profitByCategory: [] as any[]
  });

  useEffect(() => {
    const sales = DB.getSales();
    const inventory = DB.getInventory();

    // Time setup
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    
    // 1. Today's Metrics
    const todaySales = sales.filter(s => s.date >= startOfDay);
    const totalSales = todaySales.reduce((acc, curr) => acc + curr.totalAmount, 0);
    
    // Calculate Profit: (SalePrice - PurchasePrice) * Qty
    let totalProfit = 0;
    todaySales.forEach(s => {
      const item = inventory.find(i => i.itemId === s.itemId);
      const cost = item ? item.purchasePrice : 0;
      totalProfit += (s.salePrice - cost) * s.quantitySold;
    });

    // 2. Reorder Count
    const reorderCount = inventory.filter(i => i.reorderStatus === 'Yes').length;

    // 3. Top Products (Simple aggregation)
    const productMap: Record<string, number> = {};
    sales.forEach(s => {
      productMap[s.itemName] = (productMap[s.itemName] || 0) + s.quantitySold;
    });
    const topProducts = Object.entries(productMap)
      .map(([name, qty]) => ({ name: name.substring(0, 10) + '..', qty })) // Truncate for mobile chart
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    // 4. Profit by Category
    const categoryProfit: Record<string, number> = {};
    sales.forEach(s => {
      const item = inventory.find(i => i.itemId === s.itemId);
      if (item) {
        const profit = (s.salePrice - item.purchasePrice) * s.quantitySold;
        categoryProfit[item.category] = (categoryProfit[item.category] || 0) + profit;
      }
    });
    const pieData = Object.entries(categoryProfit).map(([name, value]) => ({ name, value }));

    setMetrics({
      salesToday: totalSales,
      profitToday: totalProfit,
      reorderCount,
      topProducts,
      profitByCategory: pieData
    });

  }, []);

  const COLORS = ['#2ecc71', '#3498db', '#9b59b6', '#f1c40f', '#e74c3c'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-app-textDim text-sm">Welcome back, Boss.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-green-900/40 to-app-surface border-green-900/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-app-accent/20 rounded-lg">
              <DollarSign size={20} className="text-app-accent" />
            </div>
            <span className="text-sm text-gray-400">Sales Today</span>
          </div>
          <div className="text-2xl font-bold">${metrics.salesToday.toFixed(2)}</div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-900/40 to-app-surface border-blue-900/50">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <TrendingUp size={20} className="text-blue-400" />
            </div>
            <span className="text-sm text-gray-400">Profit Today</span>
          </div>
          <div className="text-2xl font-bold text-blue-400">${metrics.profitToday.toFixed(2)}</div>
        </Card>

        <Card className="col-span-2 bg-gradient-to-r from-red-900/20 to-app-surface border-red-900/30 flex items-center justify-between">
           <div>
             <div className="flex items-center gap-2 text-app-danger mb-1">
               <AlertTriangle size={18} />
               <span className="font-semibold text-sm">Low Stock Alert</span>
             </div>
             <div className="text-xs text-gray-400">Items need reordering</div>
           </div>
           <div className="text-3xl font-bold text-white">{metrics.reorderCount}</div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wide text-gray-400">Top Selling Products</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.topProducts}>
                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="qty" fill="#2ecc71" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wide text-gray-400">Profit by Category</h3>
          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.profitByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {metrics.profitByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333', borderRadius: '8px' }}
                   itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
