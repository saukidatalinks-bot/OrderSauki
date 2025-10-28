import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card } from "@/components/ui/card";
import { DollarSign, ShoppingCart, TrendingUp, Users, Loader2 } from "lucide-react";

interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  ordersToday: number;
  ordersThisWeek: number;
  ordersThisMonth: number;
  conversionRate: number;
  averageOrderValue: number;
}

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/analytics"],
  });

  const kpis = [
    {
      title: "Total Revenue",
      value: `₦${(analytics?.totalRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      trend: "+12.5%",
      color: "text-green-500",
    },
    {
      title: "Total Orders",
      value: analytics?.totalOrders || 0,
      icon: ShoppingCart,
      trend: `${analytics?.ordersToday || 0} today`,
      color: "text-blue-500",
    },
    {
      title: "Conversion Rate",
      value: `${analytics?.conversionRate || 0}%`,
      icon: TrendingUp,
      trend: "+2.3%",
      color: "text-purple-500",
    },
    {
      title: "Avg Order Value",
      value: `₦${(analytics?.averageOrderValue || 0).toLocaleString()}`,
      icon: Users,
      trend: "+5.1%",
      color: "text-cyan-500",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold">Dashboard Overview</h2>
          <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {kpis.map((kpi, index) => {
                const Icon = kpi.icon;
                return (
                  <Card 
                    key={index}
                    className="p-6 backdrop-blur-md bg-card/60 border-card-border hover:bg-card/80 transition-all"
                    data-testid={`kpi-${index}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">{kpi.title}</p>
                        <p className="text-2xl font-bold mb-2">{kpi.value}</p>
                        <p className={`text-sm ${kpi.color}`}>{kpi.trend}</p>
                      </div>
                      <div className={`w-12 h-12 rounded-full bg-${kpi.color.split('-')[1]}-500/20 flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${kpi.color}`} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-lg font-semibold mb-4">Orders This Week</h3>
                <p className="text-4xl font-bold text-primary">{analytics?.ordersThisWeek || 0}</p>
              </Card>
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-lg font-semibold mb-4">Orders This Month</h3>
                <p className="text-4xl font-bold text-primary">{analytics?.ordersThisMonth || 0}</p>
              </Card>
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-lg font-semibold mb-4">Orders Today</h3>
                <p className="text-4xl font-bold text-primary">{analytics?.ordersToday || 0}</p>
              </Card>
            </div>

            {/* Quick Info */}
            <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
              <h3 className="text-lg font-semibold mb-4">System Status</h3>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-muted-foreground">All systems operational</span>
              </div>
            </Card>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
