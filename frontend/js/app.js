// API Base URL
const API_URL = 'http://localhost:3000/api';

// Auth functions
const Auth = {
    getToken() {
        return localStorage.getItem('token');
    },

    setToken(token) {
        localStorage.setItem('token', token);
    },

    setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/index.html';
    },

    isAuthenticated() {
        return !!this.getToken();
    },

    checkAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/index.html';
            return false;
        }
        return true;
    }
};

// API helper
const api = {
    async request(endpoint, options = {}) {
        const token = Auth.getToken();
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            ...options
        };

        try {
            const response = await fetch(`${API_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    get(endpoint) {
        return this.request(endpoint);
    },

    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },

    delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }
};

// Utility functions
const Utils = {
    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    formatTime(timeString) {
        if (!timeString) return '-';
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    },

    getCurrentDate() {
        return new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    showMessage(elementId, message, type) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.className = `message ${type}`;
            setTimeout(() => {
                element.className = 'message';
            }, 5000);
        }
    },

    getPriorityClass(priority) {
        return `priority-${priority.toLowerCase()}`;
    },

    getStatusClass(status) {
        const statusMap = {
            'Pending': 'status-pending',
            'In Progress': 'status-progress',
            'Completed': 'status-completed',
            'Overdue': 'status-overdue'
        };
        return statusMap[status] || 'status-pending';
    },

    // Check if a task is overdue
    isOverdue(dueDate, dueTime, status) {
        if (!dueDate || status === 'Completed') return false;
        
        const now = new Date();
        const due = new Date(dueDate);
        
        // If time is provided, use it
        if (dueTime) {
            const [hours, minutes] = dueTime.split(':');
            due.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        } else {
            due.setHours(23, 59, 59, 999); // End of day
        }
        
        return now > due;
    },

    // Get the effective status (considering overdue)
    getEffectiveStatus(task) {
        if (task.status === 'Completed') return 'Completed';
        if (this.isOverdue(task.due_date, task.due_time, task.status)) return 'Overdue';
        return task.status;
    }
};

// Initialize common elements
document.addEventListener('DOMContentLoaded', () => {
    // Set user name if available
    const userNameElement = document.getElementById('userName');
    const user = Auth.getUser();
    if (userNameElement && user) {
        userNameElement.textContent = user.name;
    }

    // Set current date
    const currentDateElement = document.getElementById('currentDate');
    if (currentDateElement) {
        currentDateElement.textContent = Utils.getCurrentDate();
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', Auth.logout);
    }

    // Menu toggle for mobile
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
});
