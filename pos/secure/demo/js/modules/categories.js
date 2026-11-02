const CategoriesModule = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass-panel p-5 rounded-2xl">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-tags text-cyan-400"></i> Category Management</h3>
                        <p class="text-xs text-slate-400 mt-0.5">Organize your product categories</p>
                    </div>
                    <button onclick="CategoriesModule.openModal()" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20">
                        <i class="fa-solid fa-plus"></i> Add Category (1104)
                    </button>
                </div>

                <div class="glass-panel rounded-2xl overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                    <th class="py-3.5 px-4">Image</th>
                                    <th class="py-3.5 px-4">Category Name</th>
                                    <th class="py-3.5 px-4">Branch ID</th>
                                    <th class="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="categories-table-body" class="divide-y divide-slate-800/60 text-xs">
                                <tr><td colspan="4" class="py-8 text-center text-slate-500">Loading categories...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        await this.loadCategories();
    },

    async loadCategories() {
        const res = await API.request('1105');
        const tbody = document.getElementById('categories-table-body');
        if (!tbody) return;

        if (res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-slate-500">No categories found.</td></tr>`;
                return;
            }

            tbody.innerHTML = res.data.map(c => {
                const img = c.image ? `./${c.image}` : null;
                return `
                    <tr class="hover:bg-slate-900/40 transition">
                        <td class="py-3 px-4">
                            <div class="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden">
                                ${img ? `<img src="${img}" class="w-full h-full object-cover">` : `<i class="fa-solid fa-tag text-slate-700"></i>`}
                            </div>
                        </td>
                        <td class="py-3 px-4 font-medium text-white">${c.name}</td>
                        <td class="py-3 px-4 font-mono text-slate-400 text-[11px]">${c.branch_id || 'Global'}</td>
                        <td class="py-3 px-4 text-right space-x-1">
                            <button onclick="CategoriesModule.openModal('${c.id}', '${c.name.replace(/'/g, "\\'")}')" class="p-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition" title="Edit"><i class="fa-solid fa-pen"></i></button>
                            <button onclick="CategoriesModule.deleteCategory('${c.id}')" class="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition" title="Delete"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    </tr>
                `;
            }).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-red-400">${res.message || 'Failed to load'}</td></tr>`;
        }
    },

    openModal(id = '', name = '') {
        const modal = document.getElementById('modal-container');
        modal.classList.remove('hidden');
        modal.innerHTML = `
            <div class="glass-panel w-full max-w-md p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <h3 class="font-bold text-sm text-white flex items-center gap-2">
                        <i class="fa-solid ${id ? 'fa-pen-to-square text-indigo-400' : 'fa-plus-circle text-cyan-400'}"></i>
                        ${id ? 'Edit Category (1106)' : 'Add Category (1104)'}
                    </h3>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                </div>

                <form id="category-form" class="space-y-4 text-xs">
                    <input type="hidden" id="form-cat-id" value="${id}">
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Category Name *</label>
                        <input type="text" id="form-cat-name" required value="${name}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Category Image</label>
                        <input type="file" id="form-cat-image" accept="image/*" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-300 text-xs">
                    </div>
                    <div class="flex gap-2 pt-2">
                        <button type="submit" class="flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition">Save Category</button>
                        <button type="button" onclick="document.getElementById('modal-container').classList.add('hidden')" class="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('category-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const catId = document.getElementById('form-cat-id').value;
            const catName = document.getElementById('form-cat-name').value;
            const fileInput = document.getElementById('form-cat-image');

            let image_base64 = null;
            if (fileInput.files && fileInput.files[0]) {
                image_base64 = await ProductsModule.toBase64(fileInput.files[0]);
            }

            const payload = { name: catName, image_base64 };
            if (!catId) {
                const res = await API.request('1104', payload);
                if (res.status === 200) {
                    document.getElementById('modal-container').classList.add('hidden');
                    this.loadCategories();
                } else {
                    alert(res.message || 'Failed to add category');
                }
            } else {
                payload.id = catId;
                payload.uuid = catId;
                const res = await API.request('1106', payload);
                if (res.status === 200) {
                    document.getElementById('modal-container').classList.add('hidden');
                    this.loadCategories();
                } else {
                    alert(res.message || 'Failed to update category');
                }
            }
        });
    },

    async deleteCategory(id) {
        if (!confirm('Are you sure you want to delete this category?')) return;
        const res = await API.request('1117', { id, uuid: id });
        if (res.status === 200) {
            this.loadCategories();
        } else {
            alert(res.message || 'Failed to delete category');
        }
    }
};