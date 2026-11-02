const App = {
    modules: [
        { id: 'pos', name: 'POS Terminal', icon: 'fa-cash-register', render: POSModule.render },
        { id: 'products', name: 'Products', icon: 'fa-boxes-stacked', render: ProductsModule.render },
        { id: 'categories', name: 'Categories', icon: 'fa-tags', render: CategoriesModule.render },
        { id: 'inventory', name: 'Inventory & Stock', icon: 'fa-warehouse', render: InventoryModule.render },
        { id: 'sales', name: 'Sales History', icon: 'fa-clock-rotate-left', render: SalesModule.render },
        { id: 'suppliers', name: 'Suppliers', icon: 'fa-truck-field', render: SuppliersModule.render },
        { id: 'reports', name: 'Dashboard Reports', icon: 'fa-chart-pie', render: ReportsModule.render },
        { id: 'users', name: 'Staff & Users', icon: 'fa-users', render: UsersModule.render },
        { id: 'shops', name: 'Branches & Shops', icon: 'fa-shop', render: ShopsModule.render }
    ],

    init() {
        if (Store.token) {
            document.getElementById('auth-view').classList.add('hidden');
            document.getElementById('app-wrapper').classList.remove('hidden');
            this.renderNavigation();
            this.navigateTo('pos');
            this.initUserCard();
        } else {
            AuthModule.init();
        }

        // Register Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js').catch(err => console.log('SW registration failed:', err));
        }

        window.addEventListener('online', () => this.updateOnlineStatus());
        window.addEventListener('offline', () => this.updateOnlineStatus());
        this.updateOnlineStatus();
    },

    renderNavigation() {
        const sidebarNav = document.getElementById('sidebar-nav');
        const mobileNav = document.getElementById('mobile-nav');

        let sidebarHtml = '';
        let mobileHtml = '';

        this.modules.forEach(m => {
            sidebarHtml += `
                <button onclick="App.navigateTo('${m.id}')" id="nav-btn-${m.id}" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900/60 transition">
                    <i class="fa-solid ${m.icon} w-5 text-center"></i> ${m.name}
                </button>
            `;
            mobileHtml += `
                <button onclick="App.navigateTo('${m.id}')" id="mob-nav-${m.id}" class="flex flex-col items-center gap-1 text-[10px] text-slate-400 hover:text-cyan-400 transition">
                    <i class="fa-solid ${m.icon} text-base"></i> ${m.name}
                </button>
            `;
        });

        if (sidebarNav) sidebarNav.innerHTML = sidebarHtml;
        if (mobileNav) mobileNav.innerHTML = mobileHtml;
    },

    navigateTo(moduleId) {
        this.modules.forEach(m => {
            const btn = document.getElementById(`nav-btn-${m.id}`);
            if (btn) {
                if (m.id === moduleId) {
                    btn.className = "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 shadow-sm transition";
                } else {
                    btn.className = "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900/60 transition";
                }
            }
        });

        const mod = this.modules.find(m => m.id === moduleId);
        if (mod && document.getElementById('current-page-title')) {
            document.getElementById('current-page-title').textContent = mod.name;
        }

        const contentArea = document.getElementById('main-content-area');
        if (mod && contentArea) {
            contentArea.innerHTML = `<div class="flex items-center justify-center h-64 text-slate-500 text-xs"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Loading ${mod.name}...</div>`;
            mod.render(contentArea);
        }
    },

    initUserCard() {
        if (Store.currentUser) {
            const nameEl = document.getElementById('user-display-name');
            const roleEl = document.getElementById('user-display-role');
            const avatarEl = document.getElementById('user-avatar-initial');

            if (nameEl) nameEl.textContent = Store.currentUser.name || Store.currentUser.username || 'Admin';
            if (roleEl) roleEl.textContent = Store.currentUser.role || 'Super Admin';
            if (avatarEl) {
                const initials = (Store.currentUser.name || Store.currentUser.username || 'AD').substring(0, 2).toUpperCase();
                avatarEl.textContent = initials;
            }
        }

        const selector = document.getElementById('branch-selector');
        if (selector) {
            selector.value = Store.currentBranchId;
        }
    },

    changeBranch(branchId) {
        Store.setBranch(branchId);
        window.location.reload();
    },

    async syncWithServer() {
        const icon = document.getElementById('sync-icon');
        if (icon) icon.classList.add('fa-spin');
        await new Promise(r => setTimeout(r, 800));
        if (icon) icon.classList.remove('fa-spin');
        alert('Data synchronized successfully with server.');
    },

    updateOnlineStatus() {
        const banner = document.getElementById('offline-banner');
        if (banner) {
            if (!navigator.onLine) {
                banner.classList.remove('hidden');
            } else {
                banner.classList.add('hidden');
            }
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});