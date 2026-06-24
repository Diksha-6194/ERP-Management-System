import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  Package,
  Truck,
  ShoppingCart,
  ClipboardCheck,
  UserCog,
  FileDown,
  Activity
} from 'lucide-react';
import { IconButton, Tooltip } from '@mui/material';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
  { label: 'Products', icon: <Package size={20} />, path: '/products' },
  { label: 'Customers', icon: <Users size={20} />, path: '/customers' },
  { label: 'Suppliers', icon: <Truck size={20} />, path: '/suppliers' },
  { label: 'Sales Orders', icon: <ShoppingCart size={20} />, path: '/sales-orders' },
  { label: 'Purchase Orders', icon: <FileDown size={20} />, path: '/purchase-orders' },
  { label: 'GRN', icon: <ClipboardCheck size={20} />, path: '/grn' },
  { label: 'Invoices', icon: <FileText size={20} />, path: '/invoices' },
  { label: 'Reports', icon: <Activity size={20} />, path: '/reports' },
  { label: 'Users', icon: <UserCog size={20} />, path: '/users' },
  { label: 'Settings', icon: <Settings size={20} />, path: '/settings' },
];

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      className="flex-shrink-0 glass border-r hidden md:flex flex-col relative z-20"
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="flex items-center justify-between p-4 h-16 border-b border-border/50">
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-xl text-primary flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center">
              ERP
            </div>
            <span>Skybirsk</span>
          </motion.div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center mx-auto font-bold">
            E
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 px-3">
        {NAV_ITEMS.map((item) => (
          <Tooltip 
            key={item.path} 
            title={isCollapsed ? item.label : ''} 
            placement="right"
            arrow
          >
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-foreground'
                } ${isCollapsed ? 'justify-center' : 'justify-start'}`
              }
            >
              {item.icon}
              {!isCollapsed && <span>{item.label}</span>}
            </NavLink>
          </Tooltip>
        ))}
      </div>

      <div className="p-4 border-t border-border/50 flex justify-center">
        <IconButton onClick={() => setIsCollapsed(!isCollapsed)} size="small">
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </IconButton>
      </div>
    </motion.aside>
  );
};
