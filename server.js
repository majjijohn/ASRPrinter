require("dotenv").config();
const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
const razorpay = RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET
  ? new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
  : null;

function calculateAmount({ copies, color, sides }) {
  const count = Number(copies);
  if (!Number.isInteger(count) || count < 1 || count > 50) throw new Error("Invalid copy count");
  const perCopyRupees = color === "color" ? 10 : 2;
  const sideFactor = sides === "double" ? 0.75 : 1;
  return Math.round(count * perCopyRupees * sideFactor * 100);
}

app.post("/api/create-order", async (req, res) => {
  if (!razorpay) return res.status(503).json({ error: "Razorpay credentials are not configured." });
  try {
    const amount = calculateAmount(req.body);
    const order = await razorpay.orders.create({ amount, currency: "INR", receipt: `print_${crypto.randomUUID()}` });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: RAZORPAY_KEY_ID });
  } catch (error) {
    res.status(400).json({ error: error.message || "Could not create payment order." });
  }
});

app.post("/api/verify-payment", async (req, res) => {
  if (!razorpay) return res.status(503).json({ error: "Razorpay credentials are not configured." });
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
  if (!orderId || !paymentId || !signature) return res.status(400).json({ error: "Missing payment details." });
  const expected = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  const received = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  if (received.length !== expectedBuffer.length || !crypto.timingSafeEqual(received, expectedBuffer)) {
    return res.status(400).json({ error: "Payment signature is invalid." });
  }
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    const order = await razorpay.orders.fetch(orderId);
    if (payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount || payment.currency !== order.currency) {
      return res.status(409).json({ error: "Payment is not captured for this order." });
    }
    res.json({ verified: true, paymentId });
  } catch {
    res.status(502).json({ error: "Could not confirm payment with Razorpay." });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`ASR Printer running on http://localhost:${port}`));
