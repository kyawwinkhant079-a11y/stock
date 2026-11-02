const SalesModule = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="glass-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-clock-rotate-left text-cyan-400"></i> Sales History & Invoices (1122)</h3>
                        <p class="text-xs text-slate-400 mt-0.5">Review completed transactions and print receipts</p>
                    </div>
                    <button onclick="SalesModule.loadSales()" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs rounded-xl border border-slate-700 flex items-center gap-2">
                        <i class="fa-solid fa-rotate"></i> Refresh
                    </button>
                </div>

                <div class="glass-panel rounded-2xl overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                    <th class="py-3.5 px-4">Sale ID</th>
                                    <th class="py-3.5 px-4">Final Amount</th>
                                    <th class="py-3.5 px-4">Payment Method</th>
                                    <th class="py-3.5 px-4">Date</th>
                                    <th class="py-3.5 px-4 text-right">Invoice (1121)</th>
                                </tr>
                            </thead>
                            <tbody id="sales-table-body" class="divide-y divide-slate-800/60 text-xs">
                                <tr><td colspan="5" class="py-8 text-center text-slate-500">Loading sales history...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        await this.loadSales();
    },

    async loadSales() {
        const res = await API.request('1122');
        const tbody = document.getElementById('sales-table-body');
        if (!tbody) return;

        if (res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-500">No sales records found.</td></tr>`;
                return;
            }

            tbody.innerHTML = res.data.map(s => `
                <tr class="hover:bg-slate-900/40 transition">
                    <td class="py-3 px-4 font-mono text-[11px] text-slate-400">${s.id}</td>
                    <td class="py-3 px-4 font-bold font-mono text-cyan-400">$${parseFloat(s.final_amount || 0).toFixed(2)}</td>
                    <td class="py-3 px-4 text-slate-300">${s.payment_method || 'Cash'}</td>
                    <td class="py-3 px-4 text-slate-400 text-[11px]">${s.created_at || '-'}</td>
                    <td class="py-3 px-4 text-right">
                        <button onclick="SalesModule.viewInvoice('${s.id}')" class="px-3 py-1 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg text-xs transition">
                            <i class="fa-solid fa-eye mr-1"></i> View
                        </button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-red-400">${res.message || 'Failed to load sales'}</td></tr>`;
        }
    },

    async viewInvoice(sale_id) {
        const res = await API.request('1121', { sale_id });
        const modal = document.getElementById('modal-container');
        modal.classList.remove('hidden');

        if (res.status === 200 && res.data) {
            const sale = res.data;
            modal.innerHTML = `
                <div class="glass-panel w-full max-w-lg p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in text-xs space-y-4">
                    <div class="flex items-center justify-between pb-3 border-b border-slate-800">
                        <div>
                            <h3 class="font-bold text-sm text-white">Invoice Receipt</h3>
                            <p class="text-[10px] text-slate-400 font-mono">ID: ${sale.id}</p>
                        </div>
                        <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    <div class="space-y-2 font-mono text-slate-300">
                        <div class="flex justify-between"><span>Date:</span><span>${sale.created_at || '-'}</span></div>
                        <div class="flex justify-between"><span>Payment Method:</span><span>${sale.payment_method || 'Cash'}</span></div>
                    </div>
                    <div class="border-t border-b border-slate-800 py-3 space-y-2">
                        <p class="font-bold text-white mb-2">Items Purchased:</p>
                        ${(sale.items || []).map(i => `
                            <div class="flex justify-between text-slate-300">
                                <span>${i.product_name || 'Product'} x ${i.quantity}</span>
                                <span class="font-mono">$${parseFloat(i.subtotal || (i.unit_price * i.quantity)).toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="space-y-1 font-mono pt-1">
                        <div class="flex justify-between text-slate-400"><span>Total:</span><span>$${parseFloat(sale.total_amount || 0).toFixed(2)}</span></div>
                        <div class="flex justify-between text-slate-400"><span>Discount:</span><span>$${parseFloat(sale.discount || 0).toFixed(2)}</span></div>
                        <div class="flex justify-between text-base font-bold text-cyan-400 pt-2 border-t border-slate-800"><span>Final Total:</span><span>$${parseFloat(sale.final_amount || 0).toFixed(2)}</span></div>
                    </div>
                </div>
            `;
        } else {
            modal.innerHTML = `
                <div class="glass-panel w-full max-w-md p-6 rounded-3xl text-center space-y-4">
                    <p class="text-red-400 text-xs">${res.message || 'Failed to fetch invoice details.'}</p>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs">Close</button>
                </div>
            `;
        }
    }
};