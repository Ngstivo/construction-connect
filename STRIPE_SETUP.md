# Stripe Setup Guide (Single EUR 35/month Professional Plan)

> **Safety Rule:** Always start in **Stripe Test Mode** until explicit owner approval for live payments.

1. **Create One Product & Price in Stripe Dashboard (Test Mode):**
   - Product Name: `Construction Connect Professional`
   - Price: **€35.00 EUR**
   - Billing Period: **Recurring — Monthly**
   - Copy the generated Price ID (`price_...`) into `STRIPE_PRICE_PROFESSIONAL`.
   - **Do NOT create Basic, Pro, Premium, or Enterprise tiers.**
2. **Configure Stripe Billing Portal:**
   - Enable customer cancellation (at period end), payment method updates, and invoice history.
3. **Configure Webhook Endpoint:**
   - Endpoint URL: `https://your-domain.com/api/stripe/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.paid`
     - `invoice.payment_failed`
   - Copy the signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
4. **Local Webhook Testing:**
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
