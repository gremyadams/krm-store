// Creates one Stripe Checkout session for the whole cart.
// Prices live HERE (server side) so customers can't change them in their browser.
// Keep this list in sync with the PRODUCTS list in index.html. Amounts are in cents.
const Stripe = require('stripe');

const PRICES_CENTS = {
  "Perspective Hoodie": 4500,
  "Hoodie Two": 7000,
  "Training Tee": 3800,
  "Athletic Shorts": 4200,
  "Sweatpants": 5800,
  "Quote Hat": 3200
};
const SIZES = ['S', 'M', 'L', 'XL', '2XL'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set');
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const items = req.body && req.body.items;
    if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
      return res.status(400).json({ error: 'Your bag is empty or too large.' });
    }
    const line_items = items.map((it) => {
      const cents = PRICES_CENTS[it.n];
      const qty = Math.floor(Number(it.q));
      if (!cents || !SIZES.includes(it.size) || !(qty >= 1 && qty <= 10)) throw new Error('Invalid item');
      return {
        quantity: qty,
        price_data: {
          currency: 'usd',
          unit_amount: cents,
          product_data: { name: it.n + ' (Size ' + it.size + ')' },
        },
      };
    });
    const site = (process.env.SITE_URL || 'https://' + req.headers.host).replace(/\/$/, '');
    const rate = process.env.STRIPE_SHIPPING_RATE_ID;
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      shipping_address_collection: {
        allowed_countries: (process.env.SHIP_COUNTRIES || 'US').split(',').map((c) => c.trim()),
      },
      phone_number_collection: { enabled: true },
      ...(rate ? { shipping_options: [{ shipping_rate: rate }] } : {}),
      automatic_tax: { enabled: process.env.STRIPE_AUTO_TAX === 'true' },
      success_url: site + '/?checkout=success',
      cancel_url: site + '/?checkout=cancel',
    });
    return res.status(200).json({ url: session.url });
  } catch (err) {
    if (err.message === 'Invalid item') return res.status(400).json({ error: 'An item in your bag is not valid.' });
    console.error(err);
    return res.status(500).json({ error: 'Could not start checkout.' });
  }
};
