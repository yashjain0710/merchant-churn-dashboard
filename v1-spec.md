# Merchant Churn Dashboard — V1 Spec

## Problem Statement

Merchants on a platform gradually disengage and churn silently. By the time churn is obvious, recovery is nearly impossible. The goal is to build a dashboard that identifies at-risk merchants early and prescribes a specific next step for each one, enabling proactive intervention.

## Merchant Record Shape

Each merchant has the following attributes:

| Field | Type | Purpose |
|---|---|---|
| `id` | number | Unique identifier |
| `name` | string | Merchant display name |
| `category` | enum | Retail, Food & Beverage, Services, E-commerce, Healthcare, Education |
| `region` | string | US geographic region |
| `joinDate` | date | When the merchant onboarded |
| `monthlyRevenue` | number | Current month revenue |
| `previousMonthRevenue` | number | Last month revenue (for trend) |
| `transactionCount` | number | Current month transaction count |
| `previousMonthTransactions` | number | Last month transaction count |
| `daysSinceLastTransaction` | number | Inactivity metric |
| `averageOrderValue` | number | Calculated: revenue / transactions |
| `openSupportTickets` | number | Unresolved support issues |
| `contractDaysRemaining` | number | Days until contract renewal (negative = expired) |
| `revenueHistory` | array | 6-month revenue history for trend charts |

## Why These Fields Matter

The fields are chosen to capture the four dimensions of merchant health:

1. **Financial trajectory** — `monthlyRevenue` + `previousMonthRevenue`. A declining revenue trend is the strongest leading indicator of churn. Merchants don't churn overnight; their spending tapers off first.

2. **Engagement level** — `transactionCount` + `daysSinceLastTransaction`. Transaction frequency measures how actively the merchant uses the platform. A merchant with high revenue but declining transaction count is likely consolidating or testing alternatives.

3. **Satisfaction signals** — `openSupportTickets`. Unresolved issues create friction and frustration. Multiple open tickets correlate with dissatisfaction, even if the merchant hasn't said so directly.

4. **Contractual risk** — `contractDaysRemaining`. A merchant near renewal with any of the above warning signs is at compounding risk. Expired contracts are a lost cause without immediate intervention.

## Churn Risk Scoring Model

A weighted composite score from 0-100:

| Signal | Weight | Scoring Logic |
|---|---|---|
| Revenue decline % (MoM) | 25% | 0% change = 0, >50% drop = 100 |
| Transaction frequency drop | 25% | Same scale as revenue |
| Days since last transaction | 20% | 0-3 days = 0, 60+ days = 100 (tiered) |
| Open support tickets | 15% | 0 = 0, 7+ = 100 (tiered) |
| Contract expiration risk | 15% | >90 days = 0, expired = 100 (tiered) |

### Risk Tiers

- **High (70-100):** Immediate intervention required. These merchants are actively disengaging or at critical contract risk.
- **Medium (40-69):** Proactive outreach recommended. Early warning signs present but no crisis yet.
- **Low (0-39):** Standard monitoring. Healthy merchants with no significant risk signals.

## Recommended Next Steps

Auto-generated per merchant based on their specific risk profile:

- **High risk:** Account review call within 48 hours, root cause investigation, retention offer preparation, dedicated account manager assignment.
- **Medium risk:** Check-in call within 2 weeks, retention incentive email, re-engagement campaign, early renewal discussion.
- **Low risk:** Standard engagement, VIP consideration for high-value merchants, newsletter inclusion, renewal reminder scheduling.

## Data Persistence

Using browser localStorage. Data survives page refreshes but not browser data clears. Import/export JSON capability for portability.

**Rationale:** This is a client-side dashboard for demonstration. No backend needed. localStorage keeps it simple while import/export allows sharing data across sessions.

## UI Design

- Summary stat cards (total, high, medium, low counts)
- Three charts: risk distribution donut, revenue by tier bar, signal comparison radar
- Sortable/filterable merchant table
- Slide-out detail panel with full merchant profile, score breakdown, recommendation, and revenue trend chart
- Dark theme for professional appearance
