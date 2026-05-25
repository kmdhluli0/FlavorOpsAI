import { Router, type IRouter } from "express";
import { createHash, randomBytes } from "crypto";

const router: IRouter = Router();

const CARD_NUMBER = process.env.MERCHANT_CARD_NUMBER ?? "";
const CARD_HOLDER = process.env.MERCHANT_CARD_HOLDER ?? "KN Mdhluli";
const CARD_LAST4 = process.env.MERCHANT_CARD_LAST4 ?? CARD_NUMBER.slice(-4);

function maskCard(number: string): string {
  if (!number || number.length < 4) return "**** **** **** ****";
  const last4 = number.slice(-4);
  return `•••• •••• •••• ${last4}`;
}

function buildZapperPayload(amount: number, reference: string): string {
  const payload = JSON.stringify({
    merchant: CARD_HOLDER,
    amount,
    currency: "ZAR",
    reference,
  });
  return Buffer.from(payload).toString("base64");
}

router.get("/payment/merchant-details", (req, res): void => {
  const reference = randomBytes(8).toString("hex").toUpperCase();
  res.json({
    cardHolder: CARD_HOLDER,
    maskedCardNumber: maskCard(CARD_NUMBER),
    last4: CARD_LAST4,
    amount: 100,
    currency: "ZAR",
    reference,
    zapperQrData: `zapper://pay?merchant=${encodeURIComponent(CARD_HOLDER)}&amount=100&ref=${reference}`,
    payfastUrl: `https://www.payfast.co.za/eng/process?merchant_name=${encodeURIComponent(CARD_HOLDER)}&amount=100.00&item_name=FlavorOps+Placement+Fee&return_url=${encodeURIComponent("https://flavorops.ai/payment-success")}`,
    securityHash: createHash("sha256")
      .update(`${CARD_HOLDER}:100:ZAR:${reference}`)
      .digest("hex")
      .slice(0, 16),
  });
});

export default router;
