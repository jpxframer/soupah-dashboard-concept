# Sample data and maths

Everything is invented. Work in whole thousands of pounds (44,100 for £44.10m) so nothing is lost to rounding, and format only on screen.

## Holdings

| Holding | Value | Kind | Owner | Source | Dated | Status |
|---|---|---|---|---|---|---|
| Listed shares and bonds | £44.10m | Cash and markets | Marlowe Family Trust | Custodian statement | 30 Nov 2026 | Verified |
| Cash | £17.90m | Cash and markets | Family members | Bank statement | 30 Nov 2026 | Verified |
| Private funds | £31.50m | Private investments | Marlowe Family Trust | Manager report | 30 Sep 2026 | Estimated |
| Family company | £22.50m | Private investments | Marlowe Holdings | Accountant's valuation | 30 Jun 2026 | Estimated |
| Harbour House | £8.20m | Property | Family members | Appraisal | 12 Mar 2026 | Disputed |
| Fenwick Court | £7.60m | Property | Marlowe Holdings | Appraisal | 10 Mar 2026 | Estimated |
| Mill Lane | £6.40m | Property | Marlowe Holdings | Appraisal | 10 Mar 2026 | Estimated |
| Quay Street | £4.80m | Property | Marlowe Holdings | Appraisal | 10 Mar 2026 | Estimated |
| Art | £3.00m | Other | Family members | Insurance valuation | 14 Nov 2023 | Out of date |
| Sailing boat | none | Other | Family members | Insurance policy | 2 Feb 2026 | No value |

The Overview shows Fenwick Court, Mill Lane and Quay Street as one row, "Three other properties", £18.80m. The boat is listed but never counted.

Loans: three other properties £5.00m (fixed until March 2029), Harbour House £4.00m (fixed until June 2028). Total £9.00m.

## The two choices

**Harbour House**
- `open` or left disputed: £8.20m, Disputed, still on the review list
- `appraisal`: £8.20m, Estimated, settled
- `lender`: £7.40m, Lender valuation, 18 Nov 2026, Verified, settled

**Statement**
- `none`: Private funds £31.50m, Estimated
- `added`: Private funds £32.10m, Capital account, 30 Nov 2026, Verified. Statements go from 24 to 25.

The statement: 31,500,000 opening + 300,000 contributions − 900,000 distributions + 1,200,000 gain = 32,100,000.

## Totals to test against

| Harbour House | Statement | Owned | Net worth | Since October | Verified | Estimated | Disputed | Out of date |
|---|---|---|---|---|---|---|---|---|
| open | none | £146.00m | £137.00m | +£1.00m | £62.00m, 42% | £72.80m, 50% | £8.20m, 6% | £3.00m, 2% |
| appraisal | none | £146.00m | £137.00m | +£1.00m | £62.00m, 42% | £81.00m, 55% | none | £3.00m, 2% |
| lender | none | £145.20m | £136.20m | +£0.20m | £69.40m, 48% | £72.80m, 50% | none | £3.00m, 2% |
| open | added | £146.60m | £137.60m | +£1.60m | £94.10m, 64% | £41.30m, 28% | £8.20m, 6% | £3.00m, 2% |
| appraisal | added | £146.60m | £137.60m | +£1.60m | £94.10m, 64% | £49.50m, 34% | none | £3.00m, 2% |
| lender | added | £145.80m | £136.80m | +£0.80m | £101.50m, 70% | £41.30m, 28% | none | £3.00m, 2% |

Shares are rounded one by one, so a row can add up to 99 or 101. That is fine. Don't force them.

## What changed since October

Net worth on 31 October was £136.00m. Steps, only the ones that apply:
- Shares +£1.50m (42,600,000 + 400,000 added + 1,100,000 gain = 44,100,000)
- Cash −£0.50m (18,400,000 + 1,250,000 in − 1,750,000 out = 17,900,000)
- Harbour House −£0.80m, only with the lender value
- Private funds +£0.60m, only once the statement is added

## Net worth by month

Dec 2025 128.40, Jan 129.10, Feb 128.70, Mar 130.20, Apr 131.00, May 130.60, Jun 132.10, Jul 133.00, Aug 132.80, Sep 134.50, Oct 136.00. November is always the current net worth.

## Time to cash

Same day £17.90m, within a month £44.10m, within a year £6.00m (part of private funds). Longer is everything else that is counted: £78.00m at the start.

## Review list

- Harbour House: £8.20m in doubt while open
- Art: £3.00m, a new valuation was due 14 Nov 2024
- Sailing boat: named on page 4 of the insurance policy, no value given
- In doubt: £11.20m at the start (8% of everything owned), £3.00m once the house is settled

How old each value is, at 30 Nov 2026, against its limit: cash and shares up to date (limit 1 month), private funds 2 months (3 months), family company 5 months, Harbour House and the three properties 9 months, art 3 years (1 year for all of these). With the lender value, Harbour House is under a month old. Once the statement is added, private funds is up to date.
