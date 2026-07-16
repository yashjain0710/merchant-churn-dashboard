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
        if (pct > 0) return `<span class="change-positive">+${pct}%</span>`;
        if (pct < 0) return `<span class="change-negative">${pct}%</span>`;
        return `<span>${pct}%</span>`;
    }

    function updateStats(merchants) {
        const total = merchants.length;
        const high = merchants.filter(m => m.riskTier === 'high').length;
        const medium = merchants.filter(m => m.riskTier === 'medium').length;
        const low = merchants.filter(m => m.riskTier === 'low').length;

        document.getElementById('statTotal').textContent = total;
        document.getElementById('statHigh').textContent = high;
        document.getElementById('statMedium').textContent = medium;
        document.getElementById('statLow').textContent = low;
    }

    function getFilteredMerchants() {
        let filtered = scoredMerchants;

        if (currentFilter !== 'all') {
            filtered = filtered.filter(m => m.riskTier === currentFilter);
        }

        if (currentSearch) {
            const q = currentSearch.toLowerCase();
            filtered = filtered.filter(m =>
                m.name.toLowerCase().includes(q) ||
                m.category.toLowerCase().includes(q) ||
                m.region.toLowerCase().includes(q)
            );
        }

        return filtered;
    }

    function sortMerchants(merchants) {
        const { field, direction } = currentSort;
        const dir = direction === 'asc' ? 1 : -1;

        return [...merchants].sort((a, b) => {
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

        tbody.innerHTML = sorted.map(m => `
            <tr data-id="${m.id}">
                <td><strong>${m.name}</strong></td>
                <td>${m.category}</td>
                <td>${formatCurrency(m.monthlyRevenue)}</td>
                <td>${formatChange(m.monthlyRevenue, m.previousMonthRevenue)}</td>
                <td>${m.transactionCount.toLocaleString()}</td>
                <td>${m.daysSinceLastTransaction}</td>
                <td><strong>${m.riskScore}</strong>/100</td>
                <td><span class="risk-badge ${m.riskTier}">${m.riskTier}</span></td>
            </tr>
        `).join('');

        tbody.querySelectorAll('tr').forEach(tr => {
            tr.addEventListener('click', () => {
                const id = parseInt(tr.dataset.id);
                const merchant = scoredMerchants.find(m => m.id === id);
                if (merchant) showDetail(merchant);
            });
        });
    }

    function updateSortArrows() {
        document.querySelectorAll('.merchant-table th').forEach(th => {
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
        document.getElementById('detailRegion').textContent = merchant.region;
        document.getElementById('detailJoinDate').textContent = merchant.joinDate;
        document.getElementById('detailContract').textContent =
            merchant.contractDaysRemaining < 0
                ? `Expired ${Math.abs(merchant.contractDaysRemaining)} days ago`
                : `${merchant.contractDaysRemaining} days`;
        document.getElementById('detailTickets').textContent = merchant.openSupportTickets;

        document.getElementById('detailRevenue').textContent = formatCurrency(merchant.monthlyRevenue);
        document.getElementById('detailTransactions').textContent = merchant.transactionCount.toLocaleString();
        document.getElementById('detailAOV').textContent = formatCurrency(merchant.averageOrderValue);
        document.getElementById('detailInactive').textContent = merchant.daysSinceLastTransaction + 'd';

        const breakdown = document.getElementById('detailBreakdown');
        const labels = {
            revenueDecline: 'Revenue Decline',
            transactionDrop: 'Transaction Drop',
            inactivity: 'Inactivity',
            supportTickets: 'Support Tickets',
            contractRisk: 'Contract Risk'
        };

        breakdown.innerHTML = Object.entries(merchant.riskSignals).map(([key, val]) => {
            let color = '#22c55e';
            if (val >= 60) color = '#ef4444';
            else if (val >= 30) color = '#f59e0b';
            return `
                <div class="score-row">
                    <span>${labels[key]}</span>
                    <div class="score-row-bar"><div class="score-row-fill" style="width:${val}%;background:${color}"></div></div>
                    <span>${val}</span>
                </div>
            `;
        }).join('');

        const scoreBar = document.getElementById('detailScoreBar');
        const scoreValue = document.getElementById('detailScoreValue');
        let barColor = '#22c55e';
        if (merchant.riskScore >= 70) barColor = '#ef4444';
        else if (merchant.riskScore >= 40) barColor = '#f59e0b';
        scoreBar.style.width = merchant.riskScore + '%';
        scoreBar.style.background = barColor;
        scoreValue.textContent = merchant.riskScore + '/100';

        const actionEl = document.getElementById('detailAction');
        actionEl.className = 'action-card ' + merchant.riskTier + '-action';
        actionEl.innerHTML = merchant.recommendation.split('\n\n').map(p => `<p style="margin-bottom:8px">${p}</p>`).join('');

        panel.style.display = 'block';

        if (typeof Charts !== 'undefined') {
            Charts.renderDetailChart(merchant);
        }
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

    function getCurrentSort() {
        return currentSort;
    }

    function getCurrentFilter() {
        return currentFilter;
    }

    function setFilter(filter) {
        currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => {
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
        init,
        getScoredMerchants,
        setFilter,
        setSearch,
        setSort,
        hideDetail,
        showDetail,
        getCurrentSort,
        renderTable
    };
})();
