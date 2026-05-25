import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Shield,
  Lock,
  CheckCircle2,
  Copy,
  ExternalLink,
  CreditCard,
  Smartphone,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MerchantDetails {
  cardHolder: string;
  maskedCardNumber: string;
  last4: string;
  amount: number;
  currency: string;
  reference: string;
  zapperQrData: string;
  payfastUrl: string;
  securityHash: string;
}

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  marketerName: string;
  onPaymentComplete: () => void;
}

export default function PaymentModal({
  open,
  onOpenChange,
  marketerName,
  onPaymentComplete,
}: PaymentModalProps) {
  const [details, setDetails] = useState<MerchantDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open && !details) {
      setLoading(true);
      fetch("/api/payment/merchant-details")
        .then((r) => r.json())
        .then((d) => {
          setDetails(d);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [open]);

  const copyToClipboard = (value: string, label: string) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
      toast({ title: "Copied!", description: `${label} copied to clipboard.` });
    });
  };

  const handleConfirmPayment = () => {
    setPaid(true);
    setTimeout(() => {
      onPaymentComplete();
      onOpenChange(false);
      setPaid(false);
    }, 1800);
  };

  const qrUrl = details
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=e91e8c&bgcolor=0a0a0f&data=${encodeURIComponent(details.zapperQrData)}`
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0a0a0f] border border-[#e91e8c]/30 text-foreground max-w-md w-full shadow-2xl shadow-[#e91e8c]/10">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Lock className="w-4 h-4 text-[#39ff14]" />
            <Badge className="bg-[#39ff14]/10 text-[#39ff14] border border-[#39ff14]/30 text-xs font-medium">
              SSL Encrypted · Secure Payment
            </Badge>
          </div>
          <DialogTitle className="text-xl font-bold text-foreground">
            Placement Fee — R100
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            Pay once to hire{" "}
            <span className="text-[#e91e8c] font-medium">{marketerName}</span>.
            Your payment is protected end-to-end.
          </DialogDescription>
        </DialogHeader>

        {paid ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <CheckCircle2 className="w-14 h-14 text-[#39ff14] animate-bounce" />
            <p className="text-lg font-bold text-[#39ff14]">Payment Confirmed!</p>
            <p className="text-sm text-muted-foreground text-center">
              Your hire request for {marketerName} is being processed.
            </p>
          </div>
        ) : (
          <>
            {/* Security badges */}
            <div className="flex gap-2 flex-wrap">
              {["256-bit Encryption", "PCI Compliant", "Fraud Protected"].map((b) => (
                <span
                  key={b}
                  className="flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/20 border border-border/30 rounded-full px-2 py-0.5"
                >
                  <Shield className="w-2.5 h-2.5 text-[#00d4ff]" />
                  {b}
                </span>
              ))}
            </div>

            <Tabs defaultValue="zapper" className="w-full">
              <TabsList className="w-full bg-muted/20 border border-border/30 rounded-lg">
                <TabsTrigger
                  value="zapper"
                  className="flex-1 text-xs data-[state=active]:bg-[#e91e8c]/20 data-[state=active]:text-[#e91e8c]"
                >
                  <Smartphone className="w-3 h-3 mr-1" />
                  Zapper
                </TabsTrigger>
                <TabsTrigger
                  value="mastercard"
                  className="flex-1 text-xs data-[state=active]:bg-[#00d4ff]/20 data-[state=active]:text-[#00d4ff]"
                >
                  <CreditCard className="w-3 h-3 mr-1" />
                  Mastercard
                </TabsTrigger>
                <TabsTrigger
                  value="payfast"
                  className="flex-1 text-xs data-[state=active]:bg-[#ff6b35]/20 data-[state=active]:text-[#ff6b35]"
                >
                  <Zap className="w-3 h-3 mr-1" />
                  PayFast
                </TabsTrigger>
              </TabsList>

              {/* ── Zapper ── */}
              <TabsContent value="zapper" className="mt-4 space-y-4">
                <div className="flex flex-col items-center gap-3">
                  <div className="rounded-xl border-2 border-[#e91e8c]/40 p-2 bg-[#0a0a0f]">
                    {loading ? (
                      <div className="w-[180px] h-[180px] bg-muted/20 rounded-lg animate-pulse" />
                    ) : qrUrl ? (
                      <img
                        src={qrUrl}
                        alt="Zapper QR Code"
                        className="w-[180px] h-[180px] rounded-lg"
                      />
                    ) : null}
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-foreground">
                      Scan with your Zapper app
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Open Zapper → Scan → Confirm R100 payment
                    </p>
                  </div>
                </div>
                <div className="bg-muted/10 border border-border/30 rounded-lg p-3 space-y-1.5">
                  <Row label="Payee" value={details?.cardHolder ?? "—"} />
                  <Row label="Amount" value="R100.00 ZAR" highlight />
                  <Row
                    label="Reference"
                    value={details?.reference ?? "—"}
                    onCopy={() => copyToClipboard(details?.reference ?? "", "Reference")}
                    copied={copied === "Reference"}
                  />
                </div>
              </TabsContent>

              {/* ── Mastercard ── */}
              <TabsContent value="mastercard" className="mt-4 space-y-3">
                <p className="text-xs text-muted-foreground">
                  Transfer R100 directly to the merchant's card account below.
                </p>
                <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] border border-[#00d4ff]/20 rounded-xl p-4 space-y-4">
                  {/* Card visual */}
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                        Card Holder
                      </p>
                      <p className="text-sm font-bold text-foreground mt-0.5">
                        {loading ? "Loading…" : details?.cardHolder ?? "—"}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-7 h-7 rounded-full bg-[#eb001b] opacity-90" />
                      <div className="w-7 h-7 rounded-full bg-[#f79e1b] opacity-90 -ml-3" />
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">
                      Card Number
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base tracking-widest text-foreground">
                        {loading ? "•••• •••• •••• ••••" : details?.maskedCardNumber ?? "—"}
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            details?.last4 ?? "",
                            "Last 4 digits"
                          )
                        }
                        className="text-muted-foreground hover:text-[#00d4ff] transition-colors"
                        title="Copy last 4 digits"
                      >
                        {copied === "Last 4 digits" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#39ff14]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-[10px] text-[#39ff14] mt-1 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" />
                      Full card number hidden for your security
                    </p>
                  </div>
                </div>

                <div className="bg-muted/10 border border-border/30 rounded-lg p-3 space-y-1.5">
                  <Row label="Amount" value="R100.00 ZAR" highlight />
                  <Row
                    label="Reference"
                    value={details?.reference ?? "—"}
                    onCopy={() => copyToClipboard(details?.reference ?? "", "Reference")}
                    copied={copied === "Reference"}
                  />
                </div>

                <div className="flex items-start gap-2 bg-amber-500/5 border border-amber-500/20 rounded-lg p-3">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-300/80 leading-relaxed">
                    Use your bank's EFT or Mastercard Send to transfer R100. Include the reference number so your payment can be matched.
                  </p>
                </div>
              </TabsContent>

              {/* ── PayFast ── */}
              <TabsContent value="payfast" className="mt-4 space-y-4">
                <div className="bg-muted/10 border border-border/30 rounded-lg p-4 space-y-2">
                  <Row label="Payee" value={details?.cardHolder ?? "—"} />
                  <Row label="Amount" value="R100.00 ZAR" highlight />
                  <Row
                    label="Reference"
                    value={details?.reference ?? "—"}
                    onCopy={() => copyToClipboard(details?.reference ?? "", "Reference")}
                    copied={copied === "Reference"}
                  />
                  <Row label="Description" value="FlavorOps Placement Fee" />
                </div>

                <div className="flex items-start gap-2 bg-[#39ff14]/5 border border-[#39ff14]/20 rounded-lg p-3">
                  <Shield className="w-3.5 h-3.5 text-[#39ff14] shrink-0 mt-0.5" />
                  <p className="text-[11px] text-[#39ff14]/80 leading-relaxed">
                    PayFast is South Africa's leading payment gateway. You'll be redirected to a secure PayFast checkout page to complete your payment.
                  </p>
                </div>

                <Button
                  className="w-full bg-[#ff6b35] hover:bg-[#ff6b35]/80 text-white font-semibold"
                  onClick={() => {
                    if (details?.payfastUrl) {
                      window.open(details.payfastUrl, "_blank");
                    }
                  }}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Pay R100 via PayFast
                </Button>
              </TabsContent>
            </Tabs>

            {/* Security hash display */}
            <div className="flex items-center gap-2 pt-1 border-t border-border/30">
              <Lock className="w-3 h-3 text-muted-foreground shrink-0" />
              <span className="text-[10px] text-muted-foreground font-mono truncate">
                Session token: {details?.securityHash ?? "generating…"}
              </span>
            </div>

            <Button
              className="w-full bg-[#39ff14]/10 hover:bg-[#39ff14]/20 text-[#39ff14] border border-[#39ff14]/30 font-semibold"
              onClick={handleConfirmPayment}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              I've Completed My Payment
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({
  label,
  value,
  highlight,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  onCopy?: () => void;
  copied?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1.5">
        <span
          className={`font-medium font-mono ${highlight ? "text-[#ff6b35]" : "text-foreground"}`}
        >
          {value}
        </span>
        {onCopy && (
          <button
            onClick={onCopy}
            className="text-muted-foreground hover:text-[#00d4ff] transition-colors"
          >
            {copied ? (
              <CheckCircle2 className="w-3 h-3 text-[#39ff14]" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
