import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, Sparkles, Mail, Users, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Email() {
  const { toast } = useToast();
  const [isSending, setIsSending] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      toast({
        title: "Email Sent",
        description: "Your campaign has been successfully queued for delivery.",
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Email & Automation</h1>
          <p className="text-muted-foreground">Manage promotions, bulk outreach, and marketer communications.</p>
        </div>
      </header>

      <Tabs defaultValue="bulk" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px] mb-8 bg-card border border-border/50">
          <TabsTrigger value="bulk" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">Bulk Outreach</TabsTrigger>
          <TabsTrigger value="marketer" className="data-[state=active]:bg-secondary/20 data-[state=active]:text-secondary">Marketer</TabsTrigger>
          <TabsTrigger value="promo" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">Promotions</TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-[#39ff14]/20 data-[state=active]:text-[#39ff14]">History</TabsTrigger>
        </TabsList>

        <TabsContent value="bulk">
          <Card className="bg-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary"/> Mass Marketer Outreach</CardTitle>
              <CardDescription>Send an email to all matched marketers at once.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSend} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject Line</Label>
                  <Input id="subject" placeholder="Opportunity: Social Media Manager for FlavorOps" className="bg-background" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message Body</Label>
                  <Textarea id="message" placeholder="Hi there, we're looking for a..." className="bg-background min-h-[200px]" required />
                </div>
                <div className="pt-4 flex justify-between items-center">
                  <Button type="button" variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI Generate Copy
                  </Button>
                  <Button type="submit" disabled={isSending} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {isSending ? "Sending..." : <><Send className="w-4 h-4 mr-2" /> Send to 12 Matches</>}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="marketer">
          <Card className="bg-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Mail className="w-5 h-5 text-secondary"/> Single Marketer Contact</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="text-muted-foreground text-sm py-12 text-center border border-dashed border-border rounded-lg">
                 Select a marketer from the Marketplace to send a direct message.
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="promo">
          <Card className="bg-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5 text-accent"/> Pick Promo Winner</CardTitle>
              <CardDescription>Let AI pick a winner from your recent social campaign.</CardDescription>
            </CardHeader>
            <CardContent className="text-center py-12">
               <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                 <Sparkles className="w-5 h-5 mr-2" />
                 Run AI Winner Selection
               </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card className="bg-card border-border/50">
             <CardContent className="py-12 text-center text-muted-foreground">
               Email history tracking will appear here.
             </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
