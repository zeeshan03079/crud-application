<?php
include 'config.php';

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// Get all tasks
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $result = $conn->query("SELECT * FROM tasks ORDER BY 
        FIELD(priority, 'high', 'medium', 'low'), 
        FIELD(status, 'pending', 'in_progress', 'completed'),
        created_at DESC");
    
    $tasks = [];
    while ($row = $result->fetch_assoc()) {
        $tasks[] = $row;
    }
    
    echo json_encode(['success' => true, 'data' => $tasks]);
    exit;
}

// Get raw input data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if ($data === null) {
    echo json_encode(['success' => false, 'error' => 'Invalid JSON data']);
    exit;
}

// Add new task
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = $conn->real_escape_string($data['title'] ?? '');
    $description = $conn->real_escape_string($data['description'] ?? '');
    $priority = $conn->real_escape_string($data['priority'] ?? 'medium');
    $due_date = $conn->real_escape_string($data['due_date'] ?? '');
    
    if (empty($title)) {
        echo json_encode(['success' => false, 'error' => 'Task title is required']);
        exit;
    }
    
    $sql = "INSERT INTO tasks (title, description, priority, due_date) 
            VALUES ('$title', '$description', '$priority', " . ($due_date ? "'$due_date'" : "NULL") . ")";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'id' => $conn->insert_id]);
    } else {
        echo json_encode(['success' => false, 'error' => $conn->error]);
    }
    exit;
}

// Update task
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = intval($data['id'] ?? 0);
    
    if ($id === 0) {
        echo json_encode(['success' => false, 'error' => 'Invalid task ID']);
        exit;
    }
    
    if (isset($data['status'])) {
        $status = $conn->real_escape_string($data['status']);
        $sql = "UPDATE tasks SET status = '$status' WHERE id = $id";
    } else {
        $title = $conn->real_escape_string($data['title'] ?? '');
        $description = $conn->real_escape_string($data['description'] ?? '');
        $priority = $conn->real_escape_string($data['priority'] ?? 'medium');
        $due_date = $conn->real_escape_string($data['due_date'] ?? '');
        
        if (empty($title)) {
            echo json_encode(['success' => false, 'error' => 'Task title is required']);
            exit;
        }
        
        $sql = "UPDATE tasks SET title = '$title', description = '$description', 
                priority = '$priority', due_date = " . ($due_date ? "'$due_date'" : "NULL") . " WHERE id = $id";
    }
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => $conn->error]);
    }
    exit;
}

// Delete task
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = intval($data['id'] ?? 0);
    
    if ($id === 0) {
        echo json_encode(['success' => false, 'error' => 'Invalid task ID']);
        exit;
    }
    
    $sql = "DELETE FROM tasks WHERE id = $id";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => $conn->error]);
    }
    exit;
}

echo json_encode(['success' => false, 'error' => 'Invalid request method']);
?>