import { useState } from "react";
import {
  useListMarketers,
  getListMarketersQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, MapPin, DollarSign, Star, ShieldCheck, AlertCircle, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PaymentModal from "@/components/PaymentModal";

export default function Marketplace() {
  const [search, setSearch] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const [feeAgreed, setFeeAgreed] = useState(false);
  const [showFeeWarning, setShowFeeWarning] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedMarketer, setSelectedMarketer] = useState<string>("");
  const { toast } = useToast();

  const { data: marketers, isLoading } = useListMarketers(
    {},
    { query: { queryKey: getListMarketersQueryKey({}) } }
  );

  const getExperienceColor = (level: string) => {
    switch (level.toLowerCase()) {
      case "beginner":     return "bg-[#39ff14]/20 text-[#39ff14] border-[#39ff14]/30";
      case "intermediate": return "bg-[#ff6b35]/20 text-[#ff6b35] border-[#ff6b35]/30";
      case "expert":       return "bg-[#e91e8c]/20 text-[#e91e8c] border-[#e91e8c]/30";
      default:             return "bg-secondary/20 text-secondary border-secondary/30";
    }
  };

  const filtered = marketers?.filter((m) => {
    const matchesSearch =
      search === "" ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.location.toLowerCase().includes(search.toLowerCase());
    const matchesExp =
      experienceFilter === "all" ||
      m.experienceLevel.toLowerCase() === experienceFilter;
    return matchesSearch && matchesExp;
  });

  const handleHire = (name: string) => {
    if (!feeAgreed) {
      setShowFeeWarning(true);
      toast({
        title: "Agreement Required",
        description: "Please read and agree to the placement fee terms before hiring a marketer.",
        variant: "destructive",
      });
      return;
    }
    setShowFeeWarning(false);
    setSelectedMarketer(name);
    setPaymentOpen(true);
  };

  const handlePaymentComplete = () => {
    toast({
      title: "Hire Request Sent!",
      description: `Your hire request for ${selectedMarketer} has been submitted successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <header className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Marketing Marketplace</h1>
          <p className="text-muted-foreground">Find and hire top-tier growth talent for your restaurant.</p>
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Search by name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56 bg-card border-border"
          />
          <Select value={experienceFilter} onValueChange={setExperienceFilter}>
            <SelectTrigger className="w-40 bg-card border-border">
              <SelectValue placeholder="Experience" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="expert">Expert</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* ── Placement Fee Agreement ── */}
      <div
        className={`rounded-xl border px-5 py-4 flex items-start gap-4 transition-colors ${
          showFeeWarning && !feeAgreed
            ? "border-red-500/60 bg-red-500/5"
            : feeAgreed
            ? "border-[#39ff14]/40 bg-[#39ff14]/5"
            : "border-border/50 bg-card/60"
        }`}
      >
        <div className="mt-0.5">
          {feeAgreed ? (
            <ShieldCheck className="w-5 h-5 text-[#39ff14]" />
          ) : (
            <AlertCircle className={`w-5 h-5 ${showFeeWarning && !feeAgreed ? "text-red-400" : "text-[#ff6b35]"}`} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground mb-0.5">
            Placement Fee Agreement — R100 per hire
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            By hiring a marketer through this marketplace, you agree to pay a once-off platform
            placement fee of{" "}
            <span className="font-semibold text-[#ff6b35]">R100</span> when the marketer is
            requested to start work. Payable via Zapper, Mastercard, or PayFast. This fee is
            non-refundable and is payable before the engagement begins.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 mt-0.5">
          <Checkbox
            id="fee-agree"
            checked={feeAgreed}
            onCheckedChange={(v) => {
              setFeeAgreed(!!v);
              if (v) setShowFeeWarning(false);
            }}
            className="border-border data-[state=checked]:bg-[#39ff14] data-[state=checked]:border-[#39ff14]"
          />
          <label
            htmlFor="fee-agree"
            className="text-xs font-medium text-foreground cursor-pointer select-none whitespace-nowrap"
          >
            I agree
          </label>
        </div>
      </div>

      {/* ── Marketer Cards ── */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered?.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          No marketers match your search. Try adjusting your filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered?.map((marketer) => (
            <Card
              key={marketer.id}
              className="bg-card border-border/50 flex flex-col hover:border-[#e91e8c]/40 transition-all duration-200"
            >
              <CardHeader className="flex flex-row items-start gap-4 pb-2">
                <Avatar className="h-12 w-12 border border-border shrink-0">
                  <AvatarImage src={marketer.avatarUrl || ""} />
                  <AvatarFallback className="bg-muted text-muted-foreground text-sm font-bold">
                    {marketer.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base leading-tight">{marketer.name}</CardTitle>
                  <div className="flex items-center text-xs text-muted-foreground mt-1">
                    <MapPin className="w-3 h-3 mr-1 shrink-0" />
                    {marketer.location}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={`text-xs shrink-0 ${getExperienceColor(marketer.experienceLevel)}`}
                >
                  {marketer.experienceLevel}
                </Badge>
              </CardHeader>

              <CardContent className="flex-1 space-y-3">
                <p className="text-xs text-foreground/70 line-clamp-2">{marketer.bio}</p>

                <div className="flex flex-wrap gap-1.5">
                  {marketer.skills.slice(0, 3).map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="text-xs bg-muted/40 text-muted-foreground border-border/30"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="flex flex-col items-center rounded-lg bg-muted/20 py-1.5 px-1">
                    <DollarSign className="w-3 h-3 text-[#ff6b35] mb-0.5" />
                    <span className="text-xs font-semibold text-foreground">
                      R{marketer.monthlyRate.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-muted-foreground">/month</span>
                  </div>
                  <div className="flex flex-col items-center rounded-lg bg-muted/20 py-1.5 px-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 mb-0.5" />
                    <span className="text-xs font-semibold text-foreground">{marketer.rating}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {marketer.reviewCount} reviews
                    </span>
                  </div>
                  <div className="flex flex-col items-center rounded-lg bg-muted/20 py-1.5 px-1">
                    <Users className="w-3 h-3 text-[#00d4ff] mb-0.5" />
                    <span className="text-xs font-semibold text-foreground">
                      {marketer.instagramFollowers
                        ? `${(marketer.instagramFollowers / 1000).toFixed(0)}k`
                        : "—"}
                    </span>
                    <span className="text-[10px] text-muted-foreground">followers</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      marketer.available ? "bg-[#39ff14]" : "bg-muted-foreground"
                    }`}
                  />
                  <span className="text-xs text-muted-foreground">
                    {marketer.available ? "Available now" : "Currently booked"}
                  </span>
                </div>
              </CardContent>

              <CardFooter className="pt-3 border-t border-border/40">
                <Button
                  className={`w-full text-sm transition-all ${
                    feeAgreed
                      ? "bg-[#e91e8c] hover:bg-[#e91e8c]/80 text-white"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                  }`}
                  onClick={() => handleHire(marketer.name)}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Hire Marketer
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* ── Payment Modal ── */}
      <PaymentModal
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        marketerName={selectedMarketer}
        onPaymentComplete={handlePaymentComplete}
      />
    </div>
  );
}
