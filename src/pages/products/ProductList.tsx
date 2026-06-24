import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { Package, Search, Filter, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, IconButton, Menu, MenuItem, CircularProgress } from '@mui/material';
import { ProductDrawer } from './ProductDrawer';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

export const ProductList = () => {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Fetch Products
  const { data: response, isLoading } = useQuery({
    queryKey: ['products', search, categoryFilter],
    queryFn: async () => {
      let url = '/products';
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (categoryFilter) params.append('category', categoryFilter);
      if (params.toString()) url += `?${params.toString()}`;
      const { data } = await api.get(url);
      return data;
    }
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => await api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted successfully');
    }
  });

  const products = response?.data || [];

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setDrawerOpen(true);
  };

  const handleEditProduct = (product: any) => {
    setSelectedProduct(product);
    setDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200';
      case 'Low Stock': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200';
      case 'Out of Stock': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Products" 
        description="Manage your inventory and catalog" 
        action={
          <Button variant="contained" startIcon={<Plus size={18} />} onClick={handleAddProduct}>
            Add Product
          </Button>
        }
      />

      <div className="glass-card flex flex-col">
        <div className="p-5 border-b border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/50 w-full"
              />
            </div>
            <button 
              className={`flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg transition-colors ${categoryFilter ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              onClick={(e) => setFilterAnchorEl(e.currentTarget)}
            >
              <Filter size={16} />
              <span>{categoryFilter || 'Category'}</span>
            </button>
            <Menu anchorEl={filterAnchorEl} open={Boolean(filterAnchorEl)} onClose={() => setFilterAnchorEl(null)}>
              <MenuItem onClick={() => { setCategoryFilter(null); setFilterAnchorEl(null); }}>All Categories</MenuItem>
              <MenuItem onClick={() => { setCategoryFilter('Electronics'); setFilterAnchorEl(null); }}>Electronics</MenuItem>
              <MenuItem onClick={() => { setCategoryFilter('Furniture'); setFilterAnchorEl(null); }}>Furniture</MenuItem>
            </Menu>
          </div>
        </div>
        
        {isLoading ? (
          <div className="py-12 flex justify-center"><CircularProgress /></div>
        ) : products.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-800/20 border-b border-border/50">
                  <tr>
                    <th className="px-6 py-4 font-medium">Product Name</th>
                    <th className="px-6 py-4 font-medium">Category</th>
                    <th className="px-6 py-4 font-medium">Price</th>
                    <th className="px-6 py-4 font-medium">Stock</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product: any) => (
                    <tr key={product._id} className="border-b border-border/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{product.name}</span>
                          <span className="text-xs text-muted-foreground">{product.sku}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{product.category}</td>
                      <td className="px-6 py-4 font-medium">${product.price.toFixed(2)}</td>
                      <td className="px-6 py-4">{product.stock} units</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(product.status)}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <IconButton size="small" onClick={() => handleEditProduct(product)} className="text-primary">
                          <Edit2 size={16} />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(product._id)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground">
              <span>Showing {products.length} of {response?.total} results</span>
            </div>
          </>
        ) : (
          <div className="py-12">
            <EmptyState 
              title="No products found"
              description="No products match your search or filter criteria."
              actionLabel="Clear Filters"
              onAction={() => { setSearch(''); setCategoryFilter(null); }}
              icon={<Package size={48} className="text-muted-foreground/50" />}
            />
          </div>
        )}
      </div>

      <ProductDrawer 
        open={drawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        product={selectedProduct} 
      />
    </div>
  );
};
