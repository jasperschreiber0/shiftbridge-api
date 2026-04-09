const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Stripe webhook receiver
app.post('/webhooks/stripe', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

  let event;
  try {
    if (endpointSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } else {
      // If no secret configured, parse as JSON (dev mode)
      event = JSON.parse(req.body.toString());
    }
  } catch (err) {
    console.error('[webhook] Signature verification failed:', err.message);
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  console.log('[webhook] Event type:', event.type);

  // Handle different event types
  switch (event.type) {
    case 'charge.succeeded':
      console.log('[webhook] Payment succeeded:', event.data.object.id);
      break;
    case 'charge.failed':
      console.log('[webhook] Payment failed:', event.data.object.id);
      break;
    case 'customer.subscription.created':
      console.log('[webhook] Subscription created:', event.data.object.id);
      break;
    case 'customer.subscription.updated':
      console.log('[webhook] Subscription updated:', event.data.object.id);
      break;
    case 'customer.subscription.deleted':
      console.log('[webhook] Subscription deleted:', event.data.object.id);
      break;
    default:
      console.log('[webhook] Unhandled event type:', event.type);
  }

  res.json({ received: true });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`[shiftbridge-api] listening on port ${PORT}`);
  console.log(`[shiftbridge-api] health check: GET http://localhost:${PORT}/health`);
});
