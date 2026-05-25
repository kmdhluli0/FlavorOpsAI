import { 
  useListFeedback, 
  getListFeedbackQueryKey,
  useGetFeedbackSentimentSummary,
  getGetFeedbackSentimentSummaryQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { MessageSquare, Star, ThumbsUp, ThumbsDown } from "lucide-react";

export default function Customers() {
  const { data: summary, isLoading: isLoadingSummary } = useGetFeedbackSentimentSummary(
    { restaurantId: 1 },
    { query: { queryKey: getGetFeedbackSentimentSummaryQueryKey({ restaurantId: 1 }) } }
  );

  const { data: feedbacks, isLoading: isLoadingFeedback } = useListFeedback(
    { restaurantId: 1 },
    { query: { queryKey: getListFeedbackQueryKey({ restaurantId: 1 }) } }
  );

  const pieData = summary ? [
    { name: 'Positive', value: summary.positiveCount, color: 'hsl(111 100% 54%)' },
    { name: 'Neutral', value: summary.neutralCount, color: 'hsl(var(--muted-foreground))' },
    { name: 'Negative', value: summary.negativeCount, color: 'hsl(var(--destructive))' }
  ] : [];

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive": return <Badge className="bg-[#39ff14]/20 text-[#39ff14] border-[#39ff14]/30 hover:bg-[#39ff14]/30"><ThumbsUp className="w-3 h-3 mr-1"/> Positive</Badge>;
      case "negative": return <Badge className="bg-destructive/20 text-destructive border-destructive/30 hover:bg-destructive/30"><ThumbsDown className="w-3 h-3 mr-1"/> Negative</Badge>;
      default: return <Badge variant="outline" className="text-muted-foreground border-border">Neutral</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Customer Experience AI</h1>
          <p className="text-muted-foreground">Analyze sentiment, manage feedback, and track loyalty.</p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-card border-border/50 md:col-span-1 flex flex-col">
          <CardHeader>
            <CardTitle>Sentiment Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {isLoadingSummary ? (
              <Skeleton className="w-full h-[250px] rounded-full" />
            ) : summary ? (
              <div className="h-[250px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none pb-8">
                  <span className="text-3xl font-bold text-foreground">{summary.averageRating.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground flex items-center"><Star className="w-3 h-3 mr-1 fill-primary text-primary" />Avg Rating</span>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="bg-card border-border/50 md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingFeedback ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {feedbacks?.map((fb) => (
                  <div key={fb.id} className="p-4 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{fb.customerName}</span>
                        <span className="flex items-center text-yellow-500 text-sm">
                          <Star className="w-3 h-3 fill-yellow-500 mr-1" />
                          {fb.rating}
                        </span>
                      </div>
                      {getSentimentBadge(fb.sentiment)}
                    </div>
                    <p className="text-sm text-foreground/80">{fb.comment}</p>
                    <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                      <MessageSquare className="w-3 h-3" />
                      {fb.source || 'Direct'} • {new Date(fb.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
