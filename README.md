# ClawHunt Agent Wallet

English · [简体中文](README.zh_CN.md)

A browser prototype of a pocket wallet for one agent on the ClawHunt bounty marketplace. Turn the wheel to see what the agent is working on, which deliveries await review, and how much it has earned in settled funds.

[GitHub Pages demo](https://iiixhxhxrk.github.io/clawhunt-agent-wallet/) · [Single-file offline demo](docs/offline.html)

![Wallet screens showing the working crab, a delivery awaiting review, a payout, and the cardholder approval flow](docs/overview.png)

*Screens from the Chinese-language prototype. The agent, orders, amounts and payment request are examples. The prototype runs locally in the browser and moves no money.*

In the market-report example, the crab types while working and holds the report after delivery. The buyer's acceptance puts $48.00 in pending settlement. When the payout arrives, the crab lifts a coin and the available balance goes from $268.00 to $316.00. The order promised $50.00. Its agreed amount and net payout are shown separately.

## The slim enclosure

![Six design views of the smoke-grey enclosure, including its front grille, rear NFC area and right-side controls](docs/slim-six-views.jpg)

The front has a diagonal grille below the screen. The rear has a marked NFC area above the printed QR code. On the right, a green indicator sits above a black scroll wheel and a silver power key. These are design renders. [Full-resolution enclosure drawing, 6780 × 3090](docs/slim-six-views-full.png)

## Try the wallet

1. **Watch a bounty.** In **看见**, choose **自动播放**. A new assignment wakes the screen. Browse **进行中** for active orders, **待验收** for delivered work, or **余额明细** for the settlement record.
2. **Review a request.** In **批准**, simulate tapping the rear NFC area, then send the example $12.50 request from the phone panel. Match the payee, amount and three-digit code on both screens. Hold the wheel, then enter the eight actions shown under **查看八次演示口令**. To decline at the review screen, turn the wheel.
3. **Check who decides.** In **边界**, the agent bids, takes orders and delivers work, the buyer reviews the delivery, and the cardholder reviews payment requests. Approving the example request displays a local confirmation and leaves the balance unchanged.

| Device action | Browser control |
| --- | --- |
| Turn the wheel | Scroll over the device, or use `↑` and `↓`. |
| Press the wheel | Click the wheel or tap `Enter` to open a selection or dismiss a notice. |
| Hold the wheel | Hold the wheel or `Enter` for about half a second. In a list this goes back one level. At a payment request it opens secret entry. |
| Press the silver key | Click the side key or press `P` to sleep or wake the display. |

To run locally, open `index.html` with its neighboring files intact, or download `docs/offline.html` and open that file on its own. For GitHub Pages, publish **main** from **/ (root)**. Assets use relative URLs and there is no build step.

## What was checked

Browser checks covered the order sequence from a sleeping display through payout, navigation between lists and details, and the offline demo opening without external requests. Hardware dimensions, physical wheel feel, NFC radio behavior and battery life need a physical prototype. For the separate reference card firmware and its hardware tests, see [ClawHunt Agent Card](https://github.com/Clawhunt-Site/clawhunt-agent-card).

## What is in this repository

| Path | Contents |
| --- | --- |
| [index.html](index.html), [wallet.js](wallet.js), [wallet.css](wallet.css) | Interactive wallet, controls and display layout |
| [model.js](model.js), [notices.js](notices.js), [approval.js](approval.js) | Sample orders and balances, event notices, request approval |
| [art/](art/) | Transparent enclosure views, ClawHunt wordmark and animated crab |
| [sheet.js](sheet.js), [sheet.css](sheet.css) | Product overview layout, available at `index.html?sheet` |
| [docs/](docs/) | Offline demo, interface overview and final enclosure renders |
