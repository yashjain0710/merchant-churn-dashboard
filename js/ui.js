const UI = (function () {
    let currentFilter = 'all';
    let currentSearch = '';
    let currentSort = { field: 'riskScore', direction: 'desc' };
    let scoredMerchants = [];
    let selectedMerchant = null;

    function formatCurrency(n) {
        return '$' + n.toLocaleString();
    }

    function formatChange(current, previous) {
        if (previous === 0) return '<span class="change-positive">N/A</span>';
        const pct = ((current - previous) / previous * 100).toFixed(1);
        if (pct > 0) return '<span class="change-positive">+' + pct + '%</span>';
        if (pct < 0) return '<span class="change-negative">' + pct + '%</span>';
        return '<span>' + pct + '%</span>';
    }

    function ratingStars(rating) {
        const full = Math.floor(rating);
        const half = rating % 1 >= 0.5 ? 1 : 0;
        let stars = '';
        for (let i = 0; i < full; i++) stars += '\u2605';
        if (half) stars += '\u00BD';
        return stars;
    }

    function updateStats(merchants) {
        document.getElementById('statTotal').textContent = merchants.length;
        document.getElementById('statHigh').textContent = merchants.filter(function (m) { return m.riskTier === 'high'; }).length;
        document.getElementById('statMedium').textContent = merchants.filter(function (m) { return m.riskTier === 'medium'; }).length;
        document.getElementById('statLow').textContent = merchants.filter(function (m) { return m.riskTier === 'low'; }).length;
    }

    function getFilteredMerchants() {
        let filtered = scoredMerchants;

        if (currentFilter !== 'all') {
            filtered = filtered.filter(function (m) { return m.riskTier === currentFilter; });
        }

        if (currentSearch) {
            const q = currentSearch.toLowerCase();
            filtered = filtered.filter(function (m) {
                return m.name.toLowerCase().includes(q) ||
                    m.category.toLowerCase().includes(q);
            });
        }

        return filtered;
    }

    function sortMerchants(merchants) {
        const field = currentSort.field;
        const dir = currentSort.direction === 'asc' ? 1 : -1;

        return merchants.slice().sort(function (a, b) {
            let aVal = a[field];
            let bVal = b[field];

            if (field === 'revenueChange') {
                aVal = a.previousMonthRevenue > 0 ? (a.monthlyRevenue - a.previousMonthRevenue) / a.previousMonthRevenue : 0;
                bVal = b.previousMonthRevenue > 0 ? (b.monthlyRevenue - b.previousMonthRevenue) / b.previousMonthRevenue : 0;
            }

            if (typeof aVal === 'string') return aVal.localeCompare(bVal) * dir;
            return (aVal - bVal) * dir;
        });
    }

    function renderTable() {
        const filtered = getFilteredMerchants();
        const sorted = sortMerchants(filtered);
        const tbody = document.getElementById('merchantTableBody');
        const empty = document.getElementById('emptyState');

        if (sorted.length === 0) {
            tbody.innerHTML = '';
            empty.style.display = 'block';
            return;
        }

        empty.style.display = 'none';

        tbody.innerHTML = sorted.map(function (m) {
            return '<tr data-id="' + m.id + '">' +
                '<td><strong>' + m.name + '</strong></td>' +
                '<td>' + m.category + '</td>' +
                '<td>' + formatCurrency(m.monthlyRevenue) + '</td>' +
                '<td>' + formatChange(m.monthlyRevenue, m.previousMonthRevenue) + '</td>' +
                '<td>' + m.transactionCount.toLocaleString() + '</td>' +
                '<td>' + m.daysSinceLastTransaction + 'd</td>' +
                '<td>' + m.refundRate.toFixed(1) + '%</td>' +
                '<td>' + m.customerRating.toFixed(1) + ' ' + ratingStars(m.customerRating) + '</td>' +
                '<td><strong>' + m.riskScore + '</strong>/100</td>' +
                '<td><span class="risk-badge ' + m.riskTier + '">' + m.riskTier + '</span></td>' +
                '</tr>';
        }).join('');

        tbody.querySelectorAll('tr').forEach(function (tr) {
            tr.addEventListener('click', function () {
                const id = parseInt(tr.dataset.id);
                const merchant = scoredMerchants.find(function (m) { return m.id === id; });
                if (merchant) showDetail(merchant);
            });
        });
    }

    function updateSortArrows() {
        document.querySelectorAll('.merchant-table th').forEach(function (th) {
            th.classList.remove('sort-asc', 'sort-desc');
            if (th.dataset.sort === currentSort.field) {
                th.classList.add(currentSort.direction === 'asc' ? 'sort-asc' : 'sort-desc');
            }
        });
    }

    function showDetail(merchant) {
        selectedMerchant = merchant;
        const panel = document.getElementById('detailPanel');

        document.getElementById('detailName').textContent = merchant.name;
        document.getElementById('detailCategory').textContent = merchant.category;
        document.getElementById('detailJoinDate').textContent = merchant.joinDate;
        document.getElementById('detailTickets').textContent = merchant.openSupportTickets;

        document.getElementById('detailRevenue').textContent = formatCurrency(merchant.monthlyRevenue);
        document.getElementById('detailTransactions').textContent = merchant.transactionCount.toLocaleString();
        document.getElementById('detailRefundRate').textContent = merchant.refundRate.toFixed(1) + '%';
        document.getElementById('detailRating').textContent = merchant.customerRating.toFixed(1) + ' / 5.0';

        const breakdown = document.getElementById('detailBreakdown');
        const signals = merchant.riskSignals;

        breakdown.innerHTML =
            '<div class="score-row">' +
            '<span>Revenue Decline</span>' +
            '<div class="score-row-bar"><div class="score-row-fill" style="width:' + (signals.revenueDrop / 25 * 100) + '%;background:' + getSignalColor(signals.revenueDrop, 25) + '"></div></div>' +
            '<span>' + signals.revenueDrop + ' / 25</span>' +
            '</div>' +
            '<div class="score-row">' +
            '<span>Transaction Drop</span>' +
            '<div class="score-row-bar"><div class="score-row-fill" style="width:' + (signals.transactionDrop / 25 * 100) + '%;background:' + getSignalColor(signals.transactionDrop, 25) + '"></div></div>' +
            '<span>' + signals.transactionDrop + ' / 25</span>' +
            '</div>' +
            '<div class="score-row">' +
            '<span>Inactivity</span>' +
            '<div class="score-row-bar"><div class="score-row-fill" style="width:' + (signals.inactivity / 20 * 100) + '%;background:' + getSignalColor(signals.inactivity, 20) + '"></div></div>' +
            '<span>' + signals.inactivity + ' / 20</span>' +
            '</div>' +
            '<div class="score-row">' +
            '<span>Refund Rate</span>' +
            '<div class="score-row-bar"><div class="score-row-fill" style="width:' + (signals.refundRate / 15 * 100) + '%;background:' + getSignalColor(signals.refundRate, 15) + '"></div></div>' +
            '<span>' + signals.refundRate + ' / 15</span>' +
            '</div>' +
            '<div class="score-row">' +
            '<span>Customer Rating</span>' +
            '<div class="score-row-bar"><div class="score-row-fill" style="width:' + (signals.lowRating / 15 * 100) + '%;background:' + getSignalColor(signals.lowRating, 15) + '"></div></div>' +
            '<span>' + signals.lowRating + ' / 15</span>' +
            '</div>';

        const scoreBar = document.getElementById('detailScoreBar');
        const scoreValue = document.getElementById('detailScoreValue');
        let barColor = '#22c55e';
        if (merchant.riskScore >= 61) barColor = '#ef4444';
        else if (merchant.riskScore >= 31) barColor = '#f59e0b';
        scoreBar.style.width = merchant.riskScore + '%';
        scoreBar.style.background = barColor;
        scoreValue.textContent = merchant.riskScore + ' / 100 (' + merchant.riskTier.toUpperCase() + ')';

        const actionEl = document.getElementById('detailAction');
        actionEl.className = 'action-card ' + merchant.riskTier + '-action';
        actionEl.innerHTML = merchant.recommendation.split('\n').map(function (p) {
            return '<p style="margin-bottom:8px">' + p + '</p>';
        }).join('');

        panel.style.display = 'block';

        if (typeof Charts !== 'undefined') {
            Charts.renderDetailChart(merchant);
        }
    }

    function getSignalColor(points, max) {
        const ratio = points / max;
        if (ratio >= 0.6) return '#ef4444';
        if (ratio >= 0.3) return '#f59e0b';
        return '#22c55e';
    }

    function hideDetail() {
        document.getElementById('detailPanel').style.display = 'none';
        selectedMerchant = null;
    }

    function init(data) {
        scoredMerchants = ChurnScoring.scoreAll(data);
        updateStats(scoredMerchants);
        renderTable();
        updateSortArrows();

        if (typeof Charts !== 'undefined') {
            Charts.renderAll(scoredMerchants);
        }
    }

    function getScoredMerchants() {
        return scoredMerchants;
    }

    function setFilter(filter) {
        currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(function (btn) {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        renderTable();
    }

    function setSearch(query) {
        currentSearch = query;
        renderTable();
    }

    function setSort(field) {
        if (currentSort.field === field) {
            currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
        } else {
            currentSort.field = field;
            currentSort.direction = field === 'name' ? 'asc' : 'desc';
        }
        updateSortArrows();
        renderTable();
    }

    return {
        init: init,
        getScoredMerchants: getScoredMerchants,
        setFilter: setFilter,
        setSearch: setSearch,
        setSort: setSort,
        hideDetail: hideDetail,
        showDetail: showDetail,
        renderTable: renderTable
    };
})();
