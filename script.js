$(document).ready(function() {
    let tasks = [];
    let editingTaskId = null;

    // Load tasks on page load
    loadTasks();

    // Save task handler
    $('#saveTask').click(function() {
        const taskData = {
            title: $('#taskTitle').val().trim(),
            description: $('#taskDescription').val().trim(),
            priority: $('#taskPriority').val(),
            due_date: $('#taskDueDate').val()
        };

        if (!taskData.title) {
            alert('Please enter a task title');
            return;
        }

        if (editingTaskId) {
            taskData.id = editingTaskId;
            updateTask(taskData);
        } else {
            addTask(taskData);
        }
    });

    // Load tasks from server
    function loadTasks() {
        $.get('tasks.php', function(response) {
            const result = JSON.parse(response);
            if (result.success) {
                tasks = result.data;
                renderTasks();
                updateStatistics();
            } else {
                console.error('Error loading tasks:', result.error);
                alert('Error loading tasks: ' + result.error);
            }
        }).fail(function(xhr, status, error) {
            console.error('AJAX Error:', status, error);
            alert('Failed to load tasks. Check console for details.');
        });
    }

    // Add new task
    function addTask(taskData) {
        $.ajax({
            url: 'tasks.php',
            type: 'POST',
            data: JSON.stringify(taskData),
            contentType: 'application/json',
            success: function(response) {
                const result = JSON.parse(response);
                if (result.success) {
                    $('#taskModal').modal('hide');
                    resetForm();
                    loadTasks();
                    showAlert('Task added successfully!', 'success');
                } else {
                    alert('Error adding task: ' + result.error);
                }
            },
            error: function(xhr, status, error) {
                console.error('Add task error:', error);
                alert('Failed to add task. Check console for details.');
            }
        });
    }

    // Update task
    function updateTask(taskData) {
        $.ajax({
            url: 'tasks.php',
            type: 'PUT',
            data: JSON.stringify(taskData),
            contentType: 'application/json',
            success: function(response) {
                const result = JSON.parse(response);
                if (result.success) {
                    $('#taskModal').modal('hide');
                    resetForm();
                    loadTasks();
                    showAlert('Task updated successfully!', 'success');
                } else {
                    alert('Error updating task: ' + result.error);
                }
            },
            error: function(xhr, status, error) {
                console.error('Update task error:', error);
                alert('Failed to update task. Check console for details.');
            }
        });
    }

    // Delete task
    function deleteTask(id) {
        if (!confirm('Are you sure you want to delete this task?')) return;

        $.ajax({
            url: 'tasks.php',
            type: 'DELETE',
            data: JSON.stringify({ id: id }),
            contentType: 'application/json',
            success: function(response) {
                const result = JSON.parse(response);
                if (result.success) {
                    loadTasks();
                    showAlert('Task deleted successfully!', 'success');
                } else {
                    alert('Error deleting task: ' + result.error);
                }
            },
            error: function(xhr, status, error) {
                console.error('Delete task error:', error);
                alert('Failed to delete task. Check console for details.');
            }
        });
    }

    // Update task status
    function updateStatus(id, status) {
        $.ajax({
            url: 'tasks.php',
            type: 'PUT',
            data: JSON.stringify({ id: id, status: status }),
            contentType: 'application/json',
            success: function(response) {
                const result = JSON.parse(response);
                if (result.success) {
                    loadTasks();
                    showAlert('Status updated successfully!', 'success');
                } else {
                    alert('Error updating status: ' + result.error);
                }
            },
            error: function(xhr, status, error) {
                console.error('Status update error:', error);
                alert('Failed to update status. Check console for details.');
            }
        });
    }

    // Render tasks in the UI
    function renderTasks() {
        const container = $('#tasksContainer');
        container.empty();

        if (tasks.length === 0) {
            container.html(`
                <div class="col-12 text-center py-5">
                    <i class="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                    <h5 class="text-muted">No tasks yet</h5>
                    <p class="text-muted">Add your first task to get started!</p>
                </div>
            `);
            return;
        }

        tasks.forEach(task => {
            const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date';
            const priorityClass = `priority-${task.priority}`;
            const statusClass = getStatusClass(task.status);
            const statusIcon = getStatusIcon(task.status);

            const taskCard = `
                <div class="col-md-6 col-lg-4 mb-3">
                    <div class="card task-card ${priorityClass} h-100">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <h6 class="card-title mb-0">${escapeHtml(task.title)}</h6>
                                <div class="dropdown">
                                    <button class="btn btn-sm btn-outline-secondary border-0" type="button" data-bs-toggle="dropdown">
                                        <i class="fas fa-ellipsis-v"></i>
                                    </button>
                                    <ul class="dropdown-menu">
                                        <li><a class="dropdown-item edit-task" href="#" data-id="${task.id}"><i class="fas fa-edit me-2"></i>Edit</a></li>
                                        <li><a class="dropdown-item delete-task" href="#" data-id="${task.id}"><i class="fas fa-trash me-2"></i>Delete</a></li>
                                    </ul>
                                </div>
                            </div>
                            <p class="card-text text-muted small">${escapeHtml(task.description || 'No description')}</p>
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="badge ${getPriorityClass(task.priority)}">${task.priority.toUpperCase()}</span>
                                <span class="badge status-badge ${statusClass}">
                                    <i class="${statusIcon} me-1"></i>${formatStatus(task.status)}
                                </span>
                            </div>
                            <div class="d-flex justify-content-between align-items-center">
                                <small class="text-muted"><i class="fas fa-calendar me-1"></i>${dueDate}</small>
                                <div class="btn-group btn-group-sm">
                                    ${task.status !== 'pending' ? `<button class="btn btn-outline-secondary set-status" data-id="${task.id}" data-status="pending">
                                        <i class="fas fa-clock"></i>
                                    </button>` : ''}
                                    ${task.status !== 'in_progress' ? `<button class="btn btn-outline-warning set-status" data-id="${task.id}" data-status="in_progress">
                                        <i class="fas fa-spinner"></i>
                                    </button>` : ''}
                                    ${task.status !== 'completed' ? `<button class="btn btn-outline-success set-status" data-id="${task.id}" data-status="completed">
                                        <i class="fas fa-check"></i>
                                    </button>` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.append(taskCard);
        });

        // Attach event listeners
        $('.edit-task').click(function(e) {
            e.preventDefault();
            const taskId = $(this).data('id');
            editTask(taskId);
        });

        $('.delete-task').click(function(e) {
            e.preventDefault();
            const taskId = $(this).data('id');
            deleteTask(taskId);
        });

        $('.set-status').click(function() {
            const taskId = $(this).data('id');
            const status = $(this).data('status');
            updateStatus(taskId, status);
        });
    }

    // Edit task
    function editTask(id) {
        const task = tasks.find(t => t.id == id);
        if (task) {
            editingTaskId = task.id;
            $('#modalTitle').text('Edit Task');
            $('#taskTitle').val(task.title);
            $('#taskDescription').val(task.description);
            $('#taskPriority').val(task.priority);
            $('#taskDueDate').val(task.due_date);
            $('#taskModal').modal('show');
        }
    }

    // Update statistics
    function updateStatistics() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const pending = tasks.filter(t => t.status === 'pending').length;
        const highPriority = tasks.filter(t => t.priority === 'high').length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

        $('#totalTasks').text(total);
        $('#completedTasks').text(completed);
        $('#pendingTasks').text(pending);
        $('#highPriorityTasks').text(highPriority);
        $('#progressPercent').text(progress + '%');
        $('#progressBar').css('width', progress + '%');
    }

    // Reset form
    function resetForm() {
        $('#taskForm')[0].reset();
        editingTaskId = null;
        $('#modalTitle').text('Add New Task');
    }

    // Show alert message
    function showAlert(message, type = 'info') {
        const alertClass = type === 'success' ? 'alert-success' : 
                          type === 'error' ? 'alert-danger' : 'alert-info';
        
        const alertHtml = `
            <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        $('.container').prepend(alertHtml);
        
        // Auto dismiss after 3 seconds
        setTimeout(() => {
            $('.alert').alert('close');
        }, 3000);
    }

    // Helper functions
    function getStatusClass(status) {
        const classes = {
            'pending': 'bg-secondary',
            'in_progress': 'bg-warning',
            'completed': 'bg-success'
        };
        return classes[status] || 'bg-secondary';
    }

    function getStatusIcon(status) {
        const icons = {
            'pending': 'fas fa-clock',
            'in_progress': 'fas fa-spinner',
            'completed': 'fas fa-check'
        };
        return icons[status] || 'fas fa-clock';
    }

    function formatStatus(status) {
        return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    function getPriorityClass(priority) {
        const classes = {
            'low': 'bg-success',
            'medium': 'bg-warning',
            'high': 'bg-danger'
        };
        return classes[priority] || 'bg-secondary';
    }

    function escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Modal reset handler
    $('#taskModal').on('hidden.bs.modal', function() {
        resetForm();
    });
});