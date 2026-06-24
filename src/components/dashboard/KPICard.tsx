import React from 'react';
import CountUpModule from 'react-countup';
const CountUp = (CountUpModule as any).default || CountUpModule;

interface KPICardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: React.ReactNode;
  trend?: { value: number; isPositive: boolean };
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, prefix = '', suffix = '', icon, trend }) => {
  return (
    <div className="glass-card p-6 flex items-start justify-between relative overflow-hidden group">
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
      
      <div className="z-10">
        <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-foreground">
          {prefix}<CountUp end={value} decimals={value % 1 !== 0 ? 2 : 0} separator="," duration={2.5} />{suffix}
        </h3>
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span>{Math.abs(trend.value)}%</span>
            <span className="text-muted-foreground text-xs font-normal ml-1">vs last month</span>
          </div>
        )}
      </div>
      
      <div className="p-3 bg-primary/10 rounded-xl text-primary z-10 shadow-inner">
        {icon}
      </div>
    </div>
  );
};
