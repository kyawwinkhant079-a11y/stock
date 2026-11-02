class ApiService {
    constructor() {
        this.endpoint = '../index.php';
    }

    async request(action, payload = {}) {
        const token = localStorage.getItem('nexus_token') || '';
        const branchId = localStorage.getItem('nexus_branch_id') || '';

        const body = {
            action: String(action),
            token: token,
            branch_id: branchId,
            ...payload
        };

        try {
            const response = await fetch(this.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-TOKEN': token
                },
                body: JSON.stringify(body)
            });

            const result = await response.json();
            
            // Check if token expired or unauthorized
            if (result.status === 401 || result.status === 403) {
                localStorage.removeItem('nexus_token');
                localStorage.removeItem('nexus_user');
                window.location.reload();
            }

            return result;
        } catch (error) {
            console.error('API Request Error:', error);
            return {
                status: 500,
                message: 'Network error or server unreachable: ' + error.message
            };
        }
    }
}

const API = new ApiService();