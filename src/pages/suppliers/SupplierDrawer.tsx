import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const supplierSchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  contactPerson: z.string().min(1, 'Contact person is required'),
  email: z.string().email('Invalid email address'),
  performanceScore: z.number().min(0).max(100),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

export const SupplierDrawer: React.FC<{open: boolean, onClose: () => void, supplier?: any}> = ({ open, onClose, supplier }) => {
  const isEditing = !!supplier;
  const queryClient = useQueryClient();

  const { control, handleSubmit, reset, formState: { errors } } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: { name: '', contactPerson: '', email: '', performanceScore: 100 }
  });

  useEffect(() => {
    if (supplier) reset(supplier);
    else reset({ name: '', contactPerson: '', email: '', performanceScore: 100 });
  }, [supplier, reset]);

  const mutation = useMutation({
    mutationFn: async (data: SupplierFormData) => {
      if (isEditing) return await api.put(`/suppliers/${supplier._id}`, data);
      return await api.post('/suppliers', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success(`Supplier ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/suppliers/${supplier._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Supplier deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit Supplier' : 'Add New Supplier'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="supplier-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="name" control={control} render={({ field }) => <TextField {...field} label="Company Name" fullWidth size="small" error={!!errors.name} helperText={errors.name?.message} />} />
            <Controller name="contactPerson" control={control} render={({ field }) => <TextField {...field} label="Contact Person" fullWidth size="small" error={!!errors.contactPerson} helperText={errors.contactPerson?.message} />} />
            <Controller name="email" control={control} render={({ field }) => <TextField {...field} type="email" label="Email Address" fullWidth size="small" error={!!errors.email} helperText={errors.email?.message} />} />
            <Controller name="performanceScore" control={control} render={({ field }) => <TextField {...field} type="number" label="Performance Score (0-100)" fullWidth size="small" error={!!errors.performanceScore} helperText={errors.performanceScore?.message} onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)} />} />
          </form>
        </div>
        <div className="p-6 border-t border-border/50 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete supplier?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="supplier-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
