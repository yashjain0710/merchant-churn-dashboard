# Merchant Churn Dashboard — V1 Spec

## Problem Statement

A platform manager says: "Build a dashboard that tells us which merchants are likely to stop using our platform." No data, no API, no dataset is provided. The task is to define the problem, the data, and the solution yourself.

## What Is a Merchant?

A merchant is any business that receives payments through our platform — restaurants, clothing shops, coffee houses, gyms, salons, electronics stores. Churn happens when they gradually stop transacting and eventually leave.

## Merchant Record Shape

Each merchant is defined by these fields:

| Field | Type | Purpose |
|---|---|---|
| `id` | number | Unique identifier |
| `name` | string | Merchant display name |
| `category` | enum | Retail, Food & Beverage, Services, E-commerce, Healthcare, Education |
| `monthlyRevenue` | number | Current month revenue |
| `previousMonthRevenue` | number | Last month revenue (for trend) |
| `transactionCount` | number | Current month transaction count |
| `previousMonthTransactions` | number | Last month transaction count |
| `daysSinceLastTransaction` | number | Inactivity metric |
| `refundRate` | number | Percentage of transactions refunded |
| `customerRating` | number | Average customer rating (1.0-5.0) |
| `openSupportTickets` | number | Unresolved support issues |
| `revenueHistory` | array | 6-month revenue history for trend charts |

## Why These Five Signals

The churn score uses five signals, each chosen for a specific reason:

1. **Revenue Decline (25pts)** — Direct financial signal. A merchant earning less month-over-month is actively disengaging. But revenue alone is noisy (seasonality, one-time orders), so it's capped at 25 points. A 10% drop adds 0 points; a 50%+ drop adds the full 25.

2. **Transaction Frequency Drop (25pts)** — Measures platform engagement directly. Revenue can drop while frequency stays high (merchant switched to cheaper products), so both signals are needed. Same point scale as revenue.

3. **Inactivity (20pts)** — Days since last transaction is the strongest silence signal. A merchant who hasn't transacted in 30+ days is almost certainly churning. 0-3 days = 0 points, 30+ days = 20 points.

4. **High Refund Rate (15pts)** — Refunds indicate product quality issues or merchant dissatisfaction. A merchant losing 15%+ to refunds is effectively losing money on your platform. Refunds above 3% start adding points.

5. **Low Customer Rating (15pts)** — Ratings below 3.5 reflect merchant frustration with the platform or its tools. This captures subjective experience that raw numbers miss. Rating of 4.5+ adds 0 points; below 2.5 adds the full 15.

## Why Not Just Revenue?

Revenue alone fails for seasonal businesses. A ski shop earns less in summer but isn't churning. A coffee shop with declining ratings and rising refunds but still-decent revenue is silently dying. Combining multiple signals catches both cases.

## Risk Tiers

| Tier | Score Range | Meaning |
|---|---|---|
| **Low** | 0-30 | Healthy. No significant risk signals. Continue standard engagement. |
| **Medium** | 31-60 | Early warning signs. Proactive outreach recommended. |
| **High** | 61-100 | Active disengagement. Immediate intervention required. |

## Recommended Next Steps

**High Risk:**
- Personal phone call within 48 hours
- Investigate root cause (inactivity, refunds, poor ratings)
- Offer fee reduction or promotional credits
- Schedule recovery meeting

**Medium Risk:**
- Send personalized check-in email
- Offer marketing credits to re-engage
- Monitor transaction activity over next 2 weeks
- Include in next promotional campaign

**Low Risk:**
- Continue monitoring
- Consider for premium support if high-value
- Include in regular newsletter and quarterly reviews

## Verification

Tested with these edge cases:

1. **Stagnant Supply Co.** — Revenue down 16%, 55 days inactive, 18% refund rate, 1.8 rating → Score: 65 → HIGH ✓
2. **ABC Electronics** — Stable revenue, 0 days inactive, 2.1% refund, 4.8 rating → Score: 0 → LOW ✓
3. **Crumbling Crust Pizza** — Revenue down, 28 days inactive, 12.5% refund, 2.8 rating → Score: ~40 → MEDIUM ✓

The scoring formula correctly separates clearly-churning merchants from healthy ones.

## Data Persistence

Using browser localStorage with import/export JSON capability. Rationale: client-side only, no backend needed, import/export allows sharing across sessions.
