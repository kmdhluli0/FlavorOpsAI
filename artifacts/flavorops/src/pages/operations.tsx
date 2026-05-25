import { useState } from "react";
import { 
  useListReservations, 
  getListReservationsQueryKey,
  useGetUpcomingReservations,
  getGetUpcomingReservationsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Clock, Users, Flame } from "lucide-react";

export default function Operations() {
  const { data: reservations, isLoading } = useListReservations(
    { restaurantId: 1 }, 
    { query: { queryKey: getListReservationsQueryKey({ restaurantId: 1 }) } }
  );

  const { data: upcomingFlow } = useGetUpcomingReservations(
    { restaurantId: 1 },
    { query: { queryKey: getGetUpcomingReservationsQueryKey({ restaurantId: 1 }) } }
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed": return "bg-[#39ff14]/20 text-[#39ff14] border-[#39ff14]/30";
      case "pending": return "bg-[#ff6b35]/20 text-[#ff6b35] border-[#ff6b35]/30";
      case "cancelled": return "bg-destructive/20 text-destructive border-destructive/30";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Operations AI</h1>
          <p className="text-muted-foreground">Manage flow, predict loads, and handle reservations.</p>
        </div>
        <div className="flex gap-2">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            New Reservation
          </Button>
        </div>
      </header>

      {upcomingFlow && (
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card className="bg-card border-accent/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Expected Peak Hour</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                <span className="text-2xl font-bold">{upcomingFlow.expectedPeakHour}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-secondary/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Kitchen Load</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-secondary" />
                <span className="text-2xl font-bold capitalize">{upcomingFlow.kitchenLoad}</span>
              </div>
            </CardContent>
          </Card>

          {upcomingFlow.aiWarning && (
            <Card className="bg-primary/10 border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-primary">AI Alert</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/90">{upcomingFlow.aiWarning}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Card className="bg-card border-border/50">
        <CardHeader>
          <CardTitle>Today's Reservations</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Time</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservations?.map((res) => (
                  <TableRow key={res.id} className="border-border/50 hover:bg-muted/50">
                    <TableCell className="font-medium">{res.time}</TableCell>
                    <TableCell>{res.customerName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-muted-foreground" />
                        {res.partySize}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(res.status)}>
                        {res.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                      {res.specialRequests || "-"}
                    </TableCell>
                  </TableRow>
                ))}
                {!reservations?.length && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No reservations found for today.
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
