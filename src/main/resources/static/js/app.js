// IT Support - Task Management System Core App JS

// Application State
const state = {
    currentTab: 'dashboard',
    users: [],
    tasks: [],
    logs: [],
    usersPage: {
        number: 0,
        size: 6,
        totalElements: 0,
        totalPages: 0
    },
    filters: {
        taskSearch: '',
        taskStatus: 'ALL',
        taskPriority: 'ALL',
        userSearch: '',
        userRole: 'ALL',
        logSearch: '',
        logOldStatus: 'ALL'
    }
};

// API Endpoints
const API = {
    users: '/api/users',
    usersPage: (page, size) => `/api/users/page/${page}/${size}`,
    tasks: '/api/tasks',
    taskStatus: (id, status) => `/api/tasks/${id}/status?status=${status}`,
    logs: '/api/status-logs',
    logsByTask: (taskId) => `/api/status-logs/task/${taskId}`
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initDateTime();
    initEventListeners();
    
    // Load initial data and seed if empty
    loadAllData();
});

// Sidebar Navigation Control
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('current-page-title');
    const pageSubtitle = document.getElementById('current-page-subtitle');
    
    const subtitleMap = {
        dashboard: 'Welcome to your IT support command center.',
        tasks: 'Manage, organize, and track support tickets.',
        users: 'Manage user profiles and support staff permissions.',
        timeline: 'Audit log of status updates and support activities.'
    };

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = item.getAttribute('data-tab');
            
            // Update sidebar state
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Switch tabs
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
            
            // Update page titles
            state.currentTab = tabId;
            pageTitle.textContent = item.querySelector('span').textContent;
            pageSubtitle.textContent = subtitleMap[tabId] || '';
            
            // Reload tab specific data
            refreshCurrentTab();
        });
    });
}

// Live Clock Setup
function initDateTime() {
    const dateDisplay = document.getElementById('date-display');
    const updateTime = () => {
        const now = new Date();
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        dateDisplay.textContent = now.toLocaleDateString('en-US', options);
    };
    updateTime();
    setInterval(updateTime, 60000);
}

// Event Listeners for Filters, Modals and Forms
function initEventListeners() {
    // Modals visibility toggles
    // Tasks Modal
    document.getElementById('btn-create-task').addEventListener('click', () => openTaskModal());
    document.getElementById('btn-close-task-modal').addEventListener('click', () => closeTaskModal());
    document.getElementById('btn-cancel-task').addEventListener('click', () => closeTaskModal());
    document.getElementById('form-task').addEventListener('submit', handleTaskSubmit);

    // Users Modal
    document.getElementById('btn-create-user').addEventListener('click', () => openUserModal());
    document.getElementById('btn-close-user-modal').addEventListener('click', () => closeUserModal());
    document.getElementById('btn-cancel-user').addEventListener('click', () => closeUserModal());
    document.getElementById('form-user').addEventListener('submit', handleUserSubmit);

    // Pagination Click Listeners
    document.getElementById('pagination-prev-btn').addEventListener('click', () => handleUsersPageChange(-1));
    document.getElementById('pagination-next-btn').addEventListener('click', () => handleUsersPageChange(1));

    // Dashboard Quick Redirects
    document.getElementById('dash-view-all-tasks').addEventListener('click', () => triggerTabChange('tasks'));
    document.getElementById('dash-view-all-logs').addEventListener('click', () => triggerTabChange('timeline'));

    // Search and Filter Listeners (Debounced / Instant)
    document.getElementById('task-search-input').addEventListener('input', (e) => {
        state.filters.taskSearch = e.target.value.toLowerCase();
        renderTasksTab();
    });
    
    document.getElementById('task-filter-status').addEventListener('change', (e) => {
        state.filters.taskStatus = e.target.value;
        renderTasksTab();
    });

    document.getElementById('task-filter-priority').addEventListener('change', (e) => {
        state.filters.taskPriority = e.target.value;
        renderTasksTab();
    });

    document.getElementById('user-search-input').addEventListener('input', (e) => {
        state.filters.userSearch = e.target.value.toLowerCase();
        renderUsersTab();
    });

    document.getElementById('user-filter-role').addEventListener('change', (e) => {
        state.filters.userRole = e.target.value;
        renderUsersTab();
    });

    document.getElementById('logs-search-input').addEventListener('input', (e) => {
        state.filters.logSearch = e.target.value.trim();
        renderTimelineTab();
    });

    document.getElementById('log-filter-old-status').addEventListener('change', (e) => {
        state.filters.logOldStatus = e.target.value;
        renderTimelineTab();
    });
}

