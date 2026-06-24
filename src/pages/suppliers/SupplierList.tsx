import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { Truck, Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, IconButton, CircularProgress } from '@mui/material';
import { SupplierDrawer } from './SupplierDrawer';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

export const SupplierList = () => {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<any | null>(null);
  const queryClient = useQueryClient();

  const { data: response, isLoading } = useQuery({
    queryKey: ['suppliers', search],
    queryFn: async () => {
      let url = '/suppliers';
      if (search) url += `?search=${search}`;
      const { data } = await api.get(url);
      return data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => await api.delete(`/suppliers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Supplier deleted successfully');
    }
  });

  const suppliers = response?.data || [];

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Suppliers" description="Manage your vendor directory and performance metrics" action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={() => { setSelectedSupplier(null); setDrawerOpen(true); }}>Add Supplier</Button>} />

      <div className="glass-card flex flex-col">
        <div className="p-5 border-b border-border/50">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" placeholder="Search suppliers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50 w-full" />
          </div>
        </div>
        
        {isLoading ? (
          <div className="py-12 flex justify-center"><CircularProgress /></div>
        ) : suppliers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-800/20 border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Supplier Name</th>
                  <th className="px-6 py-4 font-medium">Contact Person</th>
                  <th className="px-6 py-4 font-medium">Performance Score</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s: any) => (
                  <tr key={s._id} className="border-b border-border/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-medium text-foreground">{s.name}</td>
                    <td className="px-6 py-4"><div className="flex flex-col"><span className="text-foreground">{s.contactPerson}</span><span className="text-xs text-muted-foreground">{s.email}</span></div></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full ${s.performanceScore >= 90 ? 'bg-green-500' : s.performanceScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${s.performanceScore}%` }} />
                        </div>
                        <span className="text-xs font-medium">{s.performanceScore}/100</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <IconButton size="small" onClick={() => { setSelectedSupplier(s); setDrawerOpen(true); }} className="text-primary"><Edit2 size={16} /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(s._id)}><Trash2 size={16} /></IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12"><EmptyState title="No suppliers found" description="No suppliers match your search criteria." icon={<Truck size={48} className="text-muted-foreground/50" />} /></div>
        )}
      </div>
      <SupplierDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} supplier={selectedSupplier} />
    </div>
  );
};
