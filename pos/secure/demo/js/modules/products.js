const ProductsModule = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass-panel p-5 rounded-2xl">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-boxes-stacked text-cyan-400"></i> Products & Inventory Catalog</h3>
                        <p class="text-xs text-slate-400 mt-0.5">Manage products, pricing, barcodes, and stock levels</p>
                    </div>
                    <button onclick="ProductsModule.openModal()" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20">
                        <i class="fa-solid fa-plus"></i> Add New Product (1108)
                    </button>
                </div>

                <div class="glass-panel rounded-2xl overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                    <th class="py-3.5 px-4">Image</th>
                                    <th class="py-3.5 px-4">Product Name</th>
                                    <th class="py-3.5 px-4">Category</th>
                                    <th class="py-3.5 px-4">Barcode</th>
                                    <th class="py-3.5 px-4">Cost / Price</th>
                                    <th class="py-3.5 px-4">Stock</th>
                                    <th class="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="products-table-body" class="divide-y divide-slate-800/60 text-xs">
                                <tr><td colspan="7" class="py-8 text-center text-slate-500">Loading products...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        await this.loadProducts();
    },

    async loadProducts() {
        const res = await API.request('1110');
        const tbody = document.getElementById('products-table-body');
        if (!tbody) return;

        if (res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-500">No products found.</td></tr>`;
                return;
            }

            tbody.innerHTML = res.data.map(p => {
                const img = p.image ? `./${p.image}` : null;
                return `
                    <tr class="hover:bg-slate-900/40 transition">
                        <td class="py-3 px-4">
                            <div class="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden">
                                ${img ? `<img src="${img}" class="w-full h-full object-cover">` : `<i class="fa-solid fa-box text-slate-700"></i>`}
                            </div>
                        </td>
                        <td class="py-3 px-4 font-medium text-white">${p.product_name || p.name}</td>
                        <td class="py-3 px-4 text-slate-300">${p.category_name || 'N/A'}</td>
                        <td class="py-3 px-4 font-mono text-slate-400 text-[11px]">${p.barcode || '-'}</td>
                        <td class="py-3 px-4 font-mono">
                            <span class="text-slate-400">$${parseFloat(p.cost_price || 0).toFixed(2)}</span> / 
                            <span class="text-cyan-400 font-semibold">$${parseFloat(p.unit_price || p.sale_price || 0).toFixed(2)}</span>
                        </td>
                        <td class="py-3 px-4 font-semibold text-white">${p.stock_quantity ?? 0}</td>
                        <td class="py-3 px-4 text-right space-x-1">
                            <button onclick="ProductsModule.openModal(${JSON.stringify(p).replace(/"/g, '"')})" class="p-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition" title="Edit"><i class="fa-solid fa-pen"></i></button>
                            <button onclick="ProductsModule.deleteProduct('${p.id}')" class="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition" title="Delete"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    </tr>
                `;
            }).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-red-400">${res.message || 'Failed to load'}</td></tr>`;
        }
    },

    async openModal(product = null) {
        const catRes = await API.request('1105');
        const categories = catRes.data || [];

        const modal = document.getElementById('modal-container');
        modal.classList.remove('hidden');
        modal.innerHTML = `
            <div class="glass-panel w-full max-w-lg p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <h3 class="font-bold text-sm text-white flex items-center gap-2">
                        <i class="fa-solid ${product ? 'fa-pen-to-square text-indigo-400' : 'fa-plus-circle text-cyan-400'}"></i>
                        ${product ? 'Edit Product (1114)' : 'Add New Product (1108)'}
                    </h3>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                </div>

                <form id="product-form" class="space-y-4 text-xs">
                    <input type="hidden" id="form-prod-id" value="${product?.id || ''}">
                    
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Product Name *</label>
                        <input type="text" id="form-prod-name" required value="${product?.product_name || product?.name || ''}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Category</label>
                            <select id="form-prod-cat" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                                <option value="">Select Category</option>
                                ${categories.map(c => `<option value="${c.id}" ${product?.category_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Barcode</label>
                            <input type="text" id="form-prod-barcode" value="${product?.barcode || ''}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Cost Price *</label>
                            <input type="number" step="0.01" id="form-prod-cost" required value="${product?.cost_price || ''}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Sale Price *</label>
                            <input type="number" step="0.01" id="form-prod-price" required value="${product?.unit_price || product?.sale_price || ''}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                    </div>

                    ${!product ? `
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Initial Stock Quantity</label>
                        <input type="number" id="form-prod-stock" value="0" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    ` : ''}

                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Product Image</label>
                        <input type="file" id="form-prod-image" accept="image/*" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-300 text-xs">
                    </div>

                    <div class="flex gap-2 pt-2">
                        <button type="submit" class="flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition">Save Product</button>
                        <button type="button" onclick="document.getElementById('modal-container').classList.add('hidden')" class="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('product-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('form-prod-id').value;
            const product_name = document.getElementById('form-prod-name').value;
            const category_id = document.getElementById('form-prod-cat').value;
            const barcode = document.getElementById('form-prod-barcode').value;
            const cost_price = parseFloat(document.getElementById('form-prod-cost').value) || 0;
            const unit_price = parseFloat(document.getElementById('form-prod-price').value) || 0;
            const stock_quantity = parseInt(document.getElementById('form-prod-stock')?.value || 0);

            const fileInput = document.getElementById('form-prod-image');
            let image_base64 = null;
            if (fileInput.files && fileInput.files[0]) {
                image_base64 = await this.toBase64(fileInput.files[0]);
            }

            const payload = { product_name, category_id, barcode, cost_price, unit_price, image_base64 };
            if (!id) {
                payload.stock_quantity = stock_quantity;
                const res = await API.request('1108', payload);
                if (res.status === 200) {
                    document.getElementById('modal-container').classList.add('hidden');
                    this.loadProducts();
                } else {
                    alert(res.message || 'Failed to add product');
                }
            } else {
                payload.id = id;
                payload.uuid = id;
                const res = await API.request('1114', payload);
                if (res.status === 200) {
                    document.getElementById('modal-container').classList.add('hidden');
                    this.loadProducts();
                } else {
                    alert(res.message || 'Failed to update product');
                }
            }
        });
    },

    toBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    },

    async deleteProduct(id) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        const res = await API.request('1116', { id, uuid: id });
        if (res.status === 200) {
            this.loadProducts();
        } else {
            alert(res.message || 'Failed to delete product');
        }
    }
};