// Redirect tab visually
function triggerTabChange(tabName) {
    const navItem = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (navItem) navItem.click();
}

// Refreshes the currently active tab view
function refreshCurrentTab() {
    switch (state.currentTab) {
        case 'dashboard':
            loadStatsAndDashboard();
            break;
        case 'tasks':
            loadTasks();
            break;
        case 'users':
            loadUsersPage();
            break;
        case 'timeline':
            loadLogs();
            break;
    }
}

// Global data pre-loader and sample seeder
async function loadAllData() {
    try {
        // First get users list
        const resUsers = await fetch(API.users);
        if (resUsers.status === 200) {
            state.users = await resUsers.json();
        } else {
            state.users = [];
        }

        // Second get tasks list
        const resTasks = await fetch(API.tasks);
        if (resTasks.status === 200) {
            state.tasks = await resTasks.json();
        } else {
            state.tasks = [];
        }

        // If no users, let's create default sample users and tasks to populate the UI beautifully!
        if (state.users.length === 0) {
            showToast('Initializing sample system data...', 'info');
            await seedSampleData();
        } else {
            // Already populated, load logs
            loadLogs();
        }
        
        // Refresh current view
        refreshCurrentTab();
    } catch (err) {
        console.error('Error pre-loading data:', err);
        showToast('Network error loading dashboard data.', 'error');
    }
}

// Seeding standard data for perfect visual state
async function seedSampleData() {
    const sampleUsers = [
        { name: 'Kajen Dev', email: 'kajen.dev@support.com', role: 'ADMIN' },
        { name: 'Sarah Connor', email: 'sarah.c@support.com', role: 'SUPPORT' },
        { name: 'John Smith', email: 'john.smith@example.com', role: 'USER' }
    ];

    const seededUsers = [];
    
    // Create Users
    for (const u of sampleUsers) {
        try {
            const res = await fetch(API.users, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(u)
            });
            if (res.ok) {
                const saved = await res.json();
                seededUsers.push(saved);
            }
        } catch (e) {
            console.error('Error seeding user:', e);
        }
    }
    
    state.users = seededUsers;

    // Create Tasks
    if (seededUsers.length > 0) {
        const creator = seededUsers[seededUsers.length - 1]; // John Smith (USER)
        const agent = seededUsers[0]; // Kajen Dev (ADMIN)
        
        const sampleTasks = [
            {
                title: 'Database connection timeout in production server',
                description: 'The main cluster is reporting high latency and connection pool starvation during peak periods. Needs query indexing audit.',
                priority: 'HIGH',
                status: 'OPEN',
                dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
                createdBy: creator
            },
            {
                title: 'Corporate laptop provisioning for support department',
                description: 'Deploy Standard OS image, configured VPN, and enroll inside Active Directory for incoming Support Agent.',
                priority: 'MEDIUM',
                status: 'IN_PROGRESS',
                dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], // 5 days from now
                createdBy: agent
            },
            {
                title: 'Printers offline on the 3rd floor office zone',
                description: 'Restart network print spooler daemon and clear paper jams reported on Tray 2.',
                priority: 'LOW',
                status: 'COMPLETED',
                dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // 1 day ago
                createdBy: creator
            }
        ];

        const seededTasks = [];
        for (const t of sampleTasks) {
            try {
                const res = await fetch(API.tasks, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(t)
                });
                if (res.ok) {
                    const saved = await res.json();
                    seededTasks.push(saved);
                    
                    // Let's create an initial log for this task too
                    await fetch(API.logs, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            oldStatus: 'NONE',
                            newStatus: saved.status,
                            task: { id: saved.id },
                            changedByUser: saved.createdBy || agent
                        })
                    });
                }
            } catch (e) {
                console.error('Error seeding task:', e);
            }
        }
        state.tasks = seededTasks;
    }
    
    showToast('Demo environment initialized successfully!', 'success');
}

