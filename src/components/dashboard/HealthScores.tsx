import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { CircularProgress } from '@mui/material';
import { Activity, Heart, Package, Users } from 'lucide-react';

export const HealthScores = () => {
  const { data: response, isLoading } = useQuery({
    queryKey: ['business-health'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/business-health');
      return data;
    }
  });

  if (isLoading) return <div className="glass-card h-48 flex justify-center items-center"><CircularProgress /></div>;

  const health = response?.data;

  const getScoreStroke = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const ScoreCircle = ({ score, title, icon: Icon }: any) => (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center mb-3">
        <svg className="w-20 h-20 transform -rotate-90">
          <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200 dark:text-slate-800" />
          <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent"
            strokeDasharray={36 * 2 * Math.PI} strokeDashoffset={36 * 2 * Math.PI - (score / 100) * 36 * 2 * Math.PI}
            className={`${getScoreStroke(score)} transition-all duration-1000 ease-out`} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold">{score}</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Icon size={14} className="text-muted-foreground" />
        {title}
      </div>
    </div>
  );

  return (
    <div className="glass-card p-6 h-full flex flex-col justify-center">
      <div className="flex items-center gap-2 mb-4">
        <Activity size={20} className="text-primary" />
        <h3 className="text-lg font-bold">Business Health Index</h3>
      </div>
      <div className="grid grid-cols-3 gap-2 divide-x divide-border/50">
        <ScoreCircle score={health?.overallScore || 0} title="Overall" icon={Heart} />
        <ScoreCircle score={health?.stockScore || 0} title="Inventory" icon={Package} />
        <ScoreCircle score={health?.customerScore || 0} title="Customers" icon={Users} />
      </div>
    </div>
  );
};
