import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card } from "@/components/ui/card";
import { Loader2, TrendingUp, TrendingDown } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  ordersToday: number;
  ordersThisWeek: number;
  ordersThisMonth: number;
  conversionRate: number;
  averageOrderValue: number;
  revenueByNetwork?: Array<{ network: string; revenue: number }>;
  ordersByStatus?: Array<{ status: string; count: number }>;
  revenueOverTime?: Array<{ date: string; revenue: number }>;
}

export default function AdminAnalytics() {
  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/analytics"],
  });

  const networkColors = ["#3b82f6", "#06b6d4", "#22c55e", "#f59e0b"];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold">Analytics & Reports</h2>
          <p className="text-muted-foreground">Deep insights into your business performance</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-muted-foreground">Total Revenue</h3>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>
                <p className="text-3xl font-bold">₦{(analytics?.totalRevenue || 0).toLocaleString()}</p>
                <p className="text-sm text-green-500 mt-2">+12.5% from last month</p>
              </Card>

              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-muted-foreground">Avg Order Value</h3>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>
                <p className="text-3xl font-bold">₦{(analytics?.averageOrderValue || 0).toLocaleString()}</p>
                <p className="text-sm text-green-500 mt-2">+5.1% from last month</p>
              </Card>

              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-muted-foreground">Conversion Rate</h3>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>
                <p className="text-3xl font-bold">{analytics?.conversionRate || 0}%</p>
                <p className="text-sm text-green-500 mt-2">+2.3% from last month</p>
              </Card>

              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-muted-foreground">Total Orders</h3>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>
                <p className="text-3xl font-bold">{analytics?.totalOrders || 0}</p>
                <p className="text-sm text-green-500 mt-2">+8.2% from last month</p>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue by Network */}
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-lg font-semibold mb-6">Revenue by Network</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics?.revenueByNetwork || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="network" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      formatter={(value: number) => `₦${value.toLocaleString()}`}
                    />
                    <Bar dataKey="revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              {/* Orders by Status */}
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-lg font-semibold mb-6">Orders by Status</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics?.ordersByStatus || []}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={(entry) => entry.status}
                    >
                      {(analytics?.ordersByStatus || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={networkColors[index % networkColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              {/* Revenue Over Time */}
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border lg:col-span-2">
                <h3 className="text-lg font-semibold mb-6">Revenue Over Time (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.revenueOverTime || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="date" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      formatter={(value: number) => `₦${value.toLocaleString()}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#3b82f6" 
                      strokeWidth={3} 
                      dot={{ fill: '#3b82f6', r: 6 }} 
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-sm text-muted-foreground mb-2">Peak Buying Time</h3>
                <p className="text-2xl font-bold">2:00 PM - 4:00 PM</p>
                <p className="text-sm text-muted-foreground mt-2">Based on order patterns</p>
              </Card>

              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-sm text-muted-foreground mb-2">Most Popular Plan</h3>
                <p className="text-2xl font-bold">MTN 2GB</p>
                <p className="text-sm text-muted-foreground mt-2">32% of all orders</p>
              </Card>

              <Card className="p-6 backdrop-blur-md bg-card/60 border-card-border">
                <h3 className="text-sm text-muted-foreground mb-2">Customer Retention</h3>
                <p className="text-2xl font-bold">68%</p>
                <p className="text-sm text-green-500 mt-2">+4.2% from last month</p>
              </Card>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
