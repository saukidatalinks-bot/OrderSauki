import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Plan } from "@shared/schema";

export default function Plans() {
  const [, setLocation] = useLocation();
  const [selectedNetwork, setSelectedNetwork] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popularity");

  const { data: plans, isLoading } = useQuery<Plan[]>({
    queryKey: ["/api/plans"],
  });

  const networks = ["all", "MTN", "Airtel", "Glo", "9mobile"];

  const filteredAndSortedPlans = plans
    ?.filter((plan) => plan.isActive && (selectedNetwork === "all" || plan.network === selectedNetwork))
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "data-low") return parseInt(a.capacity) - parseInt(b.capacity);
      if (sortBy === "data-high") return parseInt(b.capacity) - parseInt(a.capacity);
      // Popularity: badge "popular" first, then "best_value", then others
      const aVal = a.badge === "popular" ? 3 : a.badge === "best_value" ? 2 : 1;
      const bVal = b.badge === "popular" ? 3 : b.badge === "best_value" ? 2 : 1;
      return bVal - aVal;
    });

  const handleSelectPlan = (plan: Plan) => {
    localStorage.setItem("selectedPlan", JSON.stringify(plan));
    setLocation("/checkout");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-foreground">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-16">
        {/* Back Button */}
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

        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-4xl md:text-5xl font-bold">Choose Your Data Plan</h2>
          <p className="text-lg text-muted-foreground">Select the perfect data bundle for your needs</p>
        </div>

        {/* Filters & Sort - Sticky */}
        <div className="sticky top-4 z-40 mb-8 p-4 rounded-2xl backdrop-blur-md bg-card/80 border border-card-border shadow-lg">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Network Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {networks.map((network) => (
                <Button
                  key={network}
                  size="sm"
                  variant={selectedNetwork === network ? "default" : "outline"}
                  onClick={() => setSelectedNetwork(network)}
                  className={selectedNetwork === network ? "bg-primary" : ""}
                  data-testid={`filter-${network.toLowerCase()}`}
                >
                  {network === "all" ? "All Networks" : network}
                </Button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]" data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Popularity</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="data-low">Data: Low to High</SelectItem>
                <SelectItem value="data-high">Data: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Plans Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedPlans?.map((plan, index) => (
              <Card 
                key={plan.id}
                className={`relative p-6 backdrop-blur-md bg-card/60 border-card-border hover:bg-card/80 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 cursor-pointer ${
                  plan.badge === "popular" ? "ring-2 ring-primary" : ""
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => handleSelectPlan(plan)}
                data-testid={`card-plan-${plan.id}`}
              >
                {/* Badge Overlay */}
                {plan.badge && (
                  <div className="absolute top-4 right-4">
                    <Badge className={plan.badge === "popular" ? "bg-primary" : "bg-green-600"}>
                      {plan.badge === "popular" ? "Most Popular" : "Best Value"}
                    </Badge>
                  </div>
                )}

                {/* Network Badge */}
                <div className="mb-4">
                  <Badge variant="outline" className="font-semibold">
                    {plan.network}
                  </Badge>
                </div>

                {/* Plan Details */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-3xl font-bold">{plan.capacity}</h3>
                    <p className="text-2xl font-semibold text-primary mt-2">
                      ₦{plan.price.toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Valid for {plan.validity} days
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2 pt-4 border-t border-border">
                    {getFeatures(plan.capacity).map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Select Button */}
                  <Button 
                    className="w-full mt-4 bg-gradient-to-r from-primary to-[#2563eb]"
                    data-testid={`button-select-${plan.id}`}
                  >
                    Select Plan →
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {filteredAndSortedPlans?.length === 0 && !isLoading && (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">No plans available for the selected network.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function getFeatures(capacity: string): string[] {
  const size = parseInt(capacity);
  if (size <= 1) return ["Perfect for light browsing", "Social media", "Email & messaging"];
  if (size <= 2) return ["Ideal for daily use", "Video streaming", "Music downloads"];
  if (size <= 5) return ["Heavy browsing", "HD video streaming", "Large downloads"];
  return ["Unlimited browsing", "4K streaming", "Work from home ready"];
}
