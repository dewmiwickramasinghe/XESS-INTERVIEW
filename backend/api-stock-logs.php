<?php
header('Content-Type: application/json');
$allowed_origins = ['http://localhost:3000', 'http://localhost:3002', 'http://localhost:3003'];
if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
}
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

error_reporting(E_ALL);
ini_set('display_errors', 0);

include 'config.php';
require_once 'mongodb_logger.php';

// Check authentication
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$logger = new MongoDBLogger();
$product_id = isset($_GET['product_id']) ? intval($_GET['product_id']) : 0;
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 50;

try {
    if ($product_id > 0) {
        // Get logs for specific product
        $logs = $logger->getProductLogs($product_id, $limit);
    } else {
        // Get all recent logs
        $logs = $logger->getRecentLogs($limit);
    }
    
    echo json_encode([
        'success' => true,
        'logs' => $logs,
        'count' => count($logs)
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
