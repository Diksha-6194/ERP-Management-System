import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  company: z.string().optional(),
  status: z.string(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

export const CustomerDrawer: React.FC<{open: boolean, onClose: () => void, customer?: any}> = ({ open, onClose, customer }) => {
  const isEditing = !!customer;
  const queryClient = useQueryClient();

  const { control, handleSubmit, reset, formState: { errors } } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: '', email: '', phone: '', company: '', status: 'Active' }
  });

  useEffect(() => {
    if (customer) reset(customer);
    else reset({ name: '', email: '', phone: '', company: '', status: 'Active' });
  }, [customer, reset]);

  const mutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      if (isEditing) return await api.put(`/customers/${customer._id}`, data);
      return await api.post('/customers', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success(`Customer ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/customers/${customer._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit Customer' : 'Add New Customer'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="customer-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="name" control={control} render={({ field }) => <TextField {...field} label="Full Name" fullWidth size="small" error={!!errors.name} helperText={errors.name?.message} />} />
            <Controller name="email" control={control} render={({ field }) => <TextField {...field} type="email" label="Email Address" fullWidth size="small" error={!!errors.email} helperText={errors.email?.message} />} />
            <Controller name="phone" control={control} render={({ field }) => <TextField {...field} label="Phone Number" fullWidth size="small" error={!!errors.phone} helperText={errors.phone?.message} />} />
            <Controller name="company" control={control} render={({ field }) => <TextField {...field} label="Company (Optional)" fullWidth size="small" />} />
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Account Status" fullWidth size="small">
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            )} />
          </form>
        </div>
        <div className="p-6 border-t border-border/50 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete customer?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="customer-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
