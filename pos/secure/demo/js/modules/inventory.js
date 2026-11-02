const InventoryModule = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass-panel p-5 rounded-2xl">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-warehouse text-cyan-400"></i> Inventory & Stock Transfers</h3>
                        <p class="text-xs text-slate-400 mt-0.5">Manage stock adjustments, branch transfers, and movement logs</p>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="InventoryModule.openTransferModal()" class="px-4 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25">
                            <i class="fa-solid fa-truck-fast"></i> Transfer Stock (1133)
                        </button>
                        <button onclick="InventoryModule.openAdjustModal()" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20">
                            <i class="fa-solid fa-sliders"></i> Adjust Stock (1132)
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Stock Transfers List -->
                    <div class="glass-panel p-5 rounded-2xl space-y-4">
                        <h4 class="font-bold text-sm text-white flex items-center justify-between">
                            <span><i class="fa-solid fa-right-left text-cyan-400 mr-2"></i> Stock Transfers (1135)</span>
                            <button onclick="InventoryModule.loadTransfers()" class="text-xs text-slate-400 hover:text-white"><i class="fa-solid fa-rotate"></i></button>
                        </h4>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                        <th class="py-3 px-3">Product</th>
                                        <th class="py-3 px-3">Qty</th>
                                        <th class="py-3 px-3">Status</th>
                                        <th class="py-3 px-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody id="transfers-table-body" class="divide-y divide-slate-800/60 text-xs">
                                    <tr><td colspan="4" class="py-6 text-center text-slate-500">Loading transfers...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Stock Movements Log -->
                    <div class="glass-panel p-5 rounded-2xl space-y-4">
                        <h4 class="font-bold text-sm text-white flex items-center justify-between">
                            <span><i class="fa-solid fa-clock-rotate-left text-amber-400 mr-2"></i> Stock Movements Log (1119)</span>
                            <button onclick="InventoryModule.loadMovements()" class="text-xs text-slate-400 hover:text-white"><i class="fa-solid fa-rotate"></i></button>
                        </h4>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                        <th class="py-3 px-3">Product</th>
                                        <th class="py-3 px-3">Type</th>
                                        <th class="py-3 px-3">Qty</th>
                                        <th class="py-3 px-3">Note</th>
                                    </tr>
                                </thead>
                                <tbody id="movements-table-body" class="divide-y divide-slate-800/60 text-xs">
                                    <tr><td colspan="4" class="py-6 text-center text-slate-500">Loading movements...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
        await Promise.all([this.loadTransfers(), this.loadMovements()]);
    },

    async loadTransfers() {
        const res = await API.request('1135');
        const tbody = document.getElementById('transfers-table-body');
        if (!tbody) return;

        if (res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-slate-500">No transfers found.</td></tr>`;
                return;
            }
            tbody.innerHTML = res.data.map(t => `
                <tr class="hover:bg-slate-900/40 transition">
                    <td class="py-3 px-3 font-medium text-white">${t.product_name || 'Product'}</td>
                    <td class="py-3 px-3 font-semibold text-cyan-400">${t.quantity}</td>
                    <td class="py-3 px-3"><span class="px-2 py-0.5 rounded text-[10px] ${t.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}">${t.status || 'Pending'}</span></td>
                    <td class="py-3 px-3 text-right">
                        ${t.status !== 'Completed' ? `<button onclick="InventoryModule.updateTransfer('${t.id}', 'Completed')" class="px-2 py-1 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded text-[10px]">Complete</button>` : '-'}
                    </td>
                </tr>
            `).join('');
        }
    },

    async loadMovements() {
        const res = await API.request('1119');
        const tbody = document.getElementById('movements-table-body');
        if (!tbody) return;

        if (res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-slate-500">No stock movements found.</td></tr>`;
                return;
            }
            tbody.innerHTML = res.data.map(m => `
                <tr class="hover:bg-slate-900/40 transition">
                    <td class="py-3 px-3 font-medium text-white">${m.product_name || 'Product'}</td>
                    <td class="py-3 px-3"><span class="px-2 py-0.5 rounded text-[10px] ${m.type === 'IN' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}">${m.type}</span></td>
                    <td class="py-3 px-3 font-semibold text-white">${m.quantity}</td>
                    <td class="py-3 px-3 text-slate-400 text-[11px] truncate max-w-[120px]">${m.note || '-'}</td>
                </tr>
            `).join('');
        }
    },

    openAdjustModal() {
        const modal = document.getElementById('modal-container');
        modal.classList.remove('hidden');
        modal.innerHTML = `
            <div class="glass-panel w-full max-w-md p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <h3 class="font-bold text-sm text-white flex items-center gap-2"><i class="fa-solid fa-sliders text-cyan-400"></i> Stock Adjustment (1132)</h3>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <form id="adjust-form" class="space-y-4 text-xs">
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Product UUID *</label>
                        <input type="text" id="adj-prod-id" required placeholder="Product ID" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Type</label>
                            <select id="adj-type" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                                <option value="IN">IN (+)</option>
                                <option value="OUT">OUT (-)</option>
                                <option value="ADJUSTMENT">ADJUSTMENT</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Quantity *</label>
                            <input type="number" id="adj-qty" required min="1" value="1" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Note / Reason</label>
                        <input type="text" id="adj-note" placeholder="Reason for adjustment..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <button type="submit" class="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition">Submit Adjustment</button>
                </form>
            </div>
        `;

        document.getElementById('adjust-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const product_id = document.getElementById('adj-prod-id').value.trim();
            const type = document.getElementById('adj-type').value;
            const quantity = parseInt(document.getElementById('adj-qty').value) || 0;
            const note = document.getElementById('adj-note').value.trim();
            const branch_id = Store.currentBranchId;

            const res = await API.request('1132', { branch_id, product_id, type, quantity, note });
            if (res.status === 200) {
                document.getElementById('modal-container').classList.add('hidden');
                this.loadMovements();
            } else {
                alert(res.message || 'Adjustment failed');
            }
        });
    },

    openTransferModal() {
        const modal = document.getElementById('modal-container');
        modal.classList.remove('hidden');
        modal.innerHTML = `
            <div class="glass-panel w-full max-w-md p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <h3 class="font-bold text-sm text-white flex items-center gap-2"><i class="fa-solid fa-truck-fast text-indigo-400"></i> Stock Transfer (1133)</h3>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <form id="transfer-form" class="space-y-4 text-xs">
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Product UUID *</label>
                        <input type="text" id="trans-prod-id" required placeholder="Product ID" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">From Branch ID *</label>
                            <input type="text" id="trans-from" required value="b1" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">To Branch ID *</label>
                            <input type="text" id="trans-to" required value="b2" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Quantity *</label>
                        <input type="number" id="trans-qty" required min="1" value="1" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <button type="submit" class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition">Request Transfer</button>
                </form>
            </div>
        `;

        document.getElementById('transfer-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const product_id = document.getElementById('trans-prod-id').value.trim();
            const from_branch_id = document.getElementById('trans-from').value.trim();
            const to_branch_id = document.getElementById('trans-to').value.trim();
            const quantity = parseInt(document.getElementById('trans-qty').value) || 0;

            const res = await API.request('1133', { from_branch_id, to_branch_id, product_id, quantity });
            if (res.status === 200) {
                document.getElementById('modal-container').classList.add('hidden');
                this.loadTransfers();
            } else {
                alert(res.message || 'Transfer request failed');
            }
        });
    },

    async updateTransfer(transfer_id, status) {
        const res = await API.request('1134', { transfer_id, status });
        if (res.status === 200) {
            this.loadTransfers();
        } else {
            alert(res.message || 'Failed to update transfer status');
        }
    }
};