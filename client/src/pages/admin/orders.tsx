import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Search, Loader2 } from "lucide-react";
import type { Order, Plan } from "@shared/schema";

type OrderWithPlan = Order & { plan: Plan };

export default function AdminOrders() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

  const { data: orders, isLoading } = useQuery<OrderWithPlan[]>({
    queryKey: ["/api/orders"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderIds, status }: { orderIds: string[]; status: string }) => {
      await Promise.all(
        orderIds.map((id) => apiRequest("PATCH", `/api/orders/${id}`, { status }))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      setSelectedOrders([]);
      toast({ title: "Success", description: "Orders updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update orders", variant: "destructive" });
    },
  });

  const filteredOrders = orders
    ?.filter((order) => {
      const matchesSearch =
        order.publicOrderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerPhone.includes(searchQuery);
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedOrders(filteredOrders?.map((o) => o.id) || []);
    } else {
      setSelectedOrders([]);
    }
  };

  const handleBulkStatusUpdate = (status: string) => {
    if (selectedOrders.length === 0) {
      toast({ title: "No orders selected", description: "Please select orders first", variant: "destructive" });
      return;
    }
    updateStatusMutation.mutate({ orderIds: selectedOrders, status });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; className: string }> = {
      pending: { variant: "outline", className: "bg-yellow-600/20 text-yellow-600 border-yellow-600/30" },
      payment_received: { variant: "outline", className: "bg-blue-600/20 text-blue-600 border-blue-600/30" },
      processing: { variant: "default", className: "bg-primary" },
      completed: { variant: "outline", className: "bg-green-600/20 text-green-600 border-green-600/30" },
      failed: { variant: "destructive", className: "" },
      cancelled: { variant: "secondary", className: "" },
    };
    const config = statusMap[status] || statusMap.pending;
    return (
      <Badge variant={config.variant} className={config.className}>
        {status.replace("_", " ")}
      </Badge>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Order Management</h2>
          <p className="text-muted-foreground">Manage and track all customer orders</p>
        </div>

        {/* Filters & Search */}
        <Card className="p-4 backdrop-blur-md bg-card/60 border-card-border">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by Order ID, Name, or Phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]" data-testid="select-status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="payment_received">Payment Received</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Bulk Actions */}
        {selectedOrders.length > 0 && (
          <Card className="p-4 backdrop-blur-md bg-primary/10 border-primary/30">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold">{selectedOrders.length} orders selected</span>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleBulkStatusUpdate("payment_received")} data-testid="button-bulk-payment-received">
                  Mark as Payment Received
                </Button>
                <Button size="sm" onClick={() => handleBulkStatusUpdate("processing")} data-testid="button-bulk-processing">
                  Mark as Processing
                </Button>
                <Button size="sm" onClick={() => handleBulkStatusUpdate("completed")} data-testid="button-bulk-completed">
                  Mark as Completed
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Orders Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <Card className="backdrop-blur-md bg-card/60 border-card-border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-4">
                      <Checkbox
                        checked={selectedOrders.length === filteredOrders?.length && filteredOrders.length > 0}
                        onCheckedChange={handleSelectAll}
                        data-testid="checkbox-select-all"
                      />
                    </th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Order ID</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Customer</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Phone</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Plan</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Amount</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Status</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Date</th>
                    <th className="px-4 py-4 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders?.map((order) => (
                    <tr 
                      key={order.id} 
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                      data-testid={`row-order-${order.id}`}
                    >
                      <td className="px-4 py-4">
                        <Checkbox
                          checked={selectedOrders.includes(order.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedOrders([...selectedOrders, order.id]);
                            } else {
                              setSelectedOrders(selectedOrders.filter((id) => id !== order.id));
                            }
                          }}
                          data-testid={`checkbox-${order.id}`}
                        />
                      </td>
                      <td className="px-4 py-4 font-mono text-sm">{order.publicOrderId}</td>
                      <td className="px-4 py-4">{order.customerName}</td>
                      <td className="px-4 py-4 font-mono text-sm">{order.customerPhone}</td>
                      <td className="px-4 py-4">
                        <span className="font-semibold">{order.plan.network} {order.plan.capacity}</span>
                      </td>
                      <td className="px-4 py-4 text-primary font-semibold">₦{order.amountPaid.toLocaleString()}</td>
                      <td className="px-4 py-4">{getStatusBadge(order.status)}</td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">
                        {new Date(order.createdAt!).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <Select
                          value={order.status}
                          onValueChange={(status) => 
                            updateStatusMutation.mutate({ orderIds: [order.id], status })
                          }
                        >
                          <SelectTrigger className="w-[140px]" data-testid={`select-status-${order.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="payment_received">Payment Received</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {filteredOrders?.length === 0 && !isLoading && (
          <div className="text-center py-20 text-muted-foreground">
            No orders found matching your criteria.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
