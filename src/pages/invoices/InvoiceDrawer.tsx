import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, CircularProgress } from '@mui/material';
import { X, Save, Download, Printer, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const invoiceSchema = z.object({
  salesOrder: z.string().min(1, 'Sales Order ID is required'),
  issueDate: z.string().min(1, 'Issue date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  amount: z.number().min(0, 'Amount must be positive'),
  status: z.string(),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

export const InvoiceDrawer: React.FC<{open: boolean, onClose: () => void, invoice?: any}> = ({ open, onClose, invoice }) => {
  const isEditing = !!invoice;
  const queryClient = useQueryClient();

  const { data: soResponse } = useQuery({
    queryKey: ['so-list'],
    queryFn: async () => {
      const { data } = await api.get('/sales-orders');
      return data;
    }
  });

  const { control, handleSubmit, reset, formState: { errors } } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: { salesOrder: '', issueDate: new Date().toISOString().split('T')[0], dueDate: '', amount: 0, status: 'Unpaid' }
  });

  useEffect(() => { 
    if (invoice) {
      reset({
        salesOrder: invoice.salesOrder?._id || invoice.salesOrder,
        issueDate: new Date(invoice.issueDate).toISOString().split('T')[0],
        dueDate: new Date(invoice.dueDate).toISOString().split('T')[0],
        amount: invoice.amount,
        status: invoice.status
      });
    } else {
      reset({ salesOrder: '', issueDate: new Date().toISOString().split('T')[0], dueDate: '', amount: 0, status: 'Unpaid' }); 
    }
  }, [invoice, reset]);

  const mutation = useMutation({
    mutationFn: async (data: InvoiceFormData) => {
      if (isEditing) return await api.put(`/invoices/${invoice._id}`, data);
      return await api.post('/invoices', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(`Invoice ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/invoices/${invoice._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Invoice deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit Invoice' : 'Generate Invoice'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="invoice-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="salesOrder" control={control} render={({ field }) => (
              <TextField {...field} select label="Linked Sales Order" fullWidth size="small" error={!!errors.salesOrder} helperText={errors.salesOrder?.message}>
                {soResponse?.data?.map((so: any) => (
                  <MenuItem key={so._id} value={so._id}>SO-{so._id.substring(so._id.length - 6).toUpperCase()}</MenuItem>
                ))}
              </TextField>
            )} />
            <Controller name="issueDate" control={control} render={({ field }) => <TextField {...field} type="date" label="Issue Date" InputLabelProps={{ shrink: true }} fullWidth size="small" error={!!errors.issueDate} helperText={errors.issueDate?.message} />} />
            <Controller name="dueDate" control={control} render={({ field }) => <TextField {...field} type="date" label="Due Date" InputLabelProps={{ shrink: true }} fullWidth size="small" error={!!errors.dueDate} helperText={errors.dueDate?.message} />} />
            <Controller name="amount" control={control} render={({ field }) => <TextField {...field} type="number" label="Amount ($)" fullWidth size="small" onChange={(e) => field.onChange(parseFloat(e.target.value)||0)} error={!!errors.amount} helperText={errors.amount?.message} />} />
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Payment Status" fullWidth size="small">
                <MenuItem value="Unpaid">Unpaid</MenuItem>
                <MenuItem value="Paid">Paid</MenuItem>
                <MenuItem value="Overdue">Overdue</MenuItem>
              </TextField>
            )} />
          </form>

          {isEditing && (
            <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-border/50">
              <h4 className="font-medium mb-3 flex items-center gap-2">Invoice Actions</h4>
              <div className="flex gap-2">
                <Button variant="outlined" startIcon={<Download size={16} />} fullWidth onClick={() => {
                  try {
                    const doc = new jsPDF();
                    doc.setFontSize(20);
                    doc.text('INVOICE', 14, 22);
                    doc.setFontSize(10);
                    doc.text(`Invoice ID: ${invoice._id}`, 14, 30);
                    doc.text(`Issue Date: ${new Date(invoice.issueDate).toLocaleDateString()}`, 14, 36);
                    doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 14, 42);
                    doc.text(`Status: ${invoice.status}`, 14, 48);
                    
                    (doc as any).autoTable({
                      startY: 56,
                      head: [['Description', 'Amount']],
                      body: [
                        [`Sales Order Link`, `$${invoice.amount.toFixed(2)}`],
                      ],
                      foot: [['Total', `$${invoice.amount.toFixed(2)}`]],
                    });
                    
                    doc.save(`Invoice_${invoice._id.substring(invoice._id.length - 6)}.pdf`);
                    toast.success('PDF Generated successfully!');
                  } catch (error) {
                    toast.error('Failed to generate PDF');
                    console.error(error);
                  }
                }}>PDF Export</Button>
                <Button variant="outlined" startIcon={<Printer size={16} />} fullWidth onClick={() => window.print()}>Print</Button>
              </div>
            </div>
          )}
        </div>
        <div className="p-6 border-t border-border/50 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900/50 justify-between">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete invoice?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="invoice-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