// ----------------------------------------------------
// DASHBOARD ACTIONS & RENDERING
// ----------------------------------------------------
async function loadStatsAndDashboard() {
    try {
        // Fetch fresh lists
        const resUsers = await fetch(API.users);
        if (resUsers.ok) state.users = await resUsers.json();
        
        const resTasks = await fetch(API.tasks);
        if (resTasks.ok) state.tasks = await resTasks.json();

        // Load logs
        await loadLogs();

        // Calculate and render stats counters
        const total = state.tasks.length;
        const open = state.tasks.filter(t => t.status === 'OPEN').length;
        const progress = state.tasks.filter(t => t.status === 'IN_PROGRESS').length;
        const completed = state.tasks.filter(t => t.status === 'COMPLETED').length;
        
        document.getElementById('stat-total-tasks').textContent = total;
        document.getElementById('stat-open-tasks').textContent = open;
        document.getElementById('stat-progress-tasks').textContent = progress;
        document.getElementById('stat-completed-tasks').textContent = completed;
        
        // Render Dashboard Lists
        renderDashboardLists();
    } catch (err) {
        console.error('Error loading dashboard stats:', err);
    }
}

function renderDashboardLists() {
    // 1. High Priority Tasks
    const highTasksContainer = document.getElementById('dash-high-priority-tasks');
    const highTasks = state.tasks.filter(t => t.priority === 'HIGH' && t.status !== 'COMPLETED');
    
    if (highTasks.length === 0) {
        highTasksContainer.innerHTML = `
            <div class="empty-state">
                <p>No active high priority tasks found.</p>
            </div>
        `;
    } else {
        highTasksContainer.innerHTML = highTasks.slice(0, 5).map(t => `
            <div class="dash-task-item" onclick="triggerTabChange('tasks')">
                <div class="dash-task-details">
                    <h4>${escapeHTML(t.title)}</h4>
                    <span>Due: ${t.dueDate || 'No Due Date'} • Created by: ${escapeHTML(t.createdBy?.name || 'Unknown')}</span>
                </div>
                <span class="task-priority-badge priority-${t.priority}">${t.priority}</span>
            </div>
        `).join('');
    }

    // 2. Recent Status Logs Timeline (Dashboard side panel)
    const logsContainer = document.getElementById('dash-recent-logs');
    if (state.logs.length === 0) {
        logsContainer.innerHTML = `
            <div class="empty-state">
                <p>No recent transition logs.</p>
            </div>
        `;
    } else {
        logsContainer.innerHTML = state.logs.slice(0, 5).map(log => `
            <div class="activity-item">
                <span class="user">${escapeHTML(log.changedByUser?.name || 'Agent')}</span> updated 
                <strong>Task #${log.task?.id || '?'}</strong> from 
                <span class="status-lbl text-secondary">${log.oldStatus || 'NONE'}</span> to 
                <span class="status-lbl text-primary">${log.newStatus || 'OPEN'}</span>
                <span class="time">Log ID: #${log.id}</span>
            </div>
        `).join('');
    }
}

// ----------------------------------------------------
// TASKS BOARD ACTIONS & RENDERING
// ----------------------------------------------------
async function loadTasks() {
    try {
        const res = await fetch(API.tasks);
        if (res.status === 200) {
            state.tasks = await res.json();
        } else if (res.status === 204) {
            state.tasks = [];
        }
        renderTasksTab();
    } catch (err) {
        showToast('Error loading support tasks.', 'error');
    }
}

