# Smoke checklist

A short check by hand on each new build, before the full test run. Stop and report if any step fails.

Start with a fresh app (`npm start`, then open http://127.0.0.1:3000).

- [ ] The page loads with four stocks and a buying power of 5,000,000,000 VND.
- [ ] Buy 100 QCB at 27,350: "Order placed" appears and buying power drops by 2,735,000.
- [ ] Cancel that order: its status is CANCELLED and buying power is back.
- [ ] Sell 1,000 QCB at 27,350: the order is PENDING.
- [ ] Buy 150 QCB at 27,350: the quantity error appears and no order is added.
- [ ] Buy 100 QCB at 30,000: the price range error appears and no order is added.
- [ ] The browser console shows no script errors.
