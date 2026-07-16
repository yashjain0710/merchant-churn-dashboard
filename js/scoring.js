const ChurnScoring = (function () {

    // Rule-based scoring: each signal adds points to a 0-100 scale.
    // Thresholds and points are designed to be easy to explain and adjust.
    //
    // WHY THESE WEIGHTS:
    // - Revenue drop (25pts): Direct financial signal. A merchant earning
    //   less month-over-month is actively disengaging. But revenue alone
    //   is noisy (seasonality, one-time orders), so it caps at 25.
    // - Transaction frequency (25pts): Count of transactions measures
    //   platform engagement directly. Revenue can drop while frequency
    //   stays high (cheaper products), so both signals are needed.
    // - Inactivity (20pts): Days since last transaction is the strongest
    //   silence signal. A merchant who hasn't transacted in 30+ days is
    //   almost certainly churning.
    // - Refund rate (15pts): High refunds indicate product/service quality
    //   issues or merchant dissatisfaction. A merchant with 15%+ refunds
    //   is losing money on your platform.
    // - Customer rating (15pts): Low ratings (below 3.5) indicate merchant
    //   frustration with the platform or its tools. Ratings reflect
    //   subjective experience that numbers alone miss.

    const SIGNALS = {
        revenueDrop: {
            label: 'Revenue Decline',
            maxPoints: 25,
            evaluate: function (merchant) {
                if (merchant.previousMonthRevenue <= 0) return 0;
                const dropPct = (merchant.previousMonthRevenue - merchant.monthlyRevenue) / merchant.previousMonthRevenue * 100;
                if (dropPct <= 10) return 0;
                if (dropPct <= 20) return 5;
                if (dropPct <= 30) return 10;
                if (dropPct <= 40) return 15;
                if (dropPct <= 50) return 20;
                return 25;
            }
        },
        transactionDrop: {
            label: 'Transaction Drop',
            maxPoints: 25,
            evaluate: function (merchant) {
                if (merchant.previousMonthTransactions <= 0) return 0;
                const dropPct = (merchant.previousMonthTransactions - merchant.transactionCount) / merchant.previousMonthTransactions * 100;
                if (dropPct <= 10) return 0;
                if (dropPct <= 20) return 5;
                if (dropPct <= 30) return 10;
                if (dropPct <= 40) return 15;
                if (dropPct <= 50) return 20;
                return 25;
            }
        },
        inactivity: {
            label: 'Inactivity',
            maxPoints: 20,
            evaluate: function (merchant) {
                const days = merchant.daysSinceLastTransaction;
                if (days <= 3) return 0;
                if (days <= 7) return 5;
                if (days <= 14) return 10;
                if (days <= 21) return 13;
                if (days <= 30) return 16;
                return 20;
            }
        },
        refundRate: {
            label: 'High Refund Rate',
            maxPoints: 15,
            evaluate: function (merchant) {
                const rate = merchant.refundRate;
                if (rate <= 3) return 0;
                if (rate <= 5) return 3;
                if (rate <= 8) return 6;
                if (rate <= 10) return 9;
                if (rate <= 15) return 12;
                return 15;
            }
        },
        lowRating: {
            label: 'Low Customer Rating',
            maxPoints: 15,
            evaluate: function (merchant) {
                const rating = merchant.customerRating;
                if (rating >= 4.5) return 0;
                if (rating >= 4.0) return 0;
                if (rating >= 3.5) return 3;
                if (rating >= 3.0) return 7;
                if (rating >= 2.5) return 11;
                return 15;
            }
        }
    };

    function calculateScore(merchant) {
        const signals = {};
        let totalScore = 0;

        for (const [key, signal] of Object.entries(SIGNALS)) {
            const points = signal.evaluate(merchant);
            signals[key] = points;
            totalScore += points;
        }

        totalScore = Math.min(totalScore, 100);

        let tier;
        if (totalScore >= 61) tier = 'high';
        else if (totalScore >= 31) tier = 'medium';
        else tier = 'low';

        return {
            score: totalScore,
            tier: tier,
            signals: signals
        };
    }

    function getRecommendation(tier, merchant, signals) {
        if (tier === 'high') {
            const actions = ['Personal phone call within 48 hours to understand the situation.'];
            if (merchant.daysSinceLastTransaction > 14) {
                actions.push('Merchant inactive for ' + merchant.daysSinceLastTransaction + ' days. Identify blockers causing disengagement.');
            }
            if (signals.refundRate >= 9) {
                actions.push('High refund rate (' + merchant.refundRate + '%). Investigate product quality or fulfillment issues.');
            }
            if (signals.lowRating >= 7) {
                actions.push('Low customer rating (' + merchant.customerRating + '/5). Schedule feedback call to address complaints.');
            }
            actions.push('Offer fee reduction or promotional credits to rebuild trust.');
            actions.push('Schedule an in-person or video meeting to create a recovery plan.');
            return actions.join('\n');
        }

        if (tier === 'medium') {
            const actions = ['Send a personalized check-in email this week.'];
            if (merchant.daysSinceLastTransaction > 7) {
                actions.push('Last activity was ' + merchant.daysSinceLastTransaction + ' days ago. Offer marketing credits to re-engage.');
            }
            if (signals.refundRate >= 6) {
                actions.push('Refund rate at ' + merchant.refundRate + '%. Share best practices for reducing returns.');
            }
            actions.push('Monitor transaction activity over the next 2 weeks.');
            actions.push('Include in next promotional campaign or discount offer.');
            return actions.join('\n');
        }

        const actions = ['Continue monitoring. No immediate action needed.'];
        if (merchant.monthlyRevenue > 50000) {
            actions.push('High-value merchant. Consider enrolling in premium support tier.');
        }
        actions.push('Include in regular newsletter and quarterly reviews.');
        return actions.join('\n');
    }

    function scoreAll(merchants) {
        return merchants.map(function (m) {
            const scoring = calculateScore(m);
            return Object.assign({}, m, {
                riskScore: scoring.score,
                riskTier: scoring.tier,
                riskSignals: scoring.signals,
                recommendation: getRecommendation(scoring.tier, m, scoring.signals)
            });
        });
    }

    return {
        calculateScore: calculateScore,
        getRecommendation: getRecommendation,
        scoreAll: scoreAll,
        SIGNALS: SIGNALS
    };
})();
