import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Copy, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Plan, Order } from "@shared/schema";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [step, setStep] = useState<"payment" | "form" | "confirm">("payment");
  const [copied, setCopied] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
  });

  useEffect(() => {
    const plan = localStorage.getItem("selectedPlan");
    if (plan) {
      setSelectedPlan(JSON.parse(plan));
    } else {
      setLocation("/plans");
    }
  }, [setLocation]);

  const copyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText("8164135836");
      setCopied(true);
      toast({
        title: "Account Number Copied!",
        description: "You can now paste it in your banking app",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Please copy manually: 8164135836",
        variant: "destructive",
      });
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.customerPhone.length !== 11) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid 11-digit phone number",
        variant: "destructive",
      });
      return;
    }
    setStep("confirm");
  };

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: { customerName: string; customerPhone: string; planId: string; amountPaid: number; status: string }) => {
      return await apiRequest<Order>("POST", "/api/orders", orderData);
    },
    onSuccess: (order) => {
      console.log("Order created:", order); // Debug log
      setCreatedOrder(order);
      
      if (!selectedPlan || !order.publicOrderId) {
        toast({
          title: "Error",
          description: "Order ID not generated. Please contact support.",
          variant: "destructive",
        });
        return;
      }

      const message = `Hello Sauki Data Link, I'd like to buy data.

*My Order Details:*

*Order ID:* ${order.publicOrderId}
*Name on Receipt:* ${formData.customerName}
*Phone Number:* ${formData.customerPhone}
*Product:* ${selectedPlan.capacity}
*Network:* ${selectedPlan.network}
*Amount Paid:* ₦${selectedPlan.price.toLocaleString()}

Thank You.`;

      const whatsappUrl = `https://wa.me/2348164135836?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank");
      
      toast({
        title: "Order Created Successfully!",
        description: `Your order ID is ${order.publicOrderId}`,
      });

      setTimeout(() => {
        setLocation("/");
      }, 1500);
    },
    onError: (error: any) => {
      console.error("Order creation error:", error);
      
      // Extract error message from the response body
      const errorMessage = error?.body?.message || error?.message || "Failed to create order. Please try again.";
      
      // Check if it's a duplicate order error
      if (errorMessage.includes("similar order") || errorMessage.includes("60 seconds")) {
        toast({
          title: "⏱️ Please Wait",
          description: errorMessage,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Order Failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    },
  });

  const handleConfirmOrder = () => {
    if (!selectedPlan) return;

    createOrderMutation.mutate({
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      planId: selectedPlan.id,
      amountPaid: selectedPlan.price,
      status: "pending",
    });
  };

  if (!selectedPlan) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-foreground">
      <div className="max-w-2xl mx-auto px-4 py-8 md:py-16">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          className="mb-8 backdrop-blur-md bg-card/40 border border-card-border hover:bg-card/60 hover:-translate-x-1 transition-all"
          onClick={() => step === "payment" ? setLocation("/plans") : setStep(step === "confirm" ? "form" : "payment")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Payment Guide */}
        {step === "payment" && (
          <Card className="p-8 backdrop-blur-md bg-card/60 border-card-border space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center space-y-2">
              <div className="text-4xl">💳</div>
              <h2 className="text-3xl font-bold">Payment Guide</h2>
              <p className="text-muted-foreground">Transfer payment to complete your purchase</p>
            </div>

            {/* Selected Plan Summary */}
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
              <h3 className="font-semibold mb-2">Your Selected Plan</h3>
              <div className="flex justify-between items-center">
                <span className="text-lg">{selectedPlan.network} {selectedPlan.capacity}</span>
                <span className="text-2xl font-bold text-primary">₦{selectedPlan.price.toLocaleString()}</span>
              </div>
            </div>

            {/* Payment Instructions */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold">1</div>
                <span className="font-semibold">Transfer Payment to Bank Account</span>
              </div>

              <div className="space-y-3 p-4 rounded-xl border border-border">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bank Name</span>
                  <span className="font-semibold">Opay</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-primary/10">
                  <div>
                    <span className="text-muted-foreground text-sm">Account Number</span>
                    <p className="text-xl font-bold">8164135836</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyAccountNumber}
                    className={copied ? "bg-green-600 text-white" : ""}
                    data-testid="button-copy-account"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Account Name</span>
                  <span className="font-semibold">Abdullahi Adam Usman</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-primary/10">
                  <span className="text-muted-foreground">Amount to Pay</span>
                  <span className="text-2xl font-bold text-primary">₦{selectedPlan.price.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold">2</div>
                <span className="font-semibold">Confirm Payment</span>
              </div>

              <p className="text-sm text-muted-foreground text-center">
                After making the transfer, click the button below to proceed with your order details.
              </p>

              <Button 
                className="w-full bg-gradient-to-r from-primary to-[#2563eb]"
                onClick={() => setStep("form")}
                data-testid="button-proceed-form"
              >
                I Have Sent the Money →
              </Button>
            </div>
          </Card>
        )}

        {/* Order Form */}
        {step === "form" && (
          <Card className="p-8 backdrop-blur-md bg-card/60 border-card-border space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Complete Your Order</h2>
              <p className="text-muted-foreground">Fill in your details to receive your data bundle</p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="customerName">Name on Receipt *</Label>
                <Input
                  id="customerName"
                  placeholder="Name as shown on transaction receipt"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  required
                  className="bg-background/50"
                  data-testid="input-customer-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number (to receive data) *</Label>
                <Input
                  id="customerPhone"
                  type="tel"
                  placeholder="08012345678"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  required
                  pattern="[0-9]{11}"
                  className="bg-background/50"
                  data-testid="input-phone-number"
                />
                <p className="text-xs text-muted-foreground">Enter 11-digit phone number</p>
              </div>

              <div className="space-y-2">
                <Label>Selected Product *</Label>
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/20" data-testid="text-selected-bundle">
                  {selectedPlan.network} {selectedPlan.capacity} - ₦{selectedPlan.price.toLocaleString()}
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-primary to-[#2563eb]"
                data-testid="button-submit-order"
              >
                Review Order →
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                🛡️ Your information is secure and never shared
              </p>
            </form>
          </Card>
        )}

        {/* Confirmation */}
        {step === "confirm" && (
          <Card className="p-8 backdrop-blur-md bg-card/60 border-card-border space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center space-y-2">
              <div className="text-4xl">📋</div>
              <h2 className="text-3xl font-bold">Confirm Your Order</h2>
              <p className="text-muted-foreground">Please review your order details before confirming</p>
            </div>

            <div className="space-y-4 p-6 rounded-xl border border-border">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Name on Receipt</span>
                <span className="font-semibold" data-testid="text-confirm-name">{formData.customerName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Phone Number</span>
                <span className="font-semibold" data-testid="text-confirm-phone">{formData.customerPhone}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Network Provider</span>
                <span className="font-semibold" data-testid="text-confirm-network">{selectedPlan.network}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Data Plan</span>
                <span className="font-semibold" data-testid="text-confirm-plan">{selectedPlan.network} {selectedPlan.capacity}</span>
              </div>
              <div className="flex justify-between py-3 mt-4">
                <span className="text-lg font-semibold">Total Amount</span>
                <span className="text-2xl font-bold text-primary" data-testid="text-confirm-total">₦{selectedPlan.price.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-4">
              <Button 
                className="w-full py-6 text-lg bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                onClick={handleConfirmOrder}
                disabled={createOrderMutation.isPending}
                data-testid="button-confirm-order"
              >
                {createOrderMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5 mr-2" />
                    Confirm Order & Send to WhatsApp
                  </>
                )}
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                You will be redirected to WhatsApp immediately to complete your order
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
