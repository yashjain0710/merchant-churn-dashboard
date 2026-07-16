const MerchantData = (function () {
    const STORAGE_KEY = 'churn_dashboard_merchants';

    const CATEGORIES = ['Retail', 'Food & Beverage', 'Services', 'E-commerce', 'Healthcare', 'Education'];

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

        const daysSinceTx = p.daysSinceTx != null ? p.daysSinceTx : (revenueTrend === 'declining' ? rand(14, 90) : rand(0, 30));

        const refundRate = p.refundRate != null ? p.refundRate :
            revenueTrend === 'declining' ? randFloat(8, 25) :
            revenueTrend === 'growing' ? randFloat(0.5, 4) : randFloat(2, 8);

        const customerRating = p.customerRating != null ? p.customerRating :
            revenueTrend === 'declining' ? randFloat(1.5, 3.2) :
            revenueTrend === 'growing' ? randFloat(4.2, 5.0) : randFloat(3.3, 4.6);

        const joinDate = p.joinDate || new Date(Date.now() - rand(180, 1800) * 86400000);
        const openTickets = p.openTickets != null ? p.openTickets :
            revenueTrend === 'declining' ? rand(2, 10) : rand(0, 2);

        return {
            id: id,
            name: name,
            category: category,
            joinDate: joinDate.toISOString().slice(0, 10),
            monthlyRevenue: baseRevenue,
            previousMonthRevenue: prevRevenue,
            transactionCount: txCount,
            previousMonthTransactions: prevTxCount,
            daysSinceLastTransaction: daysSinceTx,
            averageOrderValue: Math.round(baseRevenue / Math.max(txCount, 1)),
            refundRate: refundRate,
            customerRating: customerRating,
            openSupportTickets: openTickets,
            revenueHistory: generateRevenueHistory(baseRevenue, revenueTrend),
            revenueTrend: revenueTrend
        };
    }

    function generateSampleData(count) {
        const merchants = [];
        const n = count || 30;

        const profiles = [
            { name: 'ABC Electronics', category: 'Retail', baseRevenue: 12000, revenueTrend: 'stable', txCount: 420, daysSinceTx: 0, refundRate: 2.1, customerRating: 4.8, openTickets: 0 },
            { name: 'XYZ Fashion', category: 'Retail', baseRevenue: 8000, revenueTrend: 'stable', txCount: 210, daysSinceTx: 3, refundRate: 3.5, customerRating: 4.2, openTickets: 1 },
            { name: 'Coffee Hub', category: 'Food & Beverage', baseRevenue: 7000, revenueTrend: 'stable', txCount: 180, daysSinceTx: 2, refundRate: 1.8, customerRating: 4.5, openTickets: 0 },

            { name: 'FreshBite Cafe', category: 'Food & Beverage', baseRevenue: 5500, revenueTrend: 'growing', txCount: 320, daysSinceTx: 1, refundRate: 1.2, customerRating: 4.7, openTickets: 0 },
            { name: 'Trending Threads', category: 'Retail', baseRevenue: 89000, revenueTrend: 'growing', txCount: 450, daysSinceTx: 2, refundRate: 2.0, customerRating: 4.9, openTickets: 0 },
            { name: 'Bloom & Grow Nursery', category: 'Retail', baseRevenue: 55000, revenueTrend: 'growing', txCount: 280, daysSinceTx: 5, refundRate: 1.5, customerRating: 4.6, openTickets: 1 },
            { name: 'DataPulse Analytics', category: 'E-commerce', baseRevenue: 110000, revenueTrend: 'growing', txCount: 150, daysSinceTx: 1, refundRate: 0.8, customerRating: 4.9, openTickets: 0 },

            { name: 'Crumbling Crust Pizza', category: 'Food & Beverage', baseRevenue: 28000, revenueTrend: 'declining', txCount: 340, daysSinceTx: 28, refundRate: 12.5, customerRating: 2.8, openTickets: 4 },
            { name: 'Fading Fashion House', category: 'Retail', baseRevenue: 45000, revenueTrend: 'declining', txCount: 120, daysSinceTx: 42, refundRate: 15.0, customerRating: 2.1, openTickets: 6 },
            { name: 'Stagnant Supply Co.', category: 'E-commerce', baseRevenue: 67000, revenueTrend: 'declining', txCount: 89, daysSinceTx: 55, refundRate: 18.0, customerRating: 1.8, openTickets: 8 },
            { name: 'Withering Wellness Spa', category: 'Healthcare', baseRevenue: 32000, revenueTrend: 'declining', txCount: 60, daysSinceTx: 35, refundRate: 10.0, customerRating: 2.5, openTickets: 3 },
            { name: 'Silent Sound Studio', category: 'Services', baseRevenue: 18000, revenueTrend: 'declining', txCount: 30, daysSinceTx: 60, refundRate: 20.0, customerRating: 2.0, openTickets: 7 },

            { name: 'Lucky Leaf Grocery', category: 'Retail', baseRevenue: 22000, revenueTrend: 'stable', txCount: 380, daysSinceTx: 4, refundRate: 3.0, customerRating: 4.0, openTickets: 1 },
            { name: 'Bright Spark Electronics', category: 'E-commerce', baseRevenue: 45000, revenueTrend: 'stable', txCount: 190, daysSinceTx: 1, refundRate: 4.5, customerRating: 3.8, openTickets: 2 },
            { name: 'Happy Paws Pet Store', category: 'Retail', baseRevenue: 15000, revenueTrend: 'stable', txCount: 260, daysSinceTx: 6, refundRate: 2.5, customerRating: 4.3, openTickets: 0 },
            { name: 'Zen Yoga Studio', category: 'Healthcare', baseRevenue: 9000, revenueTrend: 'stable', txCount: 110, daysSinceTx: 8, refundRate: 5.0, customerRating: 3.9, openTickets: 1 },
            { name: 'Quick Mart Convenience', category: 'Retail', baseRevenue: 18000, revenueTrend: 'stable', txCount: 520, daysSinceTx: 1, refundRate: 1.5, customerRating: 4.1, openTickets: 0 },
            { name: 'Sunrise Bakery', category: 'Food & Beverage', baseRevenue: 11000, revenueTrend: 'stable', txCount: 290, daysSinceTx: 3, refundRate: 2.8, customerRating: 4.4, openTickets: 1 },

            { name: 'Golden Grill Restaurant', category: 'Food & Beverage', baseRevenue: 35000, revenueTrend: 'stable', txCount: 500, daysSinceTx: 2, refundRate: 4.0, customerRating: 4.0, openTickets: 2 },
            { name: 'Ocean Breeze Surf Shop', category: 'Retail', baseRevenue: 20000, revenueTrend: 'stable', txCount: 150, daysSinceTx: 7, refundRate: 6.0, customerRating: 3.5, openTickets: 2 },
            { name: 'Thunder Gym', category: 'Healthcare', baseRevenue: 40000, revenueTrend: 'stable', txCount: 600, daysSinceTx: 1, refundRate: 3.0, customerRating: 4.3, openTickets: 1 },
            { name: 'City Cuts Salon', category: 'Services', baseRevenue: 14000, revenueTrend: 'stable', txCount: 200, daysSinceTx: 5, refundRate: 2.0, customerRating: 4.1, openTickets: 0 },

            { name: 'Neon Nails Spa', category: 'Services', baseRevenue: 6000, revenueTrend: 'growing', txCount: 140, daysSinceTx: 2, refundRate: 1.0, customerRating: 4.8, openTickets: 0 },
            { name: 'CloudNine Software', category: 'E-commerce', baseRevenue: 200000, revenueTrend: 'growing', txCount: 80, daysSinceTx: 1, refundRate: 0.5, customerRating: 4.9, openTickets: 0 },
            { name: 'Maple Deli', category: 'Food & Beverage', baseRevenue: 8500, revenueTrend: 'growing', txCount: 170, daysSinceTx: 3, refundRate: 2.2, customerRating: 4.4, openTickets: 1 },

            { name: 'Vintage Vault', category: 'Retail', baseRevenue: 16000, revenueTrend: 'declining', txCount: 95, daysSinceTx: 18, refundRate: 9.0, customerRating: 3.0, openTickets: 3 },
            { name: 'QuickFix Mechanics', category: 'Services', baseRevenue: 25000, revenueTrend: 'declining', txCount: 75, daysSinceTx: 25, refundRate: 7.5, customerRating: 3.2, openTickets: 2 },
            { name: 'Pixel Perfect Design', category: 'Services', baseRevenue: 38000, revenueTrend: 'declining', txCount: 45, daysSinceTx: 20, refundRate: 11.0, customerRating: 2.7, openTickets: 5 },
            { name: 'Spice Route Kitchen', category: 'Food & Beverage', baseRevenue: 22000, revenueTrend: 'declining', txCount: 160, daysSinceTx: 15, refundRate: 8.5, customerRating: 3.1, openTickets: 3 },
            { name: 'Green Valley Health', category: 'Healthcare', baseRevenue: 50000, revenueTrend: 'declining', txCount: 100, daysSinceTx: 30, refundRate: 14.0, customerRating: 2.3, openTickets: 6 }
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
