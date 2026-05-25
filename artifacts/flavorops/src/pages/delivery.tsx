import { 
  useListDeliveryOrders, 
  getListDeliveryOrdersQueryKey,
  useGetDeliveryInsights,
  getGetDeliveryInsightsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bot, MapPin, Navigation, Clock } from "lucide-react";

export default function Delivery() {
  const { data: orders, isLoading: isLoadingOrders } = useListDeliveryOrders(
    { restaurantId: 1 },
    { query: { queryKey: getListDeliveryOrdersQueryKey({ restaurantId: 1 }) } }
  );

  const { data: insights, isLoading: isLoadingInsights } = useGetDeliveryInsights(
    { restaurantId: 1 },
    { query: { queryKey: getGetDeliveryInsightsQueryKey({ restaurantId: 1 }) } }
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered": return "bg-[#39ff14]/20 text-[#39ff14] border-[#39ff14]/30";
      case "in-transit": return "bg-secondary/20 text-secondary border-secondary/30";
      case "pending": return "bg-[#ff6b35]/20 text-[#ff6b35] border-[#ff6b35]/30";
      case "failed": return "bg-destructive/20 text-destructive border-destructive/30";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Delivery & Orders</h1>
          <p className="text-muted-foreground">Monitor multi-platform delivery performance and live orders.</p>
        </div>
      </header>

      {isLoadingInsights ? (
        <Skeleton className="h-40 w-full" />
      ) : insights ? (
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Best Platform</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-primary" />
                <span className="text-xl font-bold">{insights.bestPerformingPlatform}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">High Demand Area</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-secondary" />
                <span className="text-xl font-bold">{insights.highDemandArea}</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Peak Delivery Hour</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                <span className="text-xl font-bold">{insights.peakDeliveryHour}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/10 border-primary/30">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-primary">AI Insight</CardTitle>
              <Bot className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-foreground/90">{insights.aiRecommendation}</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Card className="bg-card border-border/50">
        <CardHeader>
          <CardTitle>Active Deliveries</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingOrders ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Platform</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Driver</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders?.map((order) => (
                  <TableRow key={order.id} className="border-border/50 hover:bg-muted/50">
                    <TableCell className="font-medium">{order.platform}</TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                      {order.items || "-"}
                    </TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(order.status)}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {order.driverName || "Assigning..."}
                    </TableCell>
                  </TableRow>
                ))}
                {!orders?.length && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No active deliveries right now.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