function renderTasksTab() {
    const colOpen = document.getElementById('list-col-open');
    const colProgress = document.getElementById('list-col-progress');
    const colCompleted = document.getElementById('list-col-completed');
    
    // Clear lists
    colOpen.innerHTML = '';
    colProgress.innerHTML = '';
    colCompleted.innerHTML = '';

    // Filter Tasks
    const filteredTasks = state.tasks.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(state.filters.taskSearch) || 
                             (t.description && t.description.toLowerCase().includes(state.filters.taskSearch));
        const matchesStatus = state.filters.taskStatus === 'ALL' || t.status === state.filters.taskStatus;
        const matchesPriority = state.filters.taskPriority === 'ALL' || t.priority === state.filters.taskPriority;
        
        return matchesSearch && matchesStatus && matchesPriority;
    });

    // Populate counts
    let countOpen = 0, countProgress = 0, countCompleted = 0;

    filteredTasks.forEach(task => {
        const cardHtml = createTaskCardHTML(task);
        
        if (task.status === 'OPEN') {
            colOpen.insertAdjacentHTML('beforeend', cardHtml);
            countOpen++;
        } else if (task.status === 'IN_PROGRESS') {
            colProgress.insertAdjacentHTML('beforeend', cardHtml);
            countProgress++;
        } else if (task.status === 'COMPLETED') {
            colCompleted.insertAdjacentHTML('beforeend', cardHtml);
            countCompleted++;
        }
    });

    document.getElementById('count-col-open').textContent = countOpen;
    document.getElementById('count-col-progress').textContent = countProgress;
    document.getElementById('count-col-completed').textContent = countCompleted;

    // Check empty states inside columns
    checkColumnEmpty(colOpen, 'No open tasks');
    checkColumnEmpty(colProgress, 'No active tasks');
    checkColumnEmpty(colCompleted, 'No completed tasks');
}

function checkColumnEmpty(element, message) {
    if (element.children.length === 0) {
        element.innerHTML = `<div class="empty-state"><p>${message}</p></div>`;
    }
}

function createTaskCardHTML(task) {
    const initials = getInitials(task.createdBy?.name || 'Agent');
    const dueDateStr = task.dueDate || 'No Due Date';
    const isOverdue = task.status !== 'COMPLETED' && task.dueDate && new Date(task.dueDate) < new Date().setHours(0,0,0,0);
    
    return `
        <div class="task-card" data-id="${task.id}">
            <div class="task-card-header">
                <h4>${escapeHTML(task.title)}</h4>
                <span class="task-priority-badge priority-${task.priority}">${task.priority}</span>
            </div>
            
            <p class="task-card-body">${escapeHTML(task.description || 'No additional details provided.')}</p>
            
            <div class="task-card-footer">
                <div class="task-due ${isOverdue ? 'overdue' : ''}">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span>${dueDateStr}</span>
                </div>
                <div class="task-creator-avatar" title="Created by: ${escapeHTML(task.createdBy?.name || 'System')}">
                    ${initials}
                </div>
            </div>

            <!-- Card Actions -->
            <div class="task-actions">
                <select class="task-action-btn select-quick-status" title="Change Status" onchange="quickUpdateStatus(${task.id}, this.value)">
                    <option value="OPEN" ${task.status === 'OPEN' ? 'selected' : ''}>Open</option>
                    <option value="IN_PROGRESS" ${task.status === 'IN_PROGRESS' ? 'selected' : ''}>In Progress</option>
                    <option value="COMPLETED" ${task.status === 'COMPLETED' ? 'selected' : ''}>Completed</option>
                </select>
                <button class="task-action-btn delete" title="Delete Task" onclick="deleteTask(${task.id})">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
            </div>
        </div>
    `;
}

// Open Task Modal
async function openTaskModal() {
    const modal = document.getElementById('modal-task');
    const form = document.getElementById('form-task');
    const creatorSelect = document.getElementById('task-creator');
    
    form.reset();
    document.getElementById('task-id-field').value = '';
    document.getElementById('modal-task-title').textContent = 'Create New Task';
    
    // Populating users list inside dropdown
    creatorSelect.innerHTML = '<option value="" disabled selected>Select a user...</option>';
    try {
        const res = await fetch(API.users);
        if (res.ok) {
            const users = await res.json();
            users.forEach(u => {
                creatorSelect.insertAdjacentHTML('beforeend', `
                    <option value="${u.id}">${escapeHTML(u.name)} (${escapeHTML(u.role)})</option>
                `);
            });
        }
    } catch (e) {
        console.error('Error fetching users for dropdown', e);
    }
    
    modal.classList.add('active');
}

function closeTaskModal() {
    document.getElementById('modal-task').classList.remove('active');
}

