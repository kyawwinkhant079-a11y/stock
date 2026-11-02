class StoreManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('nexus_user') || 'null');
        this.token = localStorage.getItem('nexus_token') || null;
        this.currentBranchId = localStorage.getItem('nexus_branch_id') || 'b1';
        this.cart = [];
    }

    setUser(user, token) {
        this.currentUser = user;
        this.token = token;
        localStorage.setItem('nexus_user', JSON.stringify(user));
        localStorage.setItem('nexus_token', token);
    }

    clearUser() {
        this.currentUser = null;
        this.token = null;
        localStorage.removeItem('nexus_user');
        localStorage.removeItem('nexus_token');
    }

    setBranch(branchId) {
        this.currentBranchId = branchId;
        localStorage.setItem('nexus_branch_id', branchId);
    }

    addToCart(product) {
        const existing = this.cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            this.cart.push({ ...product, quantity: 1 });
        }
    }

    updateCartQty(productId, qty) {
        const item = this.cart.find(i => i.id === productId);
        if (item) {
            item.quantity = parseInt(qty) || 0;
            if (item.quantity <= 0) {
                this.cart = this.cart.filter(i => i.id !== productId);
            }
        }
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(i => i.id !== productId);
    }

    clearCart() {
        this.cart = [];
    }

    getCartTotal() {
        return this.cart.reduce((sum, item) => sum + (parseFloat(item.unit_price || item.sale_price || 0) * item.quantity), 0);
    }
}

const Store = new StoreManager();