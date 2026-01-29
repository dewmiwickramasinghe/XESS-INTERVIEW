<?php
header('Content-Type: application/json');
$allowed_origins = ['http://localhost:3000', 'http://localhost:3002', 'http://localhost:3003'];
if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
}
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php';

// Check if user is logged in
if (isset($_SESSION['user_id'])) {
    // Check session timeout
    if (isset($_SESSION['login_time']) && (time() - $_SESSION['login_time'] > SESSION_TIMEOUT)) {
        session_destroy();
        echo json_encode(['authenticated' => false, 'message' => 'Session expired']);
    } else {
        // Update login time
        $_SESSION['login_time'] = time();
        
        echo json_encode([
            'authenticated' => true,
            'user' => [
                'id' => $_SESSION['user_id'],
                'username' => $_SESSION['username'],
                'email' => $_SESSION['email']
            ]
        ]);
    }
} else {
    echo json_encode(['authenticated' => false, 'message' => 'Not authenticated']);
}

$conn->close();
?>
