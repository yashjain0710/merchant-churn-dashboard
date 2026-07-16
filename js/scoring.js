const ChurnScoring = (function () {

    const WEIGHTS = {
        revenueDecline: 0.25,
        transactionDrop: 0.25,
        inactivity: 0.20,
        supportTickets: 0.15,
        contractRisk: 0.15
    };

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function scoreRevenueDecline(current, previous) {
        if (previous <= 0) return current <= 0 ? 0 : 100;
        const change = (previous - current) / previous;
        if (change <= 0) return 0;
        return clamp(Math.round(change * 200), 0, 100);
    }

    function scoreTransactionDrop(current, previous) {
        if (previous <= 0) return current <= 0 ? 0 : 100;
        const change = (previous - current) / previous;
        if (change <= 0) return 0;
        return clamp(Math.round(change * 200), 0, 100);
    }

    function scoreInactivity(daysSinceLastTx) {
        if (daysSinceLastTx <= 3) return 0;
        if (daysSinceLastTx <= 7) return 15;
        if (daysSinceLastTx <= 14) return 35;
        if (daysSinceLastTx <= 30) return 60;
        if (daysSinceLastTx <= 60) return 85;
        return 100;
    }

    function scoreSupportTickets(tickets) {
        if (tickets === 0) return 0;
        if (tickets === 1) return 20;
        if (tickets === 2) return 35;
        if (tickets <= 4) return 60;
        if (tickets <= 6) return 80;
        return 100;
    }

    function scoreContractRisk(daysRemaining) {
        if (daysRemaining < 0) return 100;
        if (daysRemaining <= 7) return 95;
        if (daysRemaining <= 14) return 80;
        if (daysRemaining <= 30) return 60;
        if (daysRemaining <= 60) return 30;
        if (daysRemaining <= 90) return 15;
        return 0;
    }

    function calculateScore(merchant) {
        const signals = {
            revenueDecline: scoreRevenueDecline(merchant.monthlyRevenue, merchant.previousMonthRevenue),
            transactionDrop: scoreTransactionDrop(merchant.transactionCount, merchant.previousMonthTransactions),
            inactivity: scoreInactivity(merchant.daysSinceLastTransaction),
            supportTickets: scoreSupportTickets(merchant.openSupportTickets),
            contractRisk: scoreContractRisk(merchant.contractDaysRemaining)
        };

        let totalScore = 0;
        for (const [key, weight] of Object.entries(WEIGHTS)) {
            totalScore += signals[key] * weight;
        }
        totalScore = Math.round(clamp(totalScore, 0, 100));

        let tier;
        if (totalScore >= 70) tier = 'high';
        else if (totalScore >= 40) tier = 'medium';
        else tier = 'low';

        return {
            score: totalScore,
            tier: tier,
            signals: signals
        };
    }

    function getRecommendation(tier, merchant) {
        const revChange = merchant.previousMonthRevenue > 0
            ? Math.round((1 - merchant.monthlyRevenue / merchant.previousMonthRevenue) * 100)
            : 0;

        if (tier === 'high') {
            const actions = [];
            actions.push('Urgent: Schedule an account review call within 48 hours.');
            if (merchant.daysSinceLastTransaction > 30) {
                actions.push(`Merchant has been inactive for ${merchant.daysSinceLastTransaction} days. Reach out immediately to understand the situation and address any blockers.`);
            }
            if (merchant.contractDaysRemaining <= 30 && merchant.contractDaysRemaining >= 0) {
                actions.push(`Contract expires in ${merchant.contractDaysRemaining} days. Prepare a retention offer with preferred pricing to secure renewal.`);
            }
            if (merchant.contractDaysRemaining < 0) {
                actions.push('Contract has expired. Initiate win-back campaign with special reactivation incentives.');
            }
            if (revChange > 20) {
                actions.push(`Revenue dropped ${revChange}% month-over-month. Investigate root cause — inventory issues, competitor switch, or service dissatisfaction.`);
            }
            if (merchant.openSupportTickets > 3) {
                actions.push(`${merchant.openSupportTickets} open support tickets. Escalate to account manager for immediate resolution.`);
            }
            actions.push('Assign dedicated account manager for hands-on support and weekly check-ins.');
            return actions.join('\n\n');
        }

        if (tier === 'medium') {
            const actions = [];
            actions.push('Schedule a proactive check-in call within the next 2 weeks.');
            if (revChange > 10) {
                actions.push(`Revenue declined ${revChange}%. Send a personalized email with a retention incentive or loyalty discount.`);
            }
            if (merchant.daysSinceLastTransaction > 14) {
                actions.push(`Last activity was ${merchant.daysSinceLastTransaction} days ago. Send a re-engagement campaign highlighting new features or promotions.`);
            }
            if (merchant.contractDaysRemaining <= 60 && merchant.contractDaysRemaining > 30) {
                actions.push(`Contract renewal in ${merchant.contractDaysRemaining} days. Start early renewal discussions with value proposition materials.`);
            }
            if (merchant.openSupportTickets > 0) {
                actions.push(`Resolve ${merchant.openSupportTickets} open support ticket(s) proactively before they escalate.`);
            }
            actions.push('Add to targeted email nurture sequence with industry-specific content.');
            return actions.join('\n\n');
        }

        const actions = [];
        actions.push('Continue standard engagement. Monitor monthly for any changes.');
        if (merchant.monthlyRevenue > 80000) {
            actions.push('High-value merchant — consider enrollment in VIP/loyalty program for enhanced retention.');
        }
        actions.push('Include in monthly newsletter and quarterly business review invitations.');
        if (merchant.contractDaysRemaining > 90 && merchant.contractDaysRemaining <= 180) {
            actions.push(`Contract renewal in ${merchant.contractDaysRemaining} days. Set a reminder to begin renewal process 60 days before expiry.`);
        }
        return actions.join('\n\n');
    }

    function scoreAll(merchants) {
        return merchants.map(m => {
            const scoring = calculateScore(m);
            return {
                ...m,
                riskScore: scoring.score,
                riskTier: scoring.tier,
                riskSignals: scoring.signals,
                recommendation: getRecommendation(scoring.tier, m)
            };
        });
    }

    return {
        calculateScore,
        getRecommendation,
        scoreAll,
        WEIGHTS
    };
})();
