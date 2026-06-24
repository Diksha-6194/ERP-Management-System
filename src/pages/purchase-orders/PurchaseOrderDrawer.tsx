import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const poSchema = z.object({
  supplier: z.string().min(1, 'Supplier is required'),
  expectedDate: z.string().min(1, 'Expected date is required'),
  totalCost: z.number().min(0, 'Amount must be positive'),
  status: z.string(),
});

type POFormData = z.infer<typeof poSchema>;

export const PurchaseOrderDrawer: React.FC<{open: boolean, onClose: () => void, order?: any}> = ({ open, onClose, order }) => {
  const isEditing = !!order;
  const queryClient = useQueryClient();

  const { data: suppliersResponse } = useQuery({
    queryKey: ['suppliers-list'],
    queryFn: async () => {
      const { data } = await api.get('/suppliers');
      return data;
    }
  });

  const { control, handleSubmit, reset, formState: { errors } } = useForm<POFormData>({
    resolver: zodResolver(poSchema),
    defaultValues: { supplier: '', expectedDate: new Date().toISOString().split('T')[0], totalCost: 0, status: 'Draft' }
  });

  useEffect(() => { 
    if (order) {
      reset({
        supplier: order.supplier?._id || order.supplier,
        expectedDate: new Date(order.expectedDate).toISOString().split('T')[0],
        totalCost: order.totalCost,
        status: order.status
      });
    } else {
      reset({ supplier: '', expectedDate: new Date().toISOString().split('T')[0], totalCost: 0, status: 'Draft' }); 
    }
  }, [order, reset]);

  const mutation = useMutation({
    mutationFn: async (data: POFormData) => {
      if (isEditing) return await api.put(`/purchase-orders/${order._id}`, data);
      return await api.post('/purchase-orders', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      toast.success(`Purchase Order ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/purchase-orders/${order._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      toast.success('Purchase Order deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit Purchase Order' : 'Create Purchase Order'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="po-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="supplier" control={control} render={({ field }) => (
              <TextField {...field} select label="Supplier" fullWidth size="small" error={!!errors.supplier} helperText={errors.supplier?.message}>
                {suppliersResponse?.data?.map((s: any) => (
                  <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
                ))}
              </TextField>
            )} />
            <Controller name="expectedDate" control={control} render={({ field }) => <TextField {...field} type="date" label="Expected Date" InputLabelProps={{ shrink: true }} fullWidth size="small" error={!!errors.expectedDate} helperText={errors.expectedDate?.message} />} />
            <Controller name="totalCost" control={control} render={({ field }) => <TextField {...field} type="number" label="Total Cost ($)" fullWidth size="small" onChange={(e) => field.onChange(parseFloat(e.target.value)||0)} error={!!errors.totalCost} helperText={errors.totalCost?.message} />} />
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Status" fullWidth size="small">
                <MenuItem value="Draft">Draft</MenuItem>
                <MenuItem value="Sent">Sent</MenuItem>
                <MenuItem value="Partially Received">Partially Received</MenuItem>
                <MenuItem value="Fulfilled">Fulfilled</MenuItem>
              </TextField>
            )} />
          </form>
        </div>
        <div className="p-6 border-t border-border/50 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900/50 justify-between">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete order?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="po-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
