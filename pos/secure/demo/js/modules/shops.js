const ShopsModule = {
    // 1. Shop list request ကို render မတိုင်ခင် သီးသန့် function တစ်ခုအနေဖြင့် ရေးသားခြင်း
    async fetchShopsList() {
        try {
            // Store ထဲမှ သို့မဟုတ် localStorage မှ Token ကို ယူခြင်း
            const token = (typeof Store !== 'undefined' && Store.token) || localStorage.getItem('nexus_token') || localStorage.getItem('jwt_token') || '';

            const response = await fetch('../index.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-TOKEN': token
                },
                body: JSON.stringify({
                    action: "1003",
                    token: token
                })
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error("Failed to fetch shops:", error);
            return { status: 500, message: "Network error: " + error.message };
        }
    },

    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="glass-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-shop text-cyan-400"></i> Multi-Branch & Shop Management (1003)</h3>
                        <p class="text-xs text-slate-400 mt-0.5">Configure enterprise branches and store locations</p>
                    </div>
                    <button onclick="ShopsModule.openModal()" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20">
                        <i class="fa-solid fa-plus"></i> Add Shop / Branch (1000)
                    </button>
                </div>

                <div class="glass-panel rounded-2xl overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                    <th class="py-3.5 px-4">Branch Name</th>
                                    <th class="py-3.5 px-4">Location / Address</th>
                                    <th class="py-3.5 px-4">Phone</th>
                                    <th class="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="shops-table-body" class="divide-y divide-slate-800/60 text-xs">
                                <tr><td colspan="4" class="py-8 text-center text-slate-500">Loading shops...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        await this.loadShops();
    },

    async loadShops() {
        const tbody = document.getElementById('shops-table-body');
        if (!tbody) return;

        // render မတိုင်မီ တည်ဆောက်ထားသော fetchShopsList() ကို ခေါ်ယူခြင်း
        const res = await this.fetchShopsList();

        if (res && res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-slate-500">No branches found.</td></tr>`;
                return;
            }

            tbody.innerHTML = res.data.map(s => {
                const name = s.name ? s.name.trim() : '';
                const address = s.address ? s.address.trim() : '-';
                const phone = s.phone ? s.phone.trim() : '-';

                return `
                    <tr class="hover:bg-slate-900/40 transition">
                        <td class="py-3 px-4 font-medium text-white">${name}</td>
                        <td class="py-3 px-4 text-slate-300">${address}</td>
                        <td class="py-3 px-4 text-slate-400 font-mono text-[11px]">${phone}</td>
                        <td class="py-3 px-4 text-right space-x-1">
                            <button onclick='ShopsModule.openModal(${JSON.stringify(s).replace(/"/g, '"')})' class="p-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition" title="Edit"><i class="fa-solid fa-pen"></i></button>
                            <button onclick="ShopsModule.deleteShop('${s.id}')" class="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition" title="Delete"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    </tr>
                `;
            }).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-red-400">${res ? res.message : 'Failed to load shops'}</td></tr>`;
        }
    },

    openModal(shop = null) {
        const modal = document.getElementById('modal-container');
        if (!modal) return;
        modal.classList.remove('hidden');
        modal.innerHTML = `
            <div class="glass-panel w-full max-w-md p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <h3 class="font-bold text-sm text-white flex items-center gap-2">
                        <i class="fa-solid ${shop ? 'fa-pen-to-square text-indigo-400' : 'fa-plus-circle text-cyan-400'}"></i>
                        ${shop ? 'Edit Branch (1001)' : 'Add Branch (1000)'}
                    </h3>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <form id="shop-form" class="space-y-4 text-xs">
                    <input type="hidden" id="form-shop-id" value="${shop?.id || ''}">
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Branch Name *</label>
                        <input type="text" id="form-shop-name" required value="${shop?.name || ''}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Phone</label>
                        <input type="text" id="form-shop-phone" value="${shop?.phone || ''}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Address</label>
                        <textarea id="form-shop-address" rows="2" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">${shop?.address || ''}</textarea>
                    </div>
                    <div class="flex gap-2 pt-2">
                        <button type="submit" class="flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition">Save Branch</button>
                        <button type="button" onclick="document.getElementById('modal-container').classList.add('hidden')" class="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('shop-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('form-shop-id').value;
            const shop_name = document.getElementById('form-shop-name').value;
            const phone_no = document.getElementById('form-shop-phone').value;
            const address = document.getElementById('form-shop-address').value;
            
            const token = (typeof Store !== 'undefined' && Store.token) || localStorage.getItem('nexus_token') || localStorage.getItem('jwt_token') || '';

            const payload = { 
                action: id ? "1001" : "1000",
                token: token,
                shop_name, 
                phone_no, 
                address 
            };

            if (id) {
                payload.id = id;
                payload.uuid = id;
            }

            try {
                const response = await fetch('../index.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-TOKEN': token
                    },
                    body: JSON.stringify(payload)
                });
                const res = await response.json();

                if (res.status === 200) {
                    document.getElementById('modal-container').classList.add('hidden');
                    this.loadShops();
                } else {
                    alert(res.message || 'Operation failed');
                }
            } catch (err) {
                alert('Connection error: ' + err.message);
            }
        });
    },

    async deleteShop(id) {
        if (!confirm('Are you sure you want to delete this branch?')) return;
        
        const token = (typeof Store !== 'undefined' && Store.token) || localStorage.getItem('nexus_token') || localStorage.getItem('jwt_token') || '';

        try {
            const response = await fetch('../index.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-TOKEN': token
                },
                body: JSON.stringify({
                    action: "1002",
                    token: token,
                    id: id,
                    uuid: id
                })
            });
            const res = await response.json();

            if (res.status === 200) {
                this.loadShops();
            } else {
                alert(res.message || 'Failed to delete branch');
            }
        } catch (err) {
            alert('Connection error: ' + err.message);
        }
    }
};

// မျက်နှာပြင် အလိုအလျောက် ဝင်ရောက်လာချိန် (သို့မဟုတ် Refresh လုပ်ချိန်) တွင် load ဖြစ်စေရန်
window.addEventListener('DOMContentLoaded', () => {
    const mainContainer = document.getElementById('main-content-area');
    if (mainContainer && window.location.hash.includes('shops')) {
        ShopsModule.render(mainContainer);
    }
});