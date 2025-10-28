import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Search, Loader2, CheckCircle2, Clock, Package, XCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Order, Plan } from "@shared/schema";

export default function TrackOrder() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [orderId, setOrderId] = useState("");
  const [searchPerformed, setSearchPerformed] = useState(false);

  const { data: order, isLoading } = useQuery<Order & { plan: Plan }>({
    queryKey: ["/api/orders/track", { phoneNumber, orderId }],
    enabled: searchPerformed && phoneNumber.length === 11 && orderId.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchPerformed(true);
  };

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { icon: any; color: string; label: string }> = {
      pending: { icon: Clock, color: "bg-yellow-600", label: "Pending" },
      payment_received: { icon: CheckCircle2, color: "bg-blue-600", label: "Payment Received" },
      processing: { icon: Package, color: "bg-primary", label: "Processing" },
      completed: { icon: CheckCircle2, color: "bg-green-600", label: "Completed" },
      failed: { icon: XCircle, color: "bg-red-600", label: "Failed" },
      cancelled: { icon: XCircle, color: "bg-gray-600", label: "Cancelled" },
    };
    return statusMap[status] || statusMap.pending;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-foreground">
      <div className="max-w-2xl mx-auto px-4 py-8 md:py-16">
        <Link href="/">
          <Button 
            variant="ghost" 
            className="mb-8 backdrop-blur-md bg-card/40 border border-card-border hover:bg-card/60 hover:-translate-x-1 transition-all"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>

        <Card className="p-8 backdrop-blur-md bg-card/60 border-card-border space-y-6">
          <div className="text-center space-y-2">
            <div className="text-4xl">📦</div>
            <h2 className="text-3xl font-bold">Track Your Order</h2>
            <p className="text-muted-foreground">Enter your phone number and order ID to check status</p>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="08012345678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
                pattern="[0-9]{11}"
                className="bg-background/50"
                data-testid="input-phone-number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="orderId">Order ID</Label>
              <Input
                id="orderId"
                placeholder="SAUKI-A1B2C3"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                required
                className="bg-background/50"
                data-testid="input-order-id"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-primary to-[#2563eb]"
              data-testid="button-track-order"
            >
              <Search className="w-4 h-4 mr-2" />
              Track Order
            </Button>
          </form>

          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {searchPerformed && !isLoading && order && (
            <div className="space-y-6 pt-6 border-t border-border animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Order Details</h3>
                <Badge className={getStatusInfo(order.status).color}>
                  {getStatusInfo(order.status).label}
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-semibold" data-testid="text-order-id">{order.publicOrderId}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Customer Name</span>
                  <span className="font-semibold">{order.customerName}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Phone Number</span>
                  <span className="font-semibold">{order.customerPhone}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Data Plan</span>
                  <span className="font-semibold">{order.plan.network} {order.plan.capacity}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="font-semibold text-primary">₦{order.amountPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Order Date</span>
                  <span className="font-semibold">
                    {new Date(order.createdAt!).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="space-y-3 pt-4">
                <h4 className="font-semibold">Order Progress</h4>
                <div className="space-y-3">
                  {['pending', 'payment_received', 'processing', 'completed'].map((status, index) => {
                    const statusInfo = getStatusInfo(status);
                    const statusIndex = ['pending', 'payment_received', 'processing', 'completed', 'failed', 'cancelled'].indexOf(order.status);
                    const currentIndex = ['pending', 'payment_received', 'processing', 'completed'].indexOf(status);
                    const isActive = currentIndex <= statusIndex;
                    const Icon = statusInfo.icon;

                    return (
                      <div key={status} className={`flex items-center gap-3 ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive ? statusInfo.color : 'bg-muted'}`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium">{statusInfo.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {searchPerformed && !isLoading && !order && (
            <div className="text-center py-8 text-muted-foreground">
              No order found with the provided details. Please check and try again.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
