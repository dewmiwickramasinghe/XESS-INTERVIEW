<?php
header('Content-Type: application/json');

include 'config.php';

// Check if user already exists
$check_stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
$username = 'testuser';
$check_stmt->bind_param("s", $username);
$check_stmt->execute();
$result = $check_stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'Test user already exists']);
    exit();
}

// Create test user
$username = 'testuser';
$email = 'test@example.com';
$password = password_hash('123456', PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $username, $email, $password);

if ($stmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Test user created successfully',
        'credentials' => [
            'username' => 'testuser',
            'password' => '123456',
            'email' => 'test@example.com'
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to create test user: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
