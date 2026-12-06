# KRM Clothing: site + cart checkout (Vercel + Stripe)

Files
- index.html        the whole site (the cart's Check out button calls /api/checkout)
- api/checkout.js   Vercel function: turns the cart into ONE Stripe Checkout session
- package.json      installs the Stripe library
- .env.example      the settings to add in Vercel (never commit real keys)

IMPORTANT before going live
1. api/checkout.js has its own price list (PRICES_CENTS). The prices in it are the PLACEHOLDER
   prices from the site. Update them, and the PRODUCTS list in index.html, to your real prices.
   Amounts in checkout.js are in cents ($65 = 6500).
2. Test with Stripe TEST mode first (key starting sk_test_) and the test card 4242 4242 4242 4242.
3. Deploying to krmclothing.shop will replace whatever is on that domain now. Test on the free
   *.vercel.app address first.

Setup
1. Stripe: create an account. Developers > API keys: copy the secret key (test first).
   Product catalog > Shipping rates: create your shipping rate and copy its ID (shr_...).
2. Deploy (pick one)
   A) Command line (needs Node.js):
        npm install --global vercel@latest
        vercel login
        cd krm-vercel
        vercel
        vercel env add STRIPE_SECRET_KEY      (paste key; repeat for the others in .env.example)
        vercel --prod
   B) GitHub: put this folder in a GitHub repo, then in Vercel choose Add New > Project, import it,
      and add the environment variables from .env.example under Settings > Environment Variables.
      (Vercel Drop is for static sites only and cannot run the checkout function.)
3. Try a test order on the .vercel.app address. Stripe emails you each payment; the customer's
   shipping address, phone and sizes are on the payment in your Stripe Dashboard.
4. Switch STRIPE_SECRET_KEY to the live key, redeploy, then add your domain in Vercel > Domains.
5. For each paid order, create the order in Printful by hand with the same size and address.
