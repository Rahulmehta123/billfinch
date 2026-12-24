# Billfinch

A concept website for a fictional GST invoicing product, designed and built by [Secorica](https://secorica.com).
Billfinch, its features, prices, businesses, GSTINs and figures are made up for this showcase. The invoice builder
and dashboard run in the browser: nothing is sent, stored online or charged, and no reminder ever goes out.

**Theme:** a precise fintech product site, dark navy with one bright accent. Three colors: navy `#0B1424`,
paper `#F5F7FA` and lime `#C8F03C`.

## Pages

| Page | What is on it |
| --- | --- |
| `index.html` | An invoice that fills itself in and gets marked paid, how it works, a CGST/SGST against IGST switch, amount in words and a GSTIN check to try, a receivables preview, questions |
| `features.html` | A working GST invoice builder: seller, client and place of supply, lines with HSN/SAC, quantity, rate and GST rate, live A4 preview, print, and a draft saved in this browser |
| `dashboard.html` | Sample receivables: outstanding total, collected, overdue, days to pay, invoiced against collected by month, how late unpaid money is, an invoice list and reminder previews |
| `pricing.html` | Three plans with sample prices, monthly or yearly, a plan finder and a full comparison |

## Details

- **Tax:** when the seller's state and the place of supply match, each GST rate is split into CGST and SGST;
  otherwise it is IGST. Tax is worked out per rate, and the total is rounded to the rupee with a round-off line.
  Rates offered: 0%, 3%, 5%, 18% and 40%. The builder doesn't look up the rate for an item.
- **GSTIN check:** the 15-character pattern, the check digit, and the state code against the chosen state.
  A valid GSTIN sets the state for you. The sample GSTINs use placeholder PANs (`AAAAA0000A`, `BBBBB0000B`).
- **Amount in words** uses the Indian system: thousand, lakh and crore.
- **Charts** follow one method: thin columns and bars with 4px rounded ends and 2px gaps, hairline grid, a
  legend, a tooltip on hover and keyboard focus, and a table view for every chart. The two series colors are a
  navy tint and a lime shade, checked for colour-blind separation and contrast. Sample dates are relative to
  today, so the demo always looks current.
- **Visitor text is only ever set as text.** A saved draft is checked field by field when it loads.
- **Print** prints only the invoice, on one A4 page.

## Run it

A static site with no build step: serve the folder with any static server, for example `python -m http.server 8000`,
then open http://localhost:8000. ES modules need a server: opening the pages from disk will not run the scripts.

Fonts: Geist and Geist Mono from Google Fonts. No other dependencies.
