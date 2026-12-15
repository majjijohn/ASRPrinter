const crypto = require("crypto");
const { getRazorpay, calculateAmount } = require("../lib/razorpay");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const razorpay = getRazorpay();
  if (!razorpay) return res.status(503).json({ error: "Razorpay credentials are not configured." });
  try {
    const amount = calculateAmount(req.body || {});
    const order = await razorpay.orders.create({ amount, currency: "INR", receipt: `print_${crypto.randomUUID()}` });
    return res.status(200).json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    return res.status(400).json({ error: error.message || "Could not create payment order." });
  }
};
