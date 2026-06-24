import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const grnSchema = z.object({
  purchaseOrder: z.string().min(1, 'Purchase Order ID is required'),
  receivedDate: z.string().min(1, 'Received date is required'),
  inspector: z.string().min(1, 'Inspector name is required'),
  status: z.string(),
});

type GRNFormData = z.infer<typeof grnSchema>;

export const GRNDrawer: React.FC<{open: boolean, onClose: () => void, grn?: any}> = ({ open, onClose, grn }) => {
  const isEditing = !!grn;
  const queryClient = useQueryClient();

  const { data: poResponse } = useQuery({
    queryKey: ['po-list'],
    queryFn: async () => {
      const { data } = await api.get('/purchase-orders');
      return data;
    }
  });

  const { control, handleSubmit, reset, formState: { errors } } = useForm<GRNFormData>({
    resolver: zodResolver(grnSchema),
    defaultValues: { purchaseOrder: '', receivedDate: new Date().toISOString().split('T')[0], inspector: '', status: 'Pending Review' }
  });

  useEffect(() => { 
    if (grn) {
      reset({
        purchaseOrder: grn.purchaseOrder?._id || grn.purchaseOrder,
        receivedDate: new Date(grn.receivedDate).toISOString().split('T')[0],
        inspector: grn.inspector,
        status: grn.status
      });
    } else {
      reset({ purchaseOrder: '', receivedDate: new Date().toISOString().split('T')[0], inspector: '', status: 'Pending Review' }); 
    }
  }, [grn, reset]);

  const mutation = useMutation({
    mutationFn: async (data: GRNFormData) => {
      if (isEditing) return await api.put(`/grn/${grn._id}`, data);
      return await api.post('/grn', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grn'] });
      toast.success(`GRN ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/grn/${grn._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grn'] });
      toast.success('GRN deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit GRN' : 'Create Goods Receipt Note'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="grn-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="purchaseOrder" control={control} render={({ field }) => (
              <TextField {...field} select label="Linked Purchase Order" fullWidth size="small" error={!!errors.purchaseOrder} helperText={errors.purchaseOrder?.message}>
                {poResponse?.data?.map((po: any) => (
                  <MenuItem key={po._id} value={po._id}>PO-{po._id.substring(po._id.length - 6).toUpperCase()}</MenuItem>
                ))}
              </TextField>
            )} />
            <Controller name="receivedDate" control={control} render={({ field }) => <TextField {...field} type="date" label="Received Date" InputLabelProps={{ shrink: true }} fullWidth size="small" error={!!errors.receivedDate} helperText={errors.receivedDate?.message} />} />
            <Controller name="inspector" control={control} render={({ field }) => <TextField {...field} label="Inspector" fullWidth size="small" error={!!errors.inspector} helperText={errors.inspector?.message} />} />
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Approval Status" fullWidth size="small">
                <MenuItem value="Pending Review">Pending Review</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
              </TextField>
            )} />
          </form>
        </div>
        <div className="p-6 border-t border-border/50 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900/50 justify-between">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete GRN?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="grn-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
