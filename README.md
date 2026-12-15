# ASR Printer UI

A responsive frontend prototype for an ATM-style self-service printing kiosk.

## Demo flow

1. The default machine view displays a QR code prompt and waits for a customer.
2. Open `?customer=1` to preview the customer phone flow: upload a file, set print options, and proceed through the demo payment.
3. After the simulated payment, the customer view confirms that the kiosk is preparing the print job.

The upload UI accepts PDF, DOC, DOCX, JPG, and PNG files up to 20 MB. Print settings include paper size, color, sides, and copies.

## Run with Razorpay test mode

1. Install Node.js, then run `npm install`.
2. Copy `.env.example` to `.env` and add your Razorpay **Test Mode** Key ID and Key Secret from the Razorpay Dashboard.
3. Run `npm start` and open `http://localhost:3000/?customer=1` (or `npm run dev` to use Vercel's local runtime).
4. Use Razorpay's test payment methods. The server creates the order and verifies the checkout signature and captured payment before showing confirmation.

Never put `RAZORPAY_KEY_SECRET` in browser code or commit the `.env` file. Switch to Live Mode only after configuring and validating the merchant account.

## Deploy to Vercel

Import the Git repository into Vercel and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` under the project's Environment Variables. Deploy, then open `/?customer=1` to preview the customer page. Vercel serves the payment endpoints from `api/` as serverless functions. Use Razorpay Test Mode keys until test payments are verified.

## Prototype limits

The QR patterns are decorative placeholders and do not start a live kiosk session. The local Razorpay integration requires valid server credentials and a deployed HTTPS backend; uploaded documents are still only held in the browser, and payment does not send a job to a physical printer.

A real deployment needs a secure backend, private file storage, a unique expiring kiosk session encoded in the QR, server-side payment verification, and a local printer controller. Never release a print job based only on a browser-side success message.
