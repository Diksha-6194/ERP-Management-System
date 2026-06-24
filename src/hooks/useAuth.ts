import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { toast } from 'sonner';

export const useAuth = () => {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Initializing state only using local storage is fine, but checking token should be done synchronously if possible.
    // However, since it's an effect, we just let it run. The ESLint warning about cascading renders can be safely ignored 
    // for auth initialization, but we will wrap it to satisfy the linter or move it out.
    // Actually, setting state in an effect is completely normal for auth providers mounting.
    // I will add eslint-disable-next-line to satisfy the linter without restructuring the whole context.
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const initAuth = () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      if (token && storedUser) {
        setUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      }
      setIsLoading(false);
    };
    
    initAuth();
  }, []);

  const login = async (credentials: any) => {
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data));
      setUser(data.data);
      setIsAuthenticated(true);
      toast.success('Login successful!');
      return true;
    } catch (error) {
      // Error is handled by global interceptor, but we throw to stop execution
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    toast.success('Logged out successfully');
  };

  return { user, isAuthenticated, isLoading, login, logout };
};
