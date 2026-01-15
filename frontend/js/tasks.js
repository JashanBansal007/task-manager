// Tasks page script
let deleteTaskId = null;

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!Auth.checkAuth()) return;

    // Load tasks
    loadTasks();
    loadCategories();

    // Add task button
    document.getElementById('addTaskBtn').addEventListener('click', () => {
        openModal();
    });

    // Modal handling
    const modal = document.getElementById('taskModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const taskForm = document.getElementById('taskForm');

    closeModal.addEventListener('click', () => modal.classList.remove('active'));
    cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    // Delete modal
    const deleteModal = document.getElementById('deleteModal');
    document.getElementById('closeDeleteModal').addEventListener('click', () => {
        deleteModal.classList.remove('active');
    });
    document.getElementById('cancelDelete').addEventListener('click', () => {
        deleteModal.classList.remove('active');
    });
    document.getElementById('confirmDelete').addEventListener('click', async () => {
        if (deleteTaskId) {
            await deleteTask(deleteTaskId);
            deleteModal.classList.remove('active');
        }
    });

    // Task form submission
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
            loadTasks();
            loadCategories();
        } catch (error) {
            alert(error.message);
        }
    });

    // Filters
    document.getElementById('searchInput').addEventListener('input', debounce(loadTasks, 300));
    document.getElementById('filterStatus').addEventListener('change', loadTasks);
    document.getElementById('filterPriority').addEventListener('change', loadTasks);
    document.getElementById('filterCategory').addEventListener('change', loadTasks);
    document.getElementById('clearFilters').addEventListener('click', clearFilters);
});

// Open modal for new task
function openModal(task = null) {
    const modal = document.getElementById('taskModal');
    
    if (task) {
        document.getElementById('modalTitle').textContent = 'Edit Task';
        document.getElementById('taskId').value = task.id;
        document.getElementById('title').value = task.title;
        document.getElementById('description').value = task.description || '';
        document.getElementById('category').value = task.category || '';
        document.getElementById('priority').value = task.priority;
        document.getElementById('status').value = task.status;
        document.getElementById('dueDate').value = task.due_date ? task.due_date.split('T')[0] : '';
        document.getElementById('dueTime').value = task.due_time || '';
    } else {
        document.getElementById('modalTitle').textContent = 'Add New Task';
        document.getElementById('taskForm').reset();
        document.getElementById('taskId').value = '';
    }
    
    modal.classList.add('active');
}

// Load tasks
async function loadTasks() {
    const tbody = document.getElementById('tasksTableBody');
    const noTasks = document.getElementById('noTasks');
    
    const search = document.getElementById('searchInput').value;
    const status = document.getElementById('filterStatus').value;
    const priority = document.getElementById('filterPriority').value;
    const category = document.getElementById('filterCategory').value;

    let url = '/tasks?';
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (status) url += `status=${encodeURIComponent(status)}&`;
    if (priority) url += `priority=${encodeURIComponent(priority)}&`;
    if (category) url += `category=${encodeURIComponent(category)}&`;

    try {
        const tasks = await api.get(url);
        
        if (tasks.length === 0) {
            tbody.innerHTML = '';
            noTasks.style.display = 'block';
            document.querySelector('.table-container').style.display = 'none';
            return;
        }

        noTasks.style.display = 'none';
        document.querySelector('.table-container').style.display = 'block';

        tbody.innerHTML = tasks.map(task => {
            const effectiveStatus = Utils.getEffectiveStatus(task);
            return `
            <tr>
                <td>
                    <strong>${task.title}</strong>
                    ${task.description ? `<br><small style="color: var(--text-secondary)">${task.description.substring(0, 50)}${task.description.length > 50 ? '...' : ''}</small>` : ''}
                </td>
                <td>${task.category || 'General'}</td>
                <td><span class="badge ${Utils.getPriorityClass(task.priority)}">${task.priority}</span></td>
                <td><span class="badge ${Utils.getStatusClass(effectiveStatus)}">${effectiveStatus}</span></td>
                <td>${Utils.formatDate(task.due_date)}</td>
                <td>${task.due_time ? Utils.formatTime(task.due_time) : '-'}</td>
                <td>
                    <div class="task-actions">
                        <button class="btn btn-icon btn-secondary" onclick="editTaskById(${task.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-icon btn-danger" onclick="confirmDelete(${task.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `}).join('');
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="7" class="error">Error loading tasks: ${error.message}</td></tr>`;
    }
}

// Load categories for filter
async function loadCategories() {
    try {
        const categories = await api.get('/categories');
        const select = document.getElementById('filterCategory');
        
        // Keep first option (All Categories)
        select.innerHTML = '<option value="">All Categories</option>';
        
        categories.forEach(cat => {
            select.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Edit task by ID
async function editTaskById(id) {
    try {
        const task = await api.get(`/tasks/${id}`);
        openModal(task);
    } catch (error) {
        alert(error.message);
    }
}

// Confirm delete
function confirmDelete(id) {
    deleteTaskId = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Delete task
async function deleteTask(id) {
    try {
        await api.delete(`/tasks/${id}`);
        loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

// Clear filters
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterPriority').value = '';
    document.getElementById('filterCategory').value = '';
    loadTasks();
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