// Submit handler to create / save task
async function handleTaskSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-desc').value.trim();
    const priority = document.getElementById('task-priority').value;
    const status = document.getElementById('task-status').value;
    const dueDate = document.getElementById('task-due-date').value;
    const creatorId = document.getElementById('task-creator').value;

    if (!title || !creatorId) {
        showToast('Please fulfill required inputs.', 'warning');
        return;
    }

    // Find the chosen user object
    const createdBy = state.users.find(u => u.id == creatorId) || { id: parseInt(creatorId) };

    const payload = {
        title,
        description,
        priority,
        status,
        dueDate,
        createdBy
    };

    try {
        const res = await fetch(API.tasks, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            const saved = await res.json();
            state.tasks.push(saved);
            
            // Log this initial creation status
            await fetch(API.logs, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    oldStatus: 'NONE',
                    newStatus: saved.status,
                    task: { id: saved.id },
                    changedByUser: createdBy
                })
            });

            showToast('Support task added successfully!', 'success');
            closeTaskModal();
            loadTasks();
        } else {
            showToast('Failed to create task.', 'error');
        }
    } catch (err) {
        showToast('Connection error adding task.', 'error');
    }
}

// Quick status change trigger from task card dropdown
async function quickUpdateStatus(taskId, newStatus) {
    const taskObj = state.tasks.find(t => t.id == taskId);
    if (!taskObj) return;
    
    const oldStatus = taskObj.status;
    if (oldStatus === newStatus) return;

    try {
        const res = await fetch(API.taskStatus(taskId, newStatus), {
            method: 'PUT'
        });

        if (res.ok) {
            taskObj.status = newStatus;
            
            // Post status update logging audit entry
            await fetch(API.logs, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    oldStatus: oldStatus,
                    newStatus: newStatus,
                    task: { id: taskId },
                    changedByUser: taskObj.createdBy || { id: 1 }
                })
            });

            showToast(`Status updated: ${newStatus}`, 'success');
            loadTasks();
        } else {
            showToast('Failed to update task status.', 'error');
            loadTasks(); // resets dropdown
        }
    } catch (err) {
        showToast('Connection error updating status.', 'error');
        loadTasks();
    }
}

// Delete Task Action
async function deleteTask(id) {
    if (!confirm('Are you sure you want to permanently delete this task?')) return;
    
    try {
        const res = await fetch(`${API.tasks}/${id}`, {
            method: 'DELETE'
        });
        
        if (res.ok) {
            // Visual filter out since backend in-memory list might not delete
            state.tasks = state.tasks.filter(t => t.id != id);
            showToast('Task ticket deleted.', 'success');
            renderTasksTab();
        } else {
            showToast('Failed to delete task.', 'error');
        }
    } catch (err) {
        showToast('Connection error during deletion.', 'error');
    }
}

// ----------------------------------------------------
// USERS ACTIONS & RENDERING
// ----------------------------------------------------
async function loadUsersPage() {
    const page = state.usersPage.number;
    const size = state.usersPage.size;
    
    try {
        const res = await fetch(API.usersPage(page, size));
        if (res.ok) {
            const data = await res.json();
            
            state.usersPage.totalElements = data.totalElements;
            state.usersPage.totalPages = data.totalPages;
            state.users = data.content;
            
            renderUsersTab();
        } else {
            showToast('Failed to retrieve users page.', 'error');
        }
    } catch (err) {
        showToast('Error loading user directory.', 'error');
    }
}

