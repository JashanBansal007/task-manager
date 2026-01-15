// Dashboard page script
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!Auth.checkAuth()) return;

    // Load dashboard data
    loadStats();
    loadRecentTasks();

    // Quick add form
    const quickAddForm = document.getElementById('quickAddForm');
    quickAddForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('quickTitle').value;
        const priority = document.getElementById('quickPriority').value;
        const dueDate = document.getElementById('quickDueDate').value;
        const dueTime = document.getElementById('quickDueTime').value;

        try {
            await api.post('/tasks', { title, priority, dueDate, dueTime });
            quickAddForm.reset();
            loadStats();
            loadRecentTasks();
        } catch (error) {
            alert(error.message);
        }
    });

    // Modal handling
    const modal = document.getElementById('taskModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const taskForm = document.getElementById('taskForm');

    closeModal.addEventListener('click', () => modal.classList.remove('active'));
    cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const taskId = document.getElementById('taskId').value;
        const taskData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            category: document.getElementById('category').value,
            priority: document.getElementById('priority').value,
            status: document.getElementById('status').value,
            dueDate: document.getElementById('dueDate').value || null,
            dueTime: document.getElementById('dueTime').value || null
        };

        try {
            if (taskId) {
                await api.put(`/tasks/${taskId}`, taskData);
            } else {
                await api.post('/tasks', taskData);
            }
            modal.classList.remove('active');
            loadStats();
            loadRecentTasks();
        } catch (error) {
            alert(error.message);
        }
    });
});

// Load statistics
async function loadStats() {
    try {
        const stats = await api.get('/tasks/stats');
        document.getElementById('totalTasks').textContent = stats.total || 0;
        document.getElementById('pendingTasks').textContent = stats.pending || 0;
        document.getElementById('inProgressTasks').textContent = stats.inProgress || 0;
        document.getElementById('completedTasks').textContent = stats.completed || 0;
        document.getElementById('highPriorityTasks').textContent = stats.highPriority || 0;
        document.getElementById('overdueTasks').textContent = stats.overdue || 0;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load recent tasks
async function loadRecentTasks() {
    const tasksList = document.getElementById('recentTasksList');
    
    try {
        const tasks = await api.get('/tasks');
        const recentTasks = tasks.slice(0, 5);

        if (recentTasks.length === 0) {
            tasksList.innerHTML = `
                <div class="no-tasks">
                    <i class="fas fa-inbox"></i>
                    <p>No tasks yet. Create your first task!</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = recentTasks.map(task => {
            const effectiveStatus = Utils.getEffectiveStatus(task);
            return `
            <div class="task-item">
                <div class="task-info">
                    <div>
                        <h4>${task.title}</h4>
                        <p>${task.category || 'General'} • ${Utils.formatDate(task.due_date)}</p>
                    </div>
                </div>
                <div class="task-meta">
                    <span class="badge ${Utils.getPriorityClass(task.priority)}">${task.priority}</span>
                    <span class="badge ${Utils.getStatusClass(effectiveStatus)}">${effectiveStatus}</span>
                    <div class="task-actions">
                        <button class="btn btn-icon btn-secondary" onclick="editTask(${task.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
            </div>
        `}).join('');
    } catch (error) {
        tasksList.innerHTML = `<p class="error">Error loading tasks</p>`;
    }
}

// Edit task
async function editTask(id) {
    try {
        const task = await api.get(`/tasks/${id}`);
        
        document.getElementById('modalTitle').textContent = 'Edit Task';
        document.getElementById('taskId').value = task.id;
        document.getElementById('title').value = task.title;
        document.getElementById('description').value = task.description || '';
        document.getElementById('category').value = task.category || '';
        document.getElementById('priority').value = task.priority;
        document.getElementById('status').value = task.status;
        document.getElementById('dueDate').value = task.due_date ? task.due_date.split('T')[0] : '';
        document.getElementById('dueTime').value = task.due_time || '';
        
        document.getElementById('taskModal').classList.add('active');
    } catch (error) {
        alert(error.message);
    }
}
