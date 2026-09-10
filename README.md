# EcoLoop

## Problem

People pile up e-waste they don't know what to do with. Recycling exists, but there's a real barrier: under Extended Producer Responsibility (EPR) regulations, manufacturers are legally responsible for recycling their own products, which means they're financially incentivized to get their own devices back rather than have them processed by some generic third-party recycler.

The problem is there's no easy bridge between "user wants to get rid of an old device" and "device actually makes it back to the company that made it." EcoLoop is that bridge, using delivery platforms like Amazon or Swiggy as the middleman to physically move the device back to where it needs to go.

## Solution

EcoLoop is a prototype. The idea: partner with delivery-based platforms like Amazon, Swiggy, Shadowfax, and others.

Say you're buying a new laptop, grinder, or even just cables. Before checkout, EcoLoop checks your order history for any device you own that's past its lifespan. If you still have it and want it gone, you add it to your order. When your new item is delivered, the courier picks up the old device too. Once it's checked, you get paid out, or you get a voucher or discount to use on your next order.

## Handling data and safety

- **Devices that can hold data** (laptops, phones, etc.): sealed in tamper-proof bags, tracked until drop-off, disk wiped, then dismantled. No mishandling in between.
- **Everything else** (cables, kitchen appliances, etc.): standard bag, no special handling needed.

## Getting Started

First, run the development server:

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to see it running.
