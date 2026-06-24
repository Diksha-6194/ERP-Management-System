import React, { useState } from 'react';
import { Dialog } from '@mui/material';
import { Search, FileText, Settings, Users, PieChart, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const COMMANDS = [
  { id: 'dashboard', label: 'Go to Dashboard', icon: <PieChart size={18} />, path: '/dashboard' },
  { id: 'orders', label: 'View Orders', icon: <ShoppingCart size={18} />, path: '/orders' },
  { id: 'customers', label: 'Manage Customers', icon: <Users size={18} />, path: '/customers' },
  { id: 'invoices', label: 'Invoices', icon: <FileText size={18} />, path: '/invoices' },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} />, path: '/settings' },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const filteredCommands = COMMANDS.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      sx={{
        '& .MuiDialog-paper': {
          backgroundColor: 'var(--card)',
          backgroundImage: 'none',
          color: 'var(--card-foreground)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          m: 2,
          position: 'absolute',
          top: '5%',
        }
      }}
    >
      <div className="flex flex-col">
        <div className="flex items-center px-4 py-3 border-b border-border/50">
          <Search size={20} className="text-muted-foreground mr-3" />
          <input
            autoFocus
            type="text"
            placeholder="Search commands..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
          />
          <kbd className="hidden sm:inline-block text-xs font-semibold text-muted-foreground bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded border border-border">
            ESC
          </kbd>
        </div>
        <div className="max-h-[300px] overflow-y-auto p-2">
          {filteredCommands.length === 0 ? (
            <div className="px-4 py-8 text-center text-muted-foreground">
              No results found for "{query}"
            </div>
          ) : (
            <div className="space-y-1">
              {filteredCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={() => handleSelect(cmd.path)}
                  className="w-full flex items-center px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 text-left transition-colors group"
                >
                  <span className="text-muted-foreground group-hover:text-primary transition-colors mr-3">
                    {cmd.icon}
                  </span>
                  <span className="flex-1 font-medium">{cmd.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
};
