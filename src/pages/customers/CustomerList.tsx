import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { Users, Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, IconButton, CircularProgress } from '@mui/material';
import { CustomerDrawer } from './CustomerDrawer';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

export const CustomerList = () => {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const queryClient = useQueryClient();

  const { data: response, isLoading } = useQuery({
    queryKey: ['customers', search],
    queryFn: async () => {
      let url = '/customers';
      if (search) url += `?search=${search}`;
      const { data } = await api.get(url);
      return data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => await api.delete(`/customers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer deleted successfully');
    }
  });

  const customers = response?.data || [];

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Customers" description="Manage your customer directory and details" action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={() => { setSelectedCustomer(null); setDrawerOpen(true); }}>Add Customer</Button>} />

      <div className="glass-card flex flex-col">
        <div className="p-5 border-b border-border/50">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50 w-full" />
          </div>
        </div>
        
        {isLoading ? (
          <div className="py-12 flex justify-center"><CircularProgress /></div>
        ) : customers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-800/20 border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Contact</th>
                  <th className="px-6 py-4 font-medium">Company</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c: any) => (
                  <tr key={c._id} className="border-b border-border/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-medium text-foreground">{c.name}</td>
                    <td className="px-6 py-4"><div className="flex flex-col"><span className="text-foreground">{c.email}</span><span className="text-xs text-muted-foreground">{c.phone}</span></div></td>
                    <td className="px-6 py-4 text-muted-foreground">{c.company || '-'}</td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${c.status === 'Active' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-700 border-gray-200'}`}>{c.status}</span></td>
                    <td className="px-6 py-4 text-right">
                      <IconButton size="small" onClick={() => { setSelectedCustomer(c); setDrawerOpen(true); }} className="text-primary"><Edit2 size={16} /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(c._id)}><Trash2 size={16} /></IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12"><EmptyState title="No customers found" description="No customers match your search criteria." icon={<Users size={48} className="text-muted-foreground/50" />} /></div>
        )}
      </div>
      <CustomerDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} customer={selectedCustomer} />
    </div>
  );
};
