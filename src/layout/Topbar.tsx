import React from 'react';
import { Search, Sun, Moon, Settings, LogOut } from 'lucide-react';
import { IconButton, Avatar, Menu, MenuItem, ListItemIcon } from '@mui/material';
import { useThemeContext } from '../theme/ThemeContext';
import { NotificationCenter } from '../components/layout/NotificationCenter';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const Topbar: React.FC<{ onSearchClick?: () => void }> = ({ onSearchClick }) => {
  const { mode, toggleTheme } = useThemeContext();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  
  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 glass border-b flex items-center justify-between px-6 z-10 sticky top-0">
      <div className="flex items-center flex-1">
        <button 
          onClick={onSearchClick}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group px-3 py-1.5 rounded-md border border-border/50 bg-slate-100/50 dark:bg-slate-800/50"
        >
          <Search size={16} />
          <span className="text-sm">Search...</span>
          <kbd className="hidden sm:inline-block ml-4 text-[10px] font-semibold text-muted-foreground bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded border border-border">
            Ctrl K
          </kbd>
        </button>
      </div>

      <div className="flex items-center space-x-2">
        <IconButton onClick={toggleTheme} size="small" className="text-muted-foreground">
          {mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </IconButton>
        
        <NotificationCenter />

        <div className="pl-2 border-l border-border/50 ml-2 flex items-center gap-3 cursor-pointer" onClick={handleProfileClick}>
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-medium text-foreground leading-tight">{user?.fullName || 'Alice Freeman'}</span>
            <span className="text-xs text-muted-foreground">{user?.role || 'Admin'}</span>
          </div>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'var(--primary)' }} className="ring-2 ring-white dark:ring-slate-800">
            {user?.fullName?.charAt(0) || 'A'}
          </Avatar>
        </div>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          sx={{ '& .MuiPaper-root': { mt: 1.5, backgroundColor: 'var(--card)', color: 'var(--card-foreground)', border: '1px solid var(--border)' } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={handleClose}>Profile</MenuItem>
          <MenuItem onClick={() => { handleClose(); navigate('/settings'); }}>
            <ListItemIcon><Settings size={18} className="text-muted-foreground" /></ListItemIcon>
            Settings
          </MenuItem>
          <MenuItem onClick={handleLogout} className="text-red-500">
            <ListItemIcon><LogOut size={18} className="text-red-500" /></ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </div>
    </header>
  );
};
