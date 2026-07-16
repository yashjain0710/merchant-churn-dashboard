const MerchantData = (function () {
    const STORAGE_KEY = 'churn_dashboard_merchants';

    const CATEGORIES = ['Retail', 'Food & Beverage', 'Services', 'E-commerce', 'Healthcare', 'Education'];
    const REGIONS = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West Coast', 'Pacific Northwest'];

    const MERCHANT_NAMES = [
        'GreenLeaf Market', 'TechHub Solutions', 'Coastal Coffee Co.', 'Urban Threads',
        'FreshPlate Kitchen', 'DataDrive Analytics', 'Sunset Petals', 'QuickFix Hardware',
        'BlueWave Surf Shop', 'Golden Grain Bakery', 'NightOwl Bookstore', 'Evergreen Wellness',
        'Peak Performance Gym', 'RiverWalk Cafe', 'Summit Legal Group', 'Horizon Travel Agency',
        'Maple Street Dentistry', 'Pioneer Auto Repair', 'Crystal Clear Cleaning', 'Sage & Thyme Catering',
        'IronBridge Fitness', 'Lighthouse Learning', 'Midtown Pharmacy', 'Oakwood Florist',
        'Redwood Records', 'Skyline Coworking', 'Tidewater Brewing', 'Velvet Vine Winery',
        'Windswept Photography', 'Yellowstone Outfitters'
    ];

    function rand(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function randFloat(min, max) {
        return Math.round((Math.random() * (max - min) + min) * 100) / 100;
    }

    function pick(arr) {
        return arr[rand(0, arr.length - 1)];
    }

    function daysAgo(date) {
        return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    }

    function generateRevenueHistory(currentRevenue, trend) {
        const history = [];
        let rev = currentRevenue;
        for (let i = 5; i >= 0; i--) {
            const month = new Date();
            month.setMonth(month.getMonth() - i);
            const jitter = rev * (0.9 + Math.random() * 0.2);
            history.push({
                month: month.toISOString().slice(0, 7),
                revenue: Math.round(jitter)
            });
            if (trend === 'declining') rev *= (1 + Math.random() * 0.12);
            else if (trend === 'growing') rev *= (1 - Math.random() * 0.08);
        }
        if (trend === 'declining') history.reverse();
        return history;
    }

    function generateMerchant(id, profile) {
        const p = profile || {};
        const name = p.name || MERCHANT_NAMES[id % MERCHANT_NAMES.length];
        const category = p.category || pick(CATEGORIES);
        const region = p.region || pick(REGIONS);

        const baseRevenue = p.baseRevenue || rand(5000, 120000);
        const revenueTrend = p.revenueTrend || pick(['stable', 'growing', 'declining']);

        const prevRevenue = revenueTrend === 'declining'
            ? Math.round(baseRevenue * (1 + randFloat(0.05, 0.30)))
            : revenueTrend === 'growing'
                ? Math.round(baseRevenue * (1 - randFloat(0.03, 0.15)))
                : Math.round(baseRevenue * (0.95 + Math.random() * 0.1));

        const txCount = p.txCount || rand(20, 800);
        const prevTxCount = revenueTrend === 'declining'
            ? Math.round(txCount * (1 + randFloat(0.05, 0.25)))
            : revenueTrend === 'growing'
                ? Math.round(txCount * (1 - randFloat(0.05, 0.2)))
                : Math.round(txCount * (0.9 + Math.random() * 0.2));

        const daysSinceTx = p.daysSinceTx || (revenueTrend === 'declining' ? rand(14, 90) : rand(0, 30));

        const joinDate = p.joinDate || new Date(Date.now() - rand(180, 1800) * 86400000);
        const contractDays = p.contractDays != null ? p.contractDays : rand(-15, 365);
        const openTickets = p.openTickets != null ? p.openTickets : (revenueTrend === 'declining' ? rand(1, 8) : rand(0, 3));

        return {
            id: id,
            name: name,
            category: category,
            region: region,
            joinDate: joinDate.toISOString().slice(0, 10),
            monthlyRevenue: baseRevenue,
            previousMonthRevenue: prevRevenue,
            transactionCount: txCount,
            previousMonthTransactions: prevTxCount,
            daysSinceLastTransaction: daysSinceTx,
            averageOrderValue: Math.round(baseRevenue / Math.max(txCount, 1)),
            openSupportTickets: openTickets,
            contractDaysRemaining: contractDays,
            revenueHistory: generateRevenueHistory(baseRevenue, revenueTrend),
            revenueTrend: revenueTrend
        };
    }

    function generateSampleData(count) {
        const merchants = [];
        const n = count || 25;

        const profiles = [
            { name: 'Fading Fashion House', category: 'Retail', baseRevenue: 45000, revenueTrend: 'declining', txCount: 120, daysSinceTx: 42, openTickets: 5, contractDays: 12 },
            { name: 'Crumbling Crust Pizza', category: 'Food & Beverage', baseRevenue: 28000, revenueTrend: 'declining', txCount: 340, daysSinceTx: 28, openTickets: 3, contractDays: 45 },
            { name: 'Stagnant Supply Co.', category: 'E-commerce', baseRevenue: 67000, revenueTrend: 'declining', txCount: 89, daysSinceTx: 55, openTickets: 7, contractDays: -5 },
            { name: 'Withering Wellness Spa', category: 'Healthcare', baseRevenue: 32000, revenueTrend: 'declining', txCount: 60, daysSinceTx: 35, openTickets: 2, contractDays: 20 },
            { name: 'Silent Sound Studio', category: 'Services', baseRevenue: 18000, revenueTrend: 'declining', txCount: 30, daysSinceTx: 60, openTickets: 4, contractDays: 8 },
            { name: 'Trending Threads', category: 'Retail', baseRevenue: 89000, revenueTrend: 'growing', txCount: 450, daysSinceTx: 2, openTickets: 0, contractDays: 300 },
            { name: 'Bloom & Grow Nursery', category: 'Retail', baseRevenue: 55000, revenueTrend: 'growing', txCount: 280, daysSinceTx: 5, openTickets: 1, contractDays: 250 },
            { name: 'DataPulse Analytics', category: 'E-commerce', baseRevenue: 110000, revenueTrend: 'growing', txCount: 150, daysSinceTx: 1, openTickets: 0, contractDays: 340 },
        ];

        for (let i = 0; i < Math.min(profiles.length, n); i++) {
            merchants.push(generateMerchant(i, profiles[i]));
        }

        for (let i = profiles.length; i < n; i++) {
            merchants.push(generateMerchant(i));
        }

        return merchants;
    }

    function save(merchants) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merchants));
    }

    function load() {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return null;
        try {
            return JSON.parse(data);
        } catch (e) {
            return null;
        }
    }

    function clear() {
        localStorage.removeItem(STORAGE_KEY);
    }

    function exportJSON(merchants) {
        const blob = new Blob([JSON.stringify(merchants, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'merchant-churn-data.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    function importJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (Array.isArray(data)) {
                        resolve(data);
                    } else {
                        reject(new Error('Invalid format: expected an array'));
                    }
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    return {
        generateSampleData,
        save,
        load,
        clear,
        exportJSON,
        importJSON
    };
})();
