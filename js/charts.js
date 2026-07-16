const Charts = (function () {
    let donutChart = null;
    let barChart = null;
    let radarChart = null;
    let detailChart = null;

    const COLORS = {
        high: '#ef4444',
        medium: '#f59e0b',
        low: '#22c55e',
        primary: '#6366f1',
        grid: '#2e3140',
        text: '#8b8fa3'
    };

    const chartDefaults = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: COLORS.text, font: { size: 12 } }
            }
        }
    };

    function renderDonutChart(merchants) {
        const ctx = document.getElementById('riskDonut').getContext('2d');
        if (donutChart) donutChart.destroy();

        const high = merchants.filter(m => m.riskTier === 'high').length;
        const medium = merchants.filter(m => m.riskTier === 'medium').length;
        const low = merchants.filter(m => m.riskTier === 'low').length;

        donutChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['High Risk', 'Medium Risk', 'Low Risk'],
                datasets: [{
                    data: [high, medium, low],
                    backgroundColor: [COLORS.high, COLORS.medium, COLORS.low],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                ...chartDefaults,
                cutout: '65%',
                plugins: {
                    ...chartDefaults.plugins,
                    legend: {
                        position: 'bottom',
                        labels: { color: COLORS.text, font: { size: 11 }, padding: 16, usePointStyle: true }
                    }
                }
            }
        });
    }

    function renderBarChart(merchants) {
        const ctx = document.getElementById('revenueBar').getContext('2d');
        if (barChart) barChart.destroy();

        const tiers = ['high', 'medium', 'low'];
        const tierLabels = ['High Risk', 'Medium Risk', 'Low Risk'];
        const tierColors = [COLORS.high, COLORS.medium, COLORS.low];

        const avgRevenues = tiers.map(tier => {
            const group = merchants.filter(m => m.riskTier === tier);
            if (group.length === 0) return 0;
            return Math.round(group.reduce((sum, m) => sum + m.monthlyRevenue, 0) / group.length);
        });

        barChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: tierLabels,
                datasets: [{
                    label: 'Avg Monthly Revenue',
                    data: avgRevenues,
                    backgroundColor: tierColors.map(c => c + '99'),
                    borderColor: tierColors,
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                ...chartDefaults,
                plugins: {
                    ...chartDefaults.plugins,
                    legend: { display: false }
                },
                scales: {
                    x: {
                        ticks: { color: COLORS.text },
                        grid: { color: COLORS.grid }
                    },
                    y: {
                        ticks: {
                            color: COLORS.text,
                            callback: v => '$' + (v / 1000).toFixed(0) + 'k'
                        },
                        grid: { color: COLORS.grid }
                    }
                }
            }
        });
    }

    function renderRadarChart(merchants) {
        const ctx = document.getElementById('signalRadar').getContext('2d');
        if (radarChart) radarChart.destroy();

        const high = merchants.filter(m => m.riskTier === 'high');
        const low = merchants.filter(m => m.riskTier === 'low');

        const signalKeys = ['revenueDrop', 'transactionDrop', 'inactivity', 'refundRate', 'lowRating'];
        const signalLabels = ['Revenue Decline', 'Txn Drop', 'Inactivity', 'Refunds', 'Rating'];
        const maxPoints = [25, 25, 20, 15, 15];

        function avgSignals(group) {
            if (group.length === 0) return signalKeys.map(function () { return 0; });
            return signalKeys.map(function (key, i) {
                return Math.round(group.reduce(function (sum, m) { return sum + m.riskSignals[key]; }, 0) / group.length / maxPoints[i] * 100);
            });
        }

        radarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: signalLabels,
                datasets: [
                    {
                        label: 'High Risk Avg',
                        data: avgSignals(high),
                        backgroundColor: COLORS.high + '33',
                        borderColor: COLORS.high,
                        borderWidth: 2,
                        pointRadius: 3,
                        pointBackgroundColor: COLORS.high
                    },
                    {
                        label: 'Low Risk Avg',
                        data: avgSignals(low),
                        backgroundColor: COLORS.low + '33',
                        borderColor: COLORS.low,
                        borderWidth: 2,
                        pointRadius: 3,
                        pointBackgroundColor: COLORS.low
                    }
                ]
            },
            options: {
                ...chartDefaults,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: COLORS.text, backdropColor: 'transparent', stepSize: 25 },
                        grid: { color: COLORS.grid },
                        pointLabels: { color: COLORS.text, font: { size: 10 } }
                    }
                },
                plugins: {
                    ...chartDefaults.plugins,
                    legend: {
                        position: 'bottom',
                        labels: { color: COLORS.text, font: { size: 11 }, padding: 12, usePointStyle: true }
                    }
                }
            }
        });
    }

    function renderDetailChart(merchant) {
        const canvas = document.getElementById('detailRevenueChart');
        const ctx = canvas.getContext('2d');
        if (detailChart) detailChart.destroy();

        const history = merchant.revenueHistory || [];
        const labels = history.map(h => h.month);
        const data = history.map(h => h.revenue);

        detailChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Revenue',
                    data: data,
                    borderColor: COLORS.primary,
                    backgroundColor: COLORS.primary + '22',
                    fill: true,
                    tension: 0.3,
                    pointRadius: 4,
                    pointBackgroundColor: COLORS.primary
                }]
            },
            options: {
                ...chartDefaults,
                plugins: {
                    ...chartDefaults.plugins,
                    legend: { display: false }
                },
                scales: {
                    x: {
                        ticks: { color: COLORS.text, font: { size: 10 } },
                        grid: { display: false }
                    },
                    y: {
                        ticks: {
                            color: COLORS.text,
                            callback: v => '$' + (v / 1000).toFixed(0) + 'k',
                            font: { size: 10 }
                        },
                        grid: { color: COLORS.grid }
                    }
                }
            }
        });
    }

    function renderAll(merchants) {
        renderDonutChart(merchants);
        renderBarChart(merchants);
        renderRadarChart(merchants);
    }

    return {
        renderAll,
        renderDetailChart
    };
})();
