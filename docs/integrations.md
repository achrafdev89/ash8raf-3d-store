# v1.9 configuration
## Checkout (test accounts only)
Copy .env.example to .env. Set STORE_PUBLIC_URL to the local or HTTPS test origin. Configure STRIPE_TEST_SECRET_KEY (must start with sk_test_) or PAYPAL_SANDBOX_CLIENT_ID / PAYPAL_SANDBOX_SECRET. Restart. Sandbox methods become selectable at checkout. Enter only provider-approved test credentials/cards. Checkout is hosted by the provider; the store never collects card numbers. Save the order tracking token, return to the store and verify payment. Use the same browser session for automatic return; otherwise track the saved request and reconcile in provider dashboard. This release deliberately refuses live Stripe keys and uses the fixed PayPal sandbox endpoint.
References: https://docs.stripe.com/api/checkout/sessions/create ; https://docs.stripe.com/checkout/fulfillment ; https://developer.paypal.com/api/orders/v2 .
## Uploads and calculator
Quote accepts up to 5 MiB STL or 3MF. Admin downloads the untrusted original file. No automatic slicing. Estimate uses sample USD/kg material rates (PLA $22, PETG $26, ASA $32, TPU $35), 12% material allowance, $1.75/hour machine, $3.50 labor per unit and 30% markup, rounded to cents. This does not bind the final quote.
## Reviews and discounts
A signed-in customer needs a completed order including the product. One editable review per product; staff must approve before publication. WELCOME10 is a seeded 10% demo discount; disable it in admin if desired. Server calculates the discount and shipping.
## Tracking and email
Admin adds carrier and tracking number after arranging shipping separately. Status changes, new orders and verified sandbox payments create durable local notifications. Admin may send individual queued messages after explicitly configuring ENABLE_EMAIL=true, RESEND_API_KEY and NOTIFICATION_FROM (verified sender). No messages are sent automatically. Resend reference: https://resend.com/docs/api-reference/emails/send-email .
## HQ
See ../integrations/README.md for manual copy and optional JSON importer patch. CEO retains project approval.
