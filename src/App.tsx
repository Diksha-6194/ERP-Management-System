import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeContextProvider } from './theme/ThemeContext';
import { MainLayout } from './layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { ProductList } from './pages/products/ProductList';
import { CustomerList } from './pages/customers/CustomerList';
import { SupplierList } from './pages/suppliers/SupplierList';
import { SalesOrderList } from './pages/sales-orders/SalesOrderList';
import { PurchaseOrderList } from './pages/purchase-orders/PurchaseOrderList';
import { GRNList } from './pages/grn/GRNList';
import { InvoiceList } from './pages/invoices/InvoiceList';
import { UserList } from './pages/users/UserList';
import { Settings } from './pages/settings/Settings';
import { ReportCenter } from './pages/reports/ReportCenter';
import { Login } from './pages/auth/Login';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAuth } from './hooks/useAuth';
import { CircularProgress } from '@mui/material';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="h-screen w-full flex items-center justify-center"><CircularProgress /></div>;
  }
  
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContextProvider>
        <Toaster position="top-right" richColors />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="products" element={<ProductList />} />
                <Route path="customers" element={<CustomerList />} />
                <Route path="suppliers" element={<SupplierList />} />
                <Route path="sales-orders" element={<SalesOrderList />} />
                <Route path="purchase-orders" element={<PurchaseOrderList />} />
                <Route path="grn" element={<GRNList />} />
                <Route path="invoices" element={<InvoiceList />} />
                <Route path="reports" element={<ReportCenter />} />
                <Route path="users" element={<UserList />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeContextProvider>
    </QueryClientProvider>
  );
}

export default App;
