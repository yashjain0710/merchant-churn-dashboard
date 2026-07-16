(function () {
    document.addEventListener('DOMContentLoaded', function () {
        document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        let merchants = MerchantData.load();
        if (merchants && merchants.length > 0) {
            UI.init(merchants);
        } else {
            merchants = MerchantData.generateSampleData(25);
            MerchantData.save(merchants);
            UI.init(merchants);
        }

        document.getElementById('btnGenerate').addEventListener('click', function () {
            if (confirm('This will replace existing data with new sample merchants. Continue?')) {
                merchants = MerchantData.generateSampleData(25);
                MerchantData.save(merchants);
                UI.init(merchants);
            }
        });

        document.getElementById('btnExport').addEventListener('click', function () {
            MerchantData.exportJSON(merchants);
        });

        document.getElementById('fileImport').addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (!file) return;
            MerchantData.importJSON(file)
                .then(function (data) {
                    merchants = data;
                    MerchantData.save(merchants);
                    UI.init(merchants);
                })
                .catch(function (err) {
                    alert('Import failed: ' + err.message);
                });
            e.target.value = '';
        });

        document.getElementById('searchInput').addEventListener('input', function (e) {
            UI.setSearch(e.target.value);
        });

        document.querySelectorAll('.filter-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                UI.setFilter(btn.dataset.filter);
            });
        });

        document.querySelectorAll('.merchant-table th[data-sort]').forEach(function (th) {
            th.addEventListener('click', function () {
                UI.setSort(th.dataset.sort);
            });
        });

        document.getElementById('detailClose').addEventListener('click', function () {
            UI.hideDetail();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                UI.hideDetail();
            }
        });
    });
})();
