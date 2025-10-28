import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Plus, Edit, Loader2 } from "lucide-react";
import type { Plan, InsertPlan } from "@shared/schema";

export default function AdminPlans() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  const { data: plans, isLoading } = useQuery<Plan[]>({
    queryKey: ["/api/plans"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertPlan) => {
      await apiRequest("POST", "/api/plans", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans"] });
      setIsCreateOpen(false);
      toast({ title: "Success", description: "Plan created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create plan", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertPlan> }) => {
      await apiRequest("PATCH", `/api/plans/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans"] });
      setEditingPlan(null);
      toast({ title: "Success", description: "Plan updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update plan", variant: "destructive" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      await apiRequest("PATCH", `/api/plans/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans"] });
      toast({ title: "Success", description: "Plan status updated" });
    },
  });

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Plan Management</h2>
            <p className="text-muted-foreground">Manage your data plans and pricing</p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-[#2563eb]" data-testid="button-create-plan">
                <Plus className="w-4 h-4 mr-2" />
                Create Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="backdrop-blur-md bg-card/95">
              <DialogHeader>
                <DialogTitle>Create New Plan</DialogTitle>
              </DialogHeader>
              <PlanForm onSubmit={(data) => createMutation.mutate(data)} isPending={createMutation.isPending} />
            </DialogContent>
          </Dialog>
        </div>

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
                    <th className="px-6 py-4 text-left text-sm font-semibold">Network</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Capacity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Price</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Validity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Badge</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Active</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {plans?.map((plan) => (
                    <tr 
                      key={plan.id} 
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                      data-testid={`row-plan-${plan.id}`}
                    >
                      <td className="px-6 py-4">
                        <Badge variant="outline">{plan.network}</Badge>
                      </td>
                      <td className="px-6 py-4 font-semibold">{plan.capacity}</td>
                      <td className="px-6 py-4 text-primary font-semibold">₦{plan.price.toLocaleString()}</td>
                      <td className="px-6 py-4">{plan.validity} days</td>
                      <td className="px-6 py-4">
                        {plan.badge ? (
                          <Badge className={plan.badge === "popular" ? "bg-primary" : "bg-green-600"}>
                            {plan.badge}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Switch
                          checked={plan.isActive}
                          onCheckedChange={(checked) => 
                            toggleActiveMutation.mutate({ id: plan.id, isActive: checked })
                          }
                          data-testid={`switch-active-${plan.id}`}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <Dialog open={editingPlan?.id === plan.id} onOpenChange={(open) => !open && setEditingPlan(null)}>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => setEditingPlan(plan)}
                              data-testid={`button-edit-${plan.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="backdrop-blur-md bg-card/95">
                            <DialogHeader>
                              <DialogTitle>Edit Plan</DialogTitle>
                            </DialogHeader>
                            <PlanForm
                              initialData={plan}
                              onSubmit={(data) => updateMutation.mutate({ id: plan.id, data })}
                              isPending={updateMutation.isPending}
                            />
                          </DialogContent>
                        </Dialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

interface PlanFormProps {
  initialData?: Plan;
  onSubmit: (data: InsertPlan) => void;
  isPending: boolean;
}

function PlanForm({ initialData, onSubmit, isPending }: PlanFormProps) {
  const [formData, setFormData] = useState<InsertPlan>(
    initialData || {
      network: "MTN",
      capacity: "",
      price: 0,
      validity: 30,
      isActive: true,
      badge: null,
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="network">Network</Label>
        <Select 
          value={formData.network} 
          onValueChange={(value) => setFormData({ ...formData, network: value })}
        >
          <SelectTrigger data-testid="select-network">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MTN">MTN</SelectItem>
            <SelectItem value="Airtel">Airtel</SelectItem>
            <SelectItem value="Glo">Glo</SelectItem>
            <SelectItem value="9mobile">9mobile</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="capacity">Capacity</Label>
        <Input
          id="capacity"
          placeholder="e.g., 1GB, 2GB, 5GB"
          value={formData.capacity}
          onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
          required
          data-testid="input-capacity"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="price">Price (₦)</Label>
        <Input
          id="price"
          type="number"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
          required
          data-testid="input-price"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="validity">Validity (days)</Label>
        <Input
          id="validity"
          type="number"
          value={formData.validity}
          onChange={(e) => setFormData({ ...formData, validity: parseInt(e.target.value) })}
          required
          data-testid="input-validity"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="badge">Badge (optional)</Label>
        <Select 
          value={formData.badge || "none"} 
          onValueChange={(value) => setFormData({ ...formData, badge: value === "none" ? null : value })}
        >
          <SelectTrigger data-testid="select-badge">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="popular">Popular</SelectItem>
            <SelectItem value="best_value">Best Value</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-primary to-[#2563eb]"
        disabled={isPending}
        data-testid="button-submit-plan"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : initialData ? "Update Plan" : "Create Plan"}
      </Button>
    </form>
  );
}
