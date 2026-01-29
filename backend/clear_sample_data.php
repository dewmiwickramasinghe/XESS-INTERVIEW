<?php
header('Content-Type: application/json');
$allowed_origins = ['http://localhost:3000', 'http://localhost:3002'];
if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require 'config.php';

try {
    // Get IDs of sample categories (based on the init script)
    $sample_category_names = ['Smartphones', 'Tablets', 'Headphones', 'Chargers', 'Cases & Covers', 'Screen Protectors', 'Power Banks', 'Cables'];
    
    // Delete products from sample categories
    $placeholders = implode(',', array_fill(0, count($sample_category_names), '?'));
    $stmt = $conn->prepare("DELETE FROM products WHERE category_id IN (
        SELECT id FROM categories WHERE name IN ($placeholders)
    )");
    
    $stmt->bind_param(str_repeat('s', count($sample_category_names)), ...$sample_category_names);
    $stmt->execute();
    $products_deleted = $conn->affected_rows;
    
    // Delete sample categories
    $stmt = $conn->prepare("DELETE FROM categories WHERE name IN ($placeholders)");
    $stmt->bind_param(str_repeat('s', count($sample_category_names)), ...$sample_category_names);
    $stmt->execute();
    $categories_deleted = $conn->affected_rows;
    
    echo json_encode([
        'success' => true,
        'message' => "Cleanup complete: Deleted $products_deleted products and $categories_deleted sample categories",
        'products_deleted' => $products_deleted,
        'categories_deleted' => $categories_deleted
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
?>
