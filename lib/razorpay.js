const Razorpay = require("razorpay");

function getRazorpay() {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
}

function calculateAmount({ copies, color, sides }) {
  const count = Number(copies);
  if (!Number.isInteger(count) || count < 1 || count > 50) throw new Error("Invalid copy count");
  const rate = color === "color" ? 10 : 2;
  const sideFactor = sides === "double" ? 0.75 : 1;
  return Math.round(count * rate * sideFactor * 100);
}

module.exports = { getRazorpay, calculateAmount };
