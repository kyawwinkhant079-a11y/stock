const UsersModule = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-6">
                <div class="glass-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2"><i class="fa-solid fa-users text-cyan-400"></i> User & Staff Management (1124)</h3>
                        <p class="text-xs text-slate-400 mt-0.5">Manage system operators and role permissions</p>
                    </div>
                    <button onclick="UsersModule.openRegisterModal()" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20">
                        <i class="fa-solid fa-user-plus"></i> Register User (1101)
                    </button>
                </div>

                <div class="glass-panel rounded-2xl overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
                                    <th class="py-3.5 px-4">Name / Username</th>
                                    <th class="py-3.5 px-4">Email</th>
                                    <th class="py-3.5 px-4">Phone</th>
                                    <th class="py-3.5 px-4">Role</th>
                                    <th class="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="users-table-body" class="divide-y divide-slate-800/60 text-xs">
                                <tr><td colspan="5" class="py-8 text-center text-slate-500">Loading users...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        await this.loadUsers();
    },

    async loadUsers() {
        const res = await API.request('1124');
        const tbody = document.getElementById('users-table-body');
        if (!tbody) return;

        if (res.status === 200 && res.data) {
            if (res.data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-500">No users found.</td></tr>`;
                return;
            }

            tbody.innerHTML = res.data.map(u => `
                <tr class="hover:bg-slate-900/40 transition">
                    <td class="py-3 px-4 font-medium text-white">${u.name || u.username}</td>
                    <td class="py-3 px-4 text-slate-300">${u.email}</td>
                    <td class="py-3 px-4 text-slate-400 font-mono text-[11px]">${u.phone || '-'}</td>
                    <td class="py-3 px-4"><span class="px-2 py-0.5 bg-slate-800 text-cyan-400 rounded text-[10px] uppercase font-semibold">${u.role || 'Staff'}</span></td>
                    <td class="py-3 px-4 text-right space-x-1">
                        <button onclick="UsersModule.deleteUser('${u.id}')" class="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition" title="Delete"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-red-400">${res.message || 'Failed to load users'}</td></tr>`;
        }
    },

    openRegisterModal() {
        const modal = document.getElementById('modal-container');
        modal.classList.remove('hidden');
        modal.innerHTML = `
            <div class="glass-panel w-full max-w-md p-6 rounded-3xl border border-slate-800 shadow-2xl animate-fade-in">
                <div class="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                    <h3 class="font-bold text-sm text-white flex items-center gap-2"><i class="fa-solid fa-user-plus text-cyan-400"></i> Register New User (1101)</h3>
                    <button onclick="document.getElementById('modal-container').classList.add('hidden')" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <form id="register-user-form" class="space-y-4 text-xs">
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Name / Username *</label>
                        <input type="text" id="reg-name" required class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div>
                        <label class="block text-slate-300 mb-1 font-medium">Email Address *</label>
                        <input type="email" id="reg-email" required class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Phone *</label>
                            <input type="text" id="reg-phone" required class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                        <div>
                            <label class="block text-slate-300 mb-1 font-medium">Password *</label>
                            <input type="password" id="reg-pass" required class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500">
                        </div>
                    </div>
                    <button type="submit" class="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition">Register User</button>
                </form>
            </div>
        `;

        document.getElementById('register-user-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const phone = document.getElementById('reg-phone').value;
            const password = document.getElementById('reg-pass').value;

            const res = await API.request('1101', { username: name, name, email, phone, password });
            if (res.status === 200) {
                document.getElementById('modal-container').classList.add('hidden');
                this.loadUsers();
            } else {
                alert(res.message || 'Registration failed');
            }
        });
    },

    async deleteUser(id) {
        if (!confirm('Are you sure you want to delete this user?')) return;
        const res = await API.request('1126', { id, uuid: id });
        if (res.status === 200) {
            this.loadUsers();
        } else {
            alert(res.message || 'Failed to delete user');
        }
    }
};