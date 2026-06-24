import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity, Plus, Edit2, Trash2, LogIn, Download } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { CircularProgress } from '@mui/material';

export const ActivityFeed = () => {
  const { data: response, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/activities');
      return data;
    },
    refetchInterval: 30000 // Polling every 30s
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'Create': return <Plus size={16} className="text-green-500" />;
      case 'Update': return <Edit2 size={16} className="text-blue-500" />;
      case 'Delete': return <Trash2 size={16} className="text-red-500" />;
      case 'Export': return <Download size={16} className="text-purple-500" />;
      case 'Login': return <LogIn size={16} className="text-cyan-500" />;
      default: return <Activity size={16} className="text-gray-500" />;
    }
  };

  const activities = response?.data || [];

  return (
    <div className="glass-card p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <Activity size={20} className="text-primary" />
        <h3 className="text-lg font-bold text-foreground">Recent Activity</h3>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 relative">
        <div className="absolute left-4 top-2 bottom-2 w-px bg-border/50" />
        
        {isLoading ? (
          <div className="flex justify-center py-8"><CircularProgress size={24} /></div>
        ) : activities.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-4">No recent activity.</p>
        ) : (
          <div className="space-y-6 relative z-10">
            {activities.map((act: any) => (
              <div key={act._id} className="flex gap-4 group">
                <div className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                  {getActionIcon(act.action)}
                </div>
                <div className="pt-1.5 flex-1">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">{act.user?.fullName || 'System'}</span> {act.details}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
