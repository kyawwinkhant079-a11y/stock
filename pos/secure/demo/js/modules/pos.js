const POSModule = {
    async render(container) {
        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                <!-- Products Catalog -->
                <div class="lg:col-span-2 flex flex-col space-y-4">
                    <div class="flex flex-wrap gap-2 items-center justify-between glass-panel p-4 rounded-2xl">
                        <div class="relative flex-1 min-w-[200px]">
                            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><i class="fa-solid fa-magnifying-glass"></i></span>
                            <input type="text" id="pos-search" placeholder="Search products or scan barcode..." oninput="POSModule.filterProducts(this.value)" class="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500">
                        </div>
                        <div id="pos-categories-filter" class="flex gap-1 overflow-x-auto pb-1">
                            <button onclick="POSModule.filterCategory('all')" class="px-3 py-1.5 bg-cyan-600 text-white rounded-xl text-xs font-medium shrink-0">All</button>
                        </div>
                    </div>

                    <div id="pos-products-grid" class="grid grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto max-h-[calc(100vh-220px)] p-1">
                        <!-- Products loaded dynamically -->
                    </div>
                </div>

                <!-- Cart & Checkout Sidebar -->
                <div class="glass-panel p-5 rounded-2xl flex flex-col justify-between h-[calc(100vh-120px)] lg:h-auto">
                    <div>
                        <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                            <h3 class="font-bold text-sm text-white flex items-center gap-2"><i class="fa-solid fa-cart-shopping text-cyan-400"></i> Current Order</h3>
                            <button onclick="Store.clearCart(); POSModule.renderCart();" class="text-xs text-slate-400 hover:text-red-400"><i class="fa-solid fa-trash-can"></i> Clear</button>
                        </div>
                        <div id="cart-items-list" class="divide-y divide-slate-800/60 max-h-[calc(100vh-360px)] overflow-y-auto my-3 pr-1">
                            <!-- Cart items -->
                        </div>
                    </div>

                    <div class="border-t border-slate-800 pt-4 space-y-3">
                        <div class="space-y-1.5 text-xs">
                            <div class="flex justify-between text-slate-400"><span>Subtotal</span><span id="cart-subtotal" class="font-mono text-white">$0.00</span></div>
                            <div class="flex justify-between text-slate-400"><span>Discount</span><input type="number" id="cart-discount" value="0" onchange="POSModule.updateTotals()" class="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-mono text-white text-xs"></div>
                            <div class="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800"><span>Total</span><span id="cart-final-total" class="font-mono text-cyan-400">$0.00</span></div>
                        </div>

                        <div>
                            <label class="block text-[11px] text-slate-400 mb-1">Payment Method</label>
                            <select id="payment-method" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500">
                                <option value="Cash">Cash</option>
                                <option value="KBZPay">KBZPay</option>
                                <option value="AYA Pay">AYA Pay</option>
                                <option value="Credit Card">Credit Card</option>
                            </select>
                        </div>

                        <button onclick="POSModule.checkout()" class="w-full py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition text-xs flex items-center justify-center gap-2">
                            <i class="fa-solid fa-cash-register"></i> Complete Checkout (1120)
                        </button>
                    </div>
                </div>
            </div>
        `;

        // await this.loadPOSData();
    },

    async loadPOSData() {
        const [prodRes, catRes] = await Promise.all([
            API.request('1110'),
            API.request('1105')
        ]);

        this.allProducts = prodRes.data || [];
        this.renderProducts(this.allProducts);

        if (catRes.data) {
            const catContainer = document.getElementById('pos-categories-filter');
            if (catContainer) {
                let html = `<button onclick="POSModule.filterCategory('all')" class="px-3 py-1.5 bg-cyan-600 text-white rounded-xl text-xs font-medium shrink-0">All</button>`;
                catRes.data.forEach(c => {
                    html += `<button onclick="POSModule.filterCategory('${c.id}')" class="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-medium shrink-0 border border-slate-800">${c.name}</button>`;
                });
                catContainer.innerHTML = html;
            }
        }
        this.renderCart();
    },

    renderProducts(products) {
        const grid = document.getElementById('pos-products-grid');
        if (!grid) return;
        if (products.length === 0) {
            grid.innerHTML = `<div class="col-span-full py-12 text-center text-slate-500 text-xs">No products available.</div>`;
            return;
        }

        grid.innerHTML = products.map(p => {
            const price = p.unit_price || p.sale_price || 0;
            const img = p.image ? `./${p.image}` : null;
            return `
                <div onclick='Store.addToCart(${JSON.stringify(p)}); POSModule.renderCart();' class="glass-card p-3 rounded-2xl flex flex-col justify-between cursor-pointer group">
                    <div>
                        <div class="w-full h-24 bg-slate-950 rounded-xl mb-2 flex items-center justify-center overflow-hidden border border-slate-800">
                            ${img ? `<img src="${img}" class="w-full h-full object-cover group-hover:scale-105 transition">` : `<i class="fa-solid fa-box text-slate-700 text-2xl"></i>`}
                        </div>
                        <h4 class="text-xs font-semibold text-white truncate">${p.product_name || p.name}</h4>
                        <p class="text-[10px] text-slate-400 font-mono">${p.barcode || 'N/A'}</p>
                    </div>
                    <div class="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/60">
                        <span class="text-xs font-bold font-mono text-cyan-400">$${parseFloat(price).toFixed(2)}</span>
                        <span class="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">Stock: ${p.stock_quantity ?? 0}</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    filterProducts(query) {
        const q = query.toLowerCase();
        const filtered = this.allProducts.filter(p => (p.product_name || p.name).toLowerCase().includes(q) || (p.barcode && p.barcode.toLowerCase().includes(q)));
        this.renderProducts(filtered);
    },

    filterCategory(catId) {
        if (catId === 'all') {
            this.renderProducts(this.allProducts);
        } else {
            const filtered = this.allProducts.filter(p => p.category_id === catId);
            this.renderProducts(filtered);
        }
    },

    renderCart() {
        const list = document.getElementById('cart-items-list');
        if (!list) return;

        if (Store.cart.length === 0) {
            list.innerHTML = `<div class="py-8 text-center text-slate-500 text-xs">Cart is empty</div>`;
            this.updateTotals();
            return;
        }

        list.innerHTML = Store.cart.map(item => {
            const price = parseFloat(item.unit_price || item.sale_price || 0);
            return `
                <div class="py-2.5 flex items-center justify-between text-xs">
                    <div class="overflow-hidden pr-2">
                        <p class="font-semibold text-white truncate">${item.product_name || item.name}</p>
                        <p class="text-[10px] text-slate-400 font-mono">$${price.toFixed(2)} x ${item.quantity}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <div class="flex items-center bg-slate-900 border border-slate-700 rounded-lg">
                            <button onclick="Store.updateCartQty('${item.id}', ${item.quantity - 1}); POSModule.renderCart();" class="px-2 py-1 text-slate-400 hover:text-white">-</button>
                            <span class="px-2 font-mono text-white text-xs">${item.quantity}</span>
                            <button onclick="Store.updateCartQty('${item.id}', ${item.quantity + 1}); POSModule.renderCart();" class="px-2 py-1 text-slate-400 hover:text-white">+</button>
                        </div>
                        <button onclick="Store.removeFromCart('${item.id}'); POSModule.renderCart();" class="text-slate-500 hover:text-red-400 p-1"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </div>
            `;
        }).join('');

        this.updateTotals();
    },

    updateTotals() {
        const subtotal = Store.getCartTotal();
        const discount = parseFloat(document.getElementById('cart-discount')?.value || 0);
        const final = Math.max(0, subtotal - discount);

        if (document.getElementById('cart-subtotal')) document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        if (document.getElementById('cart-final-total')) document.getElementById('cart-final-total').textContent = `$${final.toFixed(2)}`;
    },

    async checkout() {
        if (Store.cart.length === 0) {
            alert('Cart is empty!');
            return;
        }

        const subtotal = Store.getCartTotal();
        const discount = parseFloat(document.getElementById('cart-discount').value || 0);
        const finalAmount = Math.max(0, subtotal - discount);
        const paymentMethod = document.getElementById('payment-method').value;

        const items = Store.cart.map(i => ({
            product_id: i.id,
            quantity: i.quantity,
            unit_price: parseFloat(i.unit_price || i.sale_price || 0)
        }));

        const payload = {
            total_amount: subtotal,
            discount: discount,
            final_amount: finalAmount,
            payment_method: paymentMethod,
            items: items
        };

        const res = await API.request('1120', payload);
        if (res.status === 200) {
            alert('Checkout completed successfully!');
            Store.clearCart();
            this.render();
        } else {
            alert(res.message || 'Checkout failed!');
        }
    }
};