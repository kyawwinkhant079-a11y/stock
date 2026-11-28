const AuthModule = {
    init() {
        // POS ပင်မစာမျက်နှာ (index.html) သို့ ရောက်ရှိလာပြီဆိုပါက Token ဖြင့် 1103 (auth) ကို တိုက်ရိုက်စစ်ဆေးရန်
        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || document.getElementById('app-wrapper')) {
            this.verifyAndFetchAuth();
        }

        // Login Form Handler (Action 1102)
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('login-email').value.trim();
                const password = document.getElementById('login-password').value.trim();

                try {
                    const response = await fetch('../index.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            action: "1102",
                            email: email,
                            password: password
                        })
                    });

                    // Backend ၏ Response Header မှ X-TOKEN ကို ရယူခြင်း
                    const jwtHeader = response.headers.get('X-TOKEN') || response.headers.get('Authorization');
                    const res = await response.json();

                    if (res.status === 200) {
                        const token = jwtHeader || res.token || res.data?.token || 'mock-token';
                        const user = res.data || { email };
                        
                        // Store / LocalStorage ထဲသို့ Token နှင့် User Data များကို သိမ်းဆည်းခြင်း
                        Store.setUser(user, token);
                        
                        this.showAlert('Login Successful! Redirecting...', 'success');
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1000);
                    } else {
                        this.showAlert(res.message || 'Login failed!', 'error');
                    }
                } catch (err) {
                    this.showAlert('Connection error or invalid credentials.', 'error');
                }
            });
        }
    },

    // POS ထဲရောက်တာနဲ့ ဝင်လာတဲ့သူကို Token သုံးပြီး Action 1103 (auth) ဖြင့် စစ်ဆေးမည့် Function
    async verifyAndFetchAuth() {
        const token = Store.token || localStorage.getItem('nexus_token');

        // Token မရှိပါက Login မျက်နှာပြင်သို့ ပြန်လည် ပို့ဆောင်ပေးခြင်း
        if (!token) {
            this.redirectToLogin();
            return;
        }

        try {
            const response = await fetch('../index.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-TOKEN': token,           // Backend မျှော်လင့်ထားသော Header ဖြင့် Token ပို့ခြင်း
                    'Authorization': token      // Fallback အနေဖြင့်ပါ ထည့်သွင်းခြင်း
                },
                body: JSON.stringify({
                    action: "1103"
                })
            });

            const res = await response.json();
            
            if (res.status === 200 && res.data) {

                Store.setUser(res.data, token);
                console.log("Authentication verified successfully:", res.data);
                
                // UI ပေါ်တွင် User အချက်အလက်များ ထည့်သွင်းပြသလိုပါက ဤနေရာတွင် ဆက်လက်ရေးသားနိုင်ပါသည်
            } else {
                // Token သက်တမ်းကုန်သွားခြင်း သို့မဟုတ် မှန်ကန်မှုမရှိပါက ရှင်းလင်းပြီး Login သို့ ပို့မည်
                console.warn("Auth verification failed:", res.message);
                this.logout();
            }
        } catch (err) {
            console.error("Network or server error during auth verification:", err);
        }
    },

    showAlert(message, type) {
        const alertBox = document.getElementById('auth-alert');
        if (!alertBox) return;
        alertBox.textContent = message;
        alertBox.classList.remove('hidden');
        if (type === 'error') {
            alertBox.className = "mb-4 p-3 rounded-xl text-xs font-medium text-center bg-red-500/20 text-red-400 border border-red-500/30";
        } else {
            alertBox.className = "mb-4 p-3 rounded-xl text-xs font-medium text-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
        }
    },

    redirectToLogin() {
        // Login Page သို့မဟုတ် Auth View သို့ ပြန်ပို့ရန် (သင့် project ၏ structure အတိုင်း ချိန်ညှိနိုင်ပါသည်)
        if (!window.location.pathname.includes('auth.html') && !window.location.pathname.includes('login.html')) {
            // Modal သို့မဟုတ် Redirect လုပ်ဆောင်ရန်
            const authView = document.getElementById('auth-view');
            if (authView) {
                authView.classList.remove('hidden'); // Modal ပုံစံဆိုလျှင် ပြန်ဖော်မည်
            } else {
                window.location.href = 'auth.html'; 
            }
        }
    },

    logout() {
        Store.clearUser();
        window.location.href = 'index.html'; 
    }
};

// Auto initialize on load
document.addEventListener('DOMContentLoaded', () => {
    AuthModule.init();
});