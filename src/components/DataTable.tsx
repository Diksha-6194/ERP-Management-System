import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, MoreHorizontal, Filter } from 'lucide-react';
import { IconButton } from '@mui/material';

interface DataRow {
  id: string;
  customer: string;
  email: string;
  amount: number;
  status: 'Completed' | 'Pending' | 'Failed';
  date: string;
}

const mockData: DataRow[] = [
  { id: 'ORD-001', customer: 'Alice Freeman', email: 'alice@example.com', amount: 320.50, status: 'Completed', date: '2023-10-24' },
  { id: 'ORD-002', customer: 'Bob Smith', email: 'bob@example.com', amount: 150.00, status: 'Pending', date: '2023-10-23' },
  { id: 'ORD-003', customer: 'Charlie Davis', email: 'charlie@example.com', amount: 890.20, status: 'Completed', date: '2023-10-22' },
  { id: 'ORD-004', customer: 'Diana Prince', email: 'diana@example.com', amount: 45.00, status: 'Failed', date: '2023-10-21' },
  { id: 'ORD-005', customer: 'Evan Wright', email: 'evan@example.com', amount: 210.00, status: 'Completed', date: '2023-10-20' },
];

export const DataTable: React.FC = () => {
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof DataRow; direction: 'asc' | 'desc' } | null>(null);

  const handleSort = (key: keyof DataRow) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredData = mockData.filter(
    (row) =>
      row.customer.toLowerCase().includes(search.toLowerCase()) ||
      row.email.toLowerCase().includes(search.toLowerCase()) ||
      row.id.toLowerCase().includes(search.toLowerCase())
  );

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
    if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/50';
      case 'Pending': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50';
      case 'Failed': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800/50';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700';
    }
  };

  return (
    <div className="glass-card flex flex-col">
      <div className="p-5 border-b border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <h3 className="text-lg font-medium">Recent Orders</h3>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50 w-full"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Filter size={16} />
            <span>Filter</span>
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-800/20 border-b border-border/50">
            <tr>
              <th className="px-6 py-4 font-medium cursor-pointer" onClick={() => handleSort('id')}>
                <div className="flex items-center gap-1">Order ID {sortConfig?.key === 'id' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}</div>
              </th>
              <th className="px-6 py-4 font-medium cursor-pointer" onClick={() => handleSort('customer')}>
                <div className="flex items-center gap-1">Customer {sortConfig?.key === 'customer' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}</div>
              </th>
              <th className="px-6 py-4 font-medium cursor-pointer" onClick={() => handleSort('date')}>
                <div className="flex items-center gap-1">Date {sortConfig?.key === 'date' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}</div>
              </th>
              <th className="px-6 py-4 font-medium cursor-pointer" onClick={() => handleSort('amount')}>
                <div className="flex items-center gap-1">Amount {sortConfig?.key === 'amount' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}</div>
              </th>
              <th className="px-6 py-4 font-medium cursor-pointer" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1">Status {sortConfig?.key === 'status' && (sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}</div>
              </th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row) => (
              <tr key={row.id} className="border-b border-border/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-medium">{row.id}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-medium text-foreground">{row.customer}</span>
                    <span className="text-xs text-muted-foreground">{row.email}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{row.date}</td>
                <td className="px-6 py-4 font-medium">${row.amount.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(row.status)}`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <IconButton size="small">
                    <MoreHorizontal size={16} />
                  </IconButton>
                </td>
              </tr>
            ))}
            {sortedData.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground">
        <span>Showing {sortedData.length} of {mockData.length} results</span>
        <div className="flex gap-2">
          <button className="px-3 py-1 border border-border rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50">Prev</button>
          <button className="px-3 py-1 border border-border rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50">Next</button>
        </div>
      </div>
    </div>
  );
};