function renderUsersTab() {
    const container = document.getElementById('users-cards-container');
    container.innerHTML = '';
    
    // Filter locally based on filters
    const filteredUsers = state.users.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(state.filters.userSearch) || 
                             u.email.toLowerCase().includes(state.filters.userSearch);
        const matchesRole = state.filters.userRole === 'ALL' || u.role === state.filters.userRole;
        return matchesSearch && matchesRole;
    });

    if (filteredUsers.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <p>No user profiles matching filters.</p>
            </div>
        `;
    } else {
        filteredUsers.forEach(user => {
            const initials = getInitials(user.name);
            container.insertAdjacentHTML('beforeend', `
                <div class="user-card">
                    <div class="user-card-avatar">${initials}</div>
                    <h3>${escapeHTML(user.name)}</h3>
                    <div class="email">${escapeHTML(user.email)}</div>
                    <span class="user-role-badge role-${user.role}">${user.role}</span>
                    
                    <div class="user-card-actions">
                        <button class="task-action-btn delete" title="Delete User" onclick="deleteUser(${user.id})">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </button>
                    </div>
                </div>
            `);
        });
    }

    // Update pagination controls
    const prevBtn = document.getElementById('pagination-prev-btn');
    const nextBtn = document.getElementById('pagination-next-btn');
    const info = document.getElementById('users-pagination-info');

    prevBtn.disabled = state.usersPage.number === 0;
    nextBtn.disabled = state.usersPage.number >= state.usersPage.totalPages - 1 || state.usersPage.totalPages === 0;

    info.textContent = `Page ${state.usersPage.totalPages > 0 ? state.usersPage.number + 1 : 0} of ${state.usersPage.totalPages} (${state.usersPage.totalElements} Total Users)`;
}

function handleUsersPageChange(direction) {
    state.usersPage.number += direction;
    loadUsersPage();
}

function openUserModal() {
    const modal = document.getElementById('modal-user');
    const form = document.getElementById('form-user');
    form.reset();
    document.getElementById('user-id-field').value = '';
    document.getElementById('modal-user-title').textContent = 'Add User Profile';
    modal.classList.add('active');
}

function closeUserModal() {
    document.getElementById('modal-user').classList.remove('active');
}

async function handleUserSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const role = document.getElementById('user-role').value;

    if (!name || !email) return;

    try {
        const res = await fetch(API.users, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, role })
        });

        if (res.ok) {
            showToast('User profile added.', 'success');
            closeUserModal();
            loadUsersPage();
        } else {
            showToast('Failed to save user.', 'error');
        }
    } catch (e) {
        showToast('Connection error saving user.', 'error');
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user profile?')) return;
    try {
        const res = await fetch(`${API.users}/${id}`, {
            method: 'DELETE'
        });
        if (res.ok) {
            showToast('User profile deleted.', 'success');
            loadUsersPage();
        } else {
            showToast('Failed to delete user.', 'error');
        }
    } catch (e) {
        showToast('Connection error deleting user.', 'error');
    }
}

// ----------------------------------------------------
// TIMELINE LOGS ACTIONS & RENDERING
// ----------------------------------------------------
async function loadLogs() {
    try {
        const res = await fetch(API.logs);
        if (res.ok) {
            state.logs = await res.json();
            // Sort logs by descending ID (newest first)
            state.logs.sort((a, b) => b.id - a.id);
        }
        if (state.currentTab === 'timeline') {
            renderTimelineTab();
        }
    } catch (err) {
        console.error('Error fetching logs', err);
    }
}

function renderTimelineTab() {
    const container = document.getElementById('timeline-events-container');
    container.innerHTML = '';

    const filteredLogs = state.logs.filter(log => {
        const matchesSearch = !state.filters.logSearch || 
                             (log.task?.id && log.task.id.toString() === state.filters.logSearch);
        const matchesOldStatus = state.filters.logOldStatus === 'ALL' || log.oldStatus === state.filters.logOldStatus;
        
        return matchesSearch && matchesOldStatus;
    });

    if (filteredLogs.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No transition logs audit trail available.</p>
            </div>
        `;
    } else {
        filteredLogs.forEach(log => {
            container.insertAdjacentHTML('beforeend', `
                <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-header">
                        <span class="timeline-task-link" onclick="triggerTabChange('tasks')">Task #${log.task?.id || '?'}: ${escapeHTML(log.task?.title || 'Unknown Title')}</span>
                        <span class="timeline-time">Log ID: #${log.id}</span>
                    </div>
                    <div class="timeline-body">
                        <div>Updated by: <strong>${escapeHTML(log.changedByUser?.name || 'Support System')}</strong> (${escapeHTML(log.changedByUser?.role || 'Staff')})</div>
                        <div class="status-transition">
                            <span class="status-lbl text-secondary">${log.oldStatus || 'NONE'}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                            <span class="status-lbl text-primary">${log.newStatus || 'OPEN'}</span>
                        </div>
                    </div>
                </div>
            `);
        });
    }
}

// ----------------------------------------------------
// CORE UTILITIES & HELPERS
// ----------------------------------------------------
function getInitials(name) {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Dynamic Animated Toast Notifier
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Type specific SVG Icon
    let icon = '';
    if (type === 'success') {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (type === 'error') {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    } else {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
        <div style="width: 20px; height: 20px; flex-shrink: 0; color: inherit;">${icon}</div>
        <div>${escapeHTML(message)}</div>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after animation completes
    setTimeout(() => {
        toast.remove();
    }, 5000);
}
