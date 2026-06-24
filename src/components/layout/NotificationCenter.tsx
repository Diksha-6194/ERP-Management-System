import React, { useState } from 'react';
import { IconButton, Badge, Popover, CircularProgress } from '@mui/material';
import { Bell, AlertCircle, TrendingUp, AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

export const NotificationCenter = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const { data: insightsRes, isLoading: loadingInsights } = useQuery({
    queryKey: ['insights-notifications'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/insights');
      return data;
    },
    refetchInterval: 60000
  });

  const { data: activitiesRes, isLoading: loadingActivities } = useQuery({
    queryKey: ['activities-notifications'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/activities');
      return data;
    },
    refetchInterval: 30000
  });

  const insights = insightsRes?.data?.filter((i: any) => i.type !== 'success') || [];
  const recentActivities = activitiesRes?.data?.slice(0, 3) || []; // Top 3
  
  const totalNotifications = insights.length + recentActivities.length;
  const isLoading = loadingInsights || loadingActivities;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  const getIcon = (type: string) => {
    switch (type) {
      case 'danger': return <AlertCircle className="text-red-500" size={16} />;
      case 'warning': return <AlertTriangle className="text-yellow-500" size={16} />;
      default: return <TrendingUp className="text-blue-500" size={16} />;
    }
  };

  return (
    <>
      <IconButton size="small" className="text-muted-foreground" onClick={handleClick}>
        <Badge badgeContent={totalNotifications} color="error">
          <Bell size={20} />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          className: "mt-4 w-80 max-h-96 overflow-y-auto bg-card text-card-foreground border border-border shadow-xl rounded-xl",
          style: { backgroundColor: 'var(--card)' }
        }}
      >
        <div className="p-4 border-b border-border/50 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <h3 className="font-semibold text-foreground">Notifications</h3>
          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">{totalNotifications} New</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-8"><CircularProgress size={24} /></div>
        ) : totalNotifications === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <Bell size={32} className="mx-auto mb-2 opacity-20" />
            <p className="text-sm">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {insights.map((insight: any, idx: number) => (
              <div key={`insight-${idx}`} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex gap-3">
                  <div className="mt-0.5">{getIcon(insight.type)}</div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{insight.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{insight.message}</p>
                    <Link to={insight.actionLink} onClick={handleClose} className="text-xs text-primary font-medium mt-2 inline-block hover:underline">
                      {insight.actionText} →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            
            {recentActivities.length > 0 && <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border-y border-border/50 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Activity</div>}
            
            {recentActivities.map((act: any) => (
              <div key={`act-${act._id}`} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex gap-3">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{act.user?.fullName || 'System'}</span> {act.details}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Popover>
    </>
  );
};
