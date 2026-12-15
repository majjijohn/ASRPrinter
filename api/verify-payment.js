const crypto = require("crypto");
const { getRazorpay } = require("../lib/razorpay");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const razorpay = getRazorpay();
  if (!razorpay) return res.status(503).json({ error: "Razorpay credentials are not configured." });
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {};
  if (!orderId || !paymentId || !signature) return res.status(400).json({ error: "Missing payment details." });
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  const receivedBytes = Buffer.from(signature, "hex");
  const expectedBytes = Buffer.from(expected, "hex");
  if (receivedBytes.length !== expectedBytes.length || !crypto.timingSafeEqual(receivedBytes, expectedBytes)) {
    return res.status(400).json({ error: "Payment signature is invalid." });
  }
  try {
    const [payment, order] = await Promise.all([razorpay.payments.fetch(paymentId), razorpay.orders.fetch(orderId)]);
    if (payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount || payment.currency !== order.currency) {
      return res.status(409).json({ error: "Payment is not captured for this order." });
    }
    return res.status(200).json({ verified: true, paymentId });
  } catch {
    return res.status(502).json({ error: "Could not confirm payment with Razorpay." });
  }
};
