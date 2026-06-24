import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { UserCog, Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, IconButton, CircularProgress } from '@mui/material';
import { UserDrawer } from './UserDrawer';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

export const UserList = () => {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const queryClient = useQueryClient();

  const { data: response, isLoading } = useQuery({
    queryKey: ['users', search],
    queryFn: async () => {
      let url = '/users';
      if (search) url += `?search=${search}`;
      const { data } = await api.get(url);
      return data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => await api.delete(`/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully');
    }
  });

  const users = response?.data || [];

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (s: string) => s === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Manage system access, roles, and permissions" action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={() => { setSelected(null); setDrawerOpen(true); }}>Add User</Button>} />

      <div className="glass-card flex flex-col">
        <div className="p-5 border-b border-border/50">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-border rounded-lg outline-none w-full" />
          </div>
        </div>
        
        {isLoading ? (
          <div className="py-12 flex justify-center"><CircularProgress /></div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-800/20 border-b border-border/50">
                <tr><th className="px-6 py-4">User</th><th className="px-6 py-4">Role</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {users.map((o: any) => (
                  <tr key={o._id} className="border-b border-border/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="px-6 py-4"><div className="flex flex-col"><span className="font-medium text-foreground">{o.fullName}</span><span className="text-xs text-muted-foreground">{o.email}</span></div></td>
                    <td className="px-6 py-4 font-medium">{o.role}</td>
                    <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(o.status)}`}>{o.status}</span></td>
                    <td className="px-6 py-4 text-right">
                      <IconButton size="small" onClick={() => { setSelected(o); setDrawerOpen(true); }} className="text-primary"><Edit2 size={16} /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(o._id)}><Trash2 size={16} /></IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12"><EmptyState title="No users found" description="No users match your search." icon={<UserCog size={48} className="text-muted-foreground/50" />} /></div>
        )}
      </div>
      <UserDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} user={selected} />
    </div>
  );
};
