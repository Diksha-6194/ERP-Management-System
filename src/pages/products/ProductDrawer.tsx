import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ImageUpload } from '../../components/forms/ImageUpload';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Price must be positive'),
  stock: z.number().min(0, 'Stock cannot be negative'),
  status: z.string(),
  sku: z.string().min(1, 'SKU is required'),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductDrawerProps {
  open: boolean;
  onClose: () => void;
  product?: any | null;
}

export const ProductDrawer: React.FC<ProductDrawerProps> = ({ open, onClose, product }) => {
  const isEditing = !!product;
  const queryClient = useQueryClient();
  
  const { control, handleSubmit, reset, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: '', category: '', price: 0, stock: 0, status: 'In Stock', sku: '' }
  });

  useEffect(() => {
    if (product) {
      reset(product);
    } else {
      reset({ name: '', category: '', price: 0, stock: 0, status: 'In Stock', sku: '' });
    }
  }, [product, reset]);

  const mutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      if (isEditing) {
        return await api.put(`/products/${product._id}`, data);
      } else {
        return await api.post('/products', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(isEditing ? 'Product updated successfully' : 'Product created successfully');
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/products/${product._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted successfully');
      onClose();
    }
  });

  const onSubmit = (data: ProductFormData) => {
    mutation.mutate(data);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate();
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit Product' : 'Add New Product'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <ImageUpload />
          
          <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Controller name="name" control={control} render={({ field }) => <TextField {...field} label="Product Name" fullWidth size="small" error={!!errors.name} helperText={errors.name?.message} />} />
            <Controller name="sku" control={control} render={({ field }) => <TextField {...field} label="SKU" fullWidth size="small" error={!!errors.sku} helperText={errors.sku?.message} />} />
            <Controller name="category" control={control} render={({ field }) => (
              <TextField {...field} select label="Category" fullWidth size="small" error={!!errors.category} helperText={errors.category?.message}>
                <MenuItem value="Electronics">Electronics</MenuItem>
                <MenuItem value="Furniture">Furniture</MenuItem>
                <MenuItem value="Office Supplies">Office Supplies</MenuItem>
              </TextField>
            )} />

            <div className="flex gap-4">
              <Controller name="price" control={control} render={({ field }) => <TextField {...field} type="number" label="Price ($)" fullWidth size="small" error={!!errors.price} helperText={errors.price?.message} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />} />
              <Controller name="stock" control={control} render={({ field }) => <TextField {...field} type="number" label="Stock Quantity" fullWidth size="small" error={!!errors.stock} helperText={errors.stock?.message} onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)} />} />
            </div>
            
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Status" fullWidth size="small">
                <MenuItem value="In Stock">In Stock</MenuItem>
                <MenuItem value="Low Stock">Low Stock</MenuItem>
                <MenuItem value="Out of Stock">Out of Stock</MenuItem>
              </TextField>
            )} />
          </form>
        </div>

        <div className="p-6 border-t border-border/50 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={handleDelete}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="product-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
