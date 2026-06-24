import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const orderSchema = z.object({
  customer: z.string().min(1, 'Customer is required'),
  orderDate: z.string().min(1, 'Order date is required'),
  totalAmount: z.number().min(0, 'Amount must be positive'),
  status: z.string(),
});

type OrderFormData = z.infer<typeof orderSchema>;

export const SalesOrderDrawer: React.FC<{open: boolean, onClose: () => void, order?: any}> = ({ open, onClose, order }) => {
  const isEditing = !!order;
  const queryClient = useQueryClient();

  const { data: customersResponse } = useQuery({
    queryKey: ['customers-list'],
    queryFn: async () => {
      const { data } = await api.get('/customers');
      return data;
    }
  });

  const { control, handleSubmit, reset, formState: { errors } } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: { customer: '', orderDate: new Date().toISOString().split('T')[0], totalAmount: 0, status: 'Pending' }
  });

  useEffect(() => { 
    if (order) {
      reset({
        customer: order.customer?._id || order.customer,
        orderDate: new Date(order.orderDate).toISOString().split('T')[0],
        totalAmount: order.totalAmount,
        status: order.status
      });
    } else {
      reset({ customer: '', orderDate: new Date().toISOString().split('T')[0], totalAmount: 0, status: 'Pending' }); 
    }
  }, [order, reset]);

  const mutation = useMutation({
    mutationFn: async (data: OrderFormData) => {
      if (isEditing) return await api.put(`/sales-orders/${order._id}`, data);
      return await api.post('/sales-orders', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      toast.success(`Order ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/sales-orders/${order._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
      toast.success('Order deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit Sales Order' : 'Create Sales Order'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="order-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="customer" control={control} render={({ field }) => (
              <TextField {...field} select label="Customer" fullWidth size="small" error={!!errors.customer} helperText={errors.customer?.message}>
                {customersResponse?.data?.map((c: any) => (
                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                ))}
              </TextField>
            )} />
            <Controller name="orderDate" control={control} render={({ field }) => <TextField {...field} type="date" label="Order Date" InputLabelProps={{ shrink: true }} fullWidth size="small" error={!!errors.orderDate} helperText={errors.orderDate?.message} />} />
            <Controller name="totalAmount" control={control} render={({ field }) => <TextField {...field} type="number" label="Total Amount ($)" fullWidth size="small" onChange={(e) => field.onChange(parseFloat(e.target.value)||0)} error={!!errors.totalAmount} helperText={errors.totalAmount?.message} />} />
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Status" fullWidth size="small">
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            )} />
          </form>
        </div>
        <div className="p-6 border-t border-border/50 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900/50 justify-between">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete order?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="order-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
