<?php
require 'config.php';

// Set header for JSON response with proper formatting
header('Content-Type: application/json; charset=utf-8');

try {
    $data = [];
    
    // Get Users
    $usersResult = $conn->query("SELECT id, username, email, created_at FROM users ORDER BY id DESC");
    $users = [];
    while ($row = $usersResult->fetch_assoc()) {
        $users[] = $row;
    }
    $data['users'] = $users;
    
    // Get Categories
    $categoriesResult = $conn->query("SELECT id, name, description, created_at FROM categories ORDER BY id DESC");
    $categories = [];
    while ($row = $categoriesResult->fetch_assoc()) {
        $categories[] = $row;
    }
    $data['categories'] = $categories;
    
    // Get Products with category names
    $productsResult = $conn->query("
        SELECT 
            p.id, 
            p.name, 
            c.name as category_name, 
            p.price, 
            p.stock_quantity,
            p.description,
            p.created_at 
        FROM products p 
        LEFT JOIN categories c ON p.category_id = c.id 
        ORDER BY p.id DESC
    ");
    $products = [];
    while ($row = $productsResult->fetch_assoc()) {
        $row['price'] = (float)$row['price'];
        $row['stock_quantity'] = (int)$row['stock_quantity'];
        $products[] = $row;
    }
    $data['products'] = $products;
    
    // Get counts
    $data['stats'] = [
        'total_users' => count($users),
        'total_categories' => count($categories),
        'total_products' => count($products)
    ];
    
    echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>
