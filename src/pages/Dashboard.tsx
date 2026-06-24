import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { PageHeader } from '../components/ui/PageHeader';
import { KPICard } from '../components/dashboard/KPICard';
import { RevenueChart } from '../components/dashboard/RevenueChart';
import { InsightsPanel } from '../components/dashboard/InsightsPanel';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { HealthScores } from '../components/dashboard/HealthScores';
import { AIAssistantChat } from '../components/dashboard/AIAssistantChat';
import { DollarSign, Package, Users, ShoppingCart } from 'lucide-react';
import { CircularProgress } from '@mui/material';

export const Dashboard = () => {
  const { data: dashResponse, isLoading: dashLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/dashboard');
      return data;
    }
  });

  const { data: insightsResponse, isLoading: insightsLoading } = useQuery({
    queryKey: ['insights'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/insights');
      return data;
    }
  });

  const { data: predictionsResponse } = useQuery({
    queryKey: ['predictions'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/predictions');
      return data;
    }
  });

  const stats = dashResponse?.data;
  const insights = insightsResponse?.data || [];
  const predictions = predictionsResponse?.data;

  const combinedInsights = [
    ...insights,
    ...(predictions?.nextMonthPrediction ? [{
      type: 'success',
      title: 'Revenue Projection',
      message: `Based on current velocity, next month's revenue is projected to be $${Math.round(predictions.nextMonthPrediction).toLocaleString()}.`,
      actionText: 'View Sales',
      actionLink: '/sales-orders'
    }] : []),
    ...(predictions?.stockOutRisks?.length > 0 ? [{
      type: 'warning',
      title: 'Stockout Risk',
      message: `${predictions.stockOutRisks.length} products are projected to run out of stock next week.`,
      actionText: 'Plan Reorder',
      actionLink: '/purchase-orders'
    }] : [])
  ];

  if (dashLoading) {
    return <div className="h-full flex items-center justify-center"><CircularProgress /></div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Executive Analytics" 
        description="Real-time overview of your enterprise performance and AI-driven business insights." 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Total Revenue" 
          value={stats?.totalRevenue || 0} 
          prefix="$" 
          icon={<DollarSign size={24} />} 
          trend={{ value: 12.5, isPositive: true }} 
        />
        <KPICard 
          title="Inventory Value" 
          value={stats?.inventoryValue || 0} 
          prefix="$" 
          icon={<Package size={24} />} 
          trend={{ value: 4.2, isPositive: true }} 
        />
        <KPICard 
          title="Total Orders" 
          value={stats?.totalOrders || 0} 
          icon={<ShoppingCart size={24} />} 
          trend={{ value: 2.1, isPositive: false }} 
        />
        <KPICard 
          title="Active Customers" 
          value={stats?.totalCustomers || 0} 
          icon={<Users size={24} />} 
          trend={{ value: 8.4, isPositive: true }} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={stats?.monthlyRevenue || []} />
        </div>
        <div className="lg:col-span-1 h-[400px]">
          {insightsLoading ? (
            <div className="glass-card h-full flex items-center justify-center"><CircularProgress /></div>
          ) : (
            <InsightsPanel insights={combinedInsights} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 h-[400px]">
          <ActivityFeed />
        </div>
        <div className="lg:col-span-1 h-[400px]">
          <AIAssistantChat />
        </div>
        <div className="lg:col-span-1 h-[400px]">
          <HealthScores />
        </div>
      </div>
    </div>
  );
};
