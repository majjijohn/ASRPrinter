require("dotenv").config();
const express = require("express");
const path = require("path");
const createOrderHandler = require("./api/create-order");
const verifyPaymentHandler = require("./api/verify-payment");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/create-order", createOrderHandler);
app.post("/api/verify-payment", verifyPaymentHandler);

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`ASR Printer running on http://localhost:${port}`));
