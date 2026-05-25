import { useGetRestaurantDashboard, getGetRestaurantDashboardQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, TrendingUp, Users, Clock, Bike, Bot } from "lucide-react";

export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetRestaurantDashboard(1, {
    query: { enabled: true, queryKey: getGetRestaurantDashboardQueryKey(1) }
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Main Dashboard</h1>
          <p className="text-muted-foreground">Welcome back to FlavorOps command center.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/ai-report">View Daily Report</Link>
          </Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Ask AI
          </Button>
        </div>
      </header>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : dashboard ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Today's Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">${dashboard.todayRevenue.toFixed(2)}</div>
                {dashboard.revenueGrowth && (
                  <p className="text-xs text-[#39ff14] mt-1">+{dashboard.revenueGrowth}% from yesterday</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Today's Covers</CardTitle>
                <Users className="h-4 w-4 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{dashboard.todayCovers}</div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Reservations</CardTitle>
                <Clock className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{dashboard.pendingReservations}</div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Deliveries</CardTitle>
                <Bike className="h-4 w-4 text-[#39ff14]" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{dashboard.activeDeliveries}</div>
              </CardContent>
            </Card>
          </div>

          {dashboard.aiInsight && (
            <Card className="border-primary/50 bg-primary/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <CardHeader className="pb-2 flex flex-row items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg text-primary">FlavorOps AI Insight</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/90">{dashboard.aiInsight}</p>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <div>No data available</div>
      )}
    </div>
  );
}
