const AuthModule = {
    init() {
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('login-email').value.trim();
                const password = document.getElementById('login-password').value.trim();

                const res = await API.request('1102', { email, password });
                if (res.status === 200) {
                    const token = res.token || res.data?.token || localStorage.getItem('nexus_token') || 'mock-token';
                    const user = res.user || res.data?.user || { name: 'Admin User', role: 'Super Admin', email };
                    Store.setUser(user, token);
                    window.location.reload();
                } else {
                    alert(res.message || 'Login failed!');
                }
            });
        }
    },

    logout() {
        Store.clearUser();
        window.location.reload();
    }
};