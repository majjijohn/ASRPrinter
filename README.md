# Smart Print ATM UI

A responsive frontend prototype for an ATM-style self-service printing kiosk.

## Demo flow

1. The default machine view displays a QR code prompt and waits for a customer.
2. Open `?customer=1` to preview the customer phone flow: upload a file, set print options, and proceed through the demo payment.
3. After the simulated payment, the customer view confirms that the kiosk is preparing the print job.

The upload UI accepts PDF, DOC, DOCX, JPG, and PNG files up to 20 MB. Print settings include paper size, color, sides, and copies.

## Prototype limits

This is a frontend-only prototype. The QR patterns are decorative placeholders, and the payment button simulates success. It does not create a live kiosk session, collect payment, upload files to a server, verify payment, or send a job to a physical printer.

A real deployment needs a secure backend, private file storage, a unique expiring kiosk session encoded in the QR, server-side payment verification, and a local printer controller. Never release a print job based only on a browser-side success message.
