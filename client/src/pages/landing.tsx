import { Link } from "wouter";
import { Zap, Clock, Shield, Check, ArrowRight } from "lucide-react"; // Added ArrowRight import
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] text-foreground">
      {/* Version Badge */}
      <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-full bg-gradient-to-r from-primary to-[#2563eb] text-white text-sm font-bold shadow-lg animate-pulse">
        v14.0
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-16 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1e40af]/10 via-transparent to-[#06b6d4]/10 animate-pulse" style={{ animationDuration: '10s' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/40 to-transparent" />

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 text-sm font-semibold animate-in fade-in slide-in-from-bottom-4 duration-700"
            data-testid="badge-instant-delivery"
          >
            <Zap className="w-4 h-4 text-primary" />
            INSTANT DELIVERY
          </div>

          {/* Hero Title */}
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            SAUKI DATA
            <br />
            <span className="bg-gradient-to-r from-primary via-[#06b6d4] to-primary bg-clip-text text-transparent">
              Lightning Fast Delivery
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            Get your data bundle instantly. Fast, reliable, and available 24/7.
          </p>

          {/* CTA Button */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            <Link href="/plans">
              <Button
                size="lg"
                className="text-lg px-8 py-6 bg-gradient-to-r from-primary to-[#2563eb] hover:shadow-2xl hover:shadow-primary/50 hover:-translate-y-1 transition-all duration-300"
                data-testid="button-order-now"
              >
                Order Now
                <span className="ml-2">→</span>
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mt-16 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
            {[
              { icon: Zap, title: "Instant Delivery", desc: "Seconds away" },
              { icon: Clock, title: "24/7 Support", desc: "Always here" },
              { icon: Shield, title: "Secure", desc: "Protected data" },
              { icon: Check, title: "100% Reliable", desc: "Guaranteed" }
            ].map((item, i) => (
              <div
                key={i}
                className="flex flex-col items-center space-y-3 p-4 rounded-2xl backdrop-blur-sm bg-card/50 border border-card-border hover:bg-card/80 transition-all duration-300"
                data-testid={`trust-item-${i}`}
              >
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Live Metrics Bar */}
          <div className="mt-12 p-6 rounded-2xl backdrop-blur-md bg-card/60 border border-card-border animate-in fade-in slide-in-from-bottom-4 duration-700 delay-700">
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="font-semibold">12,345+ Bundles Sold Today</span>
              </div>
              <div className="hidden md:block w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="font-semibold">99.8% Instant Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Access Link */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-900">
          <Link href="/admin/login">
            <Button variant="ghost" className="text-sm text-muted-foreground hover:text-primary">
              Admin Access →
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 py-4 bg-background/80 backdrop-blur-sm border-t border-border">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2025 SAUKI DATA. All rights reserved. | Powered by <span className="text-primary font-semibold">Abdallah Nangere</span>
        </div>
      </footer>
    </div>
  );
}