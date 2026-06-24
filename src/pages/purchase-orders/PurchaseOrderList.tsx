import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { FileDown, Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, IconButton, CircularProgress } from '@mui/material';
import { PurchaseOrderDrawer } from './PurchaseOrderDrawer';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

export const PurchaseOrderList = () => {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const queryClient = useQueryClient();

  const { data: response, isLoading } = useQuery({
    queryKey: ['purchase-orders', search],
    queryFn: async () => {
      let url = '/purchase-orders';
      if (search) url += `?search=${search}`;
      const { data } = await api.get(url);
      return data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => await api.delete(`/purchase-orders/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      toast.success('Purchase order deleted successfully');
    }
  });

  const orders = response?.data || [];

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this purchase order?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'Fulfilled': return 'bg-green-100 text-green-700';
      case 'Partially Received': return 'bg-blue-100 text-blue-700';
      case 'Draft': return 'bg-gray-100 text-gray-700';
      case 'Sent': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Purchase Orders" description="Manage inventory purchasing and supplier orders" action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={() => { setSelectedOrder(null); setDrawerOpen(true); }}>Create PO</Button>} />

      <div className="glass-card flex flex-col">
        <div className="p-5 border-b border-border/50">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" placeholder="Search POs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50 w-full" />
          </div>
        </div>
        
        {isLoading ? (
          <div className="py-12 flex justify-center"><CircularProgress /></div>
        ) : orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-800/20 border-b border-border/50">
                <tr><th className="px-6 py-4">PO ID</th><th className="px-6 py-4">Supplier</th><th className="px-6 py-4">Expected Date</th><th className="px-6 py-4">Total Cost</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {orders.map((o: any) => (
                  <tr key={o._id} className="border-b border-border/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-medium text-foreground">{o._id.substring(o._id.length - 6).toUpperCase()}</td>
                    <td className="px-6 py-4 font-medium">{o.supplier?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 text-muted-foreground">{new Date(o.expectedDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium">${o.totalCost.toFixed(2)}</td>
                    <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(o.status)}`}>{o.status}</span></td>
                    <td className="px-6 py-4 text-right">
                      <IconButton size="small" onClick={() => { setSelectedOrder(o); setDrawerOpen(true); }} className="text-primary"><Edit2 size={16} /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(o._id)}><Trash2 size={16} /></IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12"><EmptyState title="No purchase orders found" description="No purchase orders match your search." icon={<FileDown size={48} className="text-muted-foreground/50" />} /></div>
        )}
      </div>
      <PurchaseOrderDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} order={selectedOrder} />
    </div>
  );
};
