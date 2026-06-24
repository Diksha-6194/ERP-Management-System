import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, CircularProgress } from '@mui/material';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Login = () => {
  const [email, setEmail] = useState('admin@skybirsk.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px]" />
      
      <div className="glass-card p-10 w-full max-w-md relative z-10 mx-4 border border-border/50 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/20">
            <Lock size={32} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome Back</h1>
          <p className="text-sm text-muted-foreground mt-2">Sign in to the Skybirsk Enterprise ERP</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <TextField 
              label="Email Address" 
              type="email" 
              fullWidth 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{ startAdornment: <Mail size={18} className="text-muted-foreground mr-2" /> }}
            />
          </div>
          <div>
            <TextField 
              label="Password" 
              type="password" 
              fullWidth 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{ startAdornment: <Lock size={18} className="text-muted-foreground mr-2" /> }}
            />
          </div>
          <Button 
            type="submit" 
            variant="contained" 
            fullWidth 
            size="large" 
            disabled={loading}
            className="h-12 text-base font-medium"
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>
        </form>
      </div>
    </div>
  );
};
