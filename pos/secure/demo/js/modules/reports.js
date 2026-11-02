const ReportsModule = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="glass-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-chart-pie text-cyan-400"></i> Analytics & Dashboard Summary (1127)</h3>
                        <p class="text-xs text-slate-400 mt-0.5">High-level enterprise performance metrics</p>
                    </div>
                    <button onclick="ReportsModule.render(document.getElementById('main-content-area'))" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs rounded-xl border border-slate-700 flex items-center gap-2">
                        <i class="fa-solid fa-rotate"></i> Refresh
                    </button>
                </div>

                <div id="reports-metrics" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div class="glass-panel p-5 rounded-2xl">
                        <p class="text-xs text-slate-400">Total Sales</p>
                        <h4 class="text-xl font-bold font-mono text-cyan-400 mt-1" id="metric-sales">Loading...</h4>
                    </div>
                    <div class="glass-panel p-5 rounded-2xl">
                        <p class="text-xs text-slate-400">Total Revenue</p>
                        <h4 class="text-xl font-bold font-mono text-emerald-400 mt-1" id="metric-revenue">Loading...</h4>
                    </div>
                    <div class="glass-panel p-5 rounded-2xl">
                        <p class="text-xs text-slate-400">Total Products</p>
                        <h4 class="text-xl font-bold font-mono text-indigo-400 mt-1" id="metric-products">Loading...</h4>
                    </div>
                    <div class="glass-panel p-5 rounded-2xl">
                        <p class="text-xs text-slate-400">Low Stock Items</p>
                        <h4 class="text-xl font-bold font-mono text-amber-400 mt-1" id="metric-stock">Loading...</h4>
                    </div>
                </div>
            </div>
        `;
        await this.loadReportData();
    },

    async loadReportData() {
        const res = await API.request('1127');
        if (res.status === 200 && res.data) {
            const d = res.data;
            if (document.getElementById('metric-sales')) document.getElementById('metric-sales').textContent = d.total_sales ?? d.sales_count ?? '0';
            if (document.getElementById('metric-revenue')) document.getElementById('metric-revenue').textContent = `$${parseFloat(d.total_revenue || d.revenue || 0).toFixed(2)}`;
            if (document.getElementById('metric-products')) document.getElementById('metric-products').textContent = d.total_products ?? '0';
            if (document.getElementById('metric-stock')) document.getElementById('metric-stock').textContent = d.low_stock ?? '0';
        }
    }
};