import React from 'react';
import { AlertCircle, TrendingUp, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';

interface Insight {
  type: 'warning' | 'danger' | 'info' | 'success';
  title: string;
  message: string;
  actionText: string;
  actionLink: string;
}

export const InsightsPanel: React.FC<{ insights: Insight[] }> = ({ insights }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'danger': return <AlertCircle className="text-red-500" size={24} />;
      case 'warning': return <AlertTriangle className="text-yellow-500" size={24} />;
      case 'success': return <CheckCircle2 className="text-green-500" size={24} />;
      default: return <TrendingUp className="text-blue-500" size={24} />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'danger': return 'bg-red-500/10 border-red-500/20';
      case 'warning': return 'bg-yellow-500/10 border-yellow-500/20';
      case 'success': return 'bg-green-500/10 border-green-500/20';
      default: return 'bg-blue-500/10 border-blue-500/20';
    }
  };

  return (
    <div className="glass-card p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-gradient-to-r from-purple-500 to-primary rounded-lg text-white shadow-lg">
          <TrendingUp size={20} />
        </div>
        <h3 className="text-lg font-bold text-foreground">AI Business Insights</h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {insights.map((insight, idx) => (
          <div key={idx} className={`p-4 rounded-xl border flex items-start gap-4 transition-all hover:scale-[1.02] ${getBg(insight.type)}`}>
            <div className="mt-1">{getIcon(insight.type)}</div>
            <div className="flex-1">
              <h4 className="font-semibold text-foreground mb-1">{insight.title}</h4>
              <p className="text-sm text-muted-foreground mb-3">{insight.message}</p>
              <Button 
                component={Link} 
                to={insight.actionLink} 
                size="small" 
                endIcon={<ArrowRight size={14} />}
                className="font-medium text-xs rounded-full"
                variant="outlined"
                color="inherit"
              >
                {insight.actionText}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
