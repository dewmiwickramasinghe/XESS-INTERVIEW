<?php
header('Content-Type: application/json');
require 'config.php';

try {
    // Get all data from database
    $response = [
        'success' => true,
        'users' => [],
        'categories' => [],
        'products' => [],
        'stats' => [
            'total_users' => 0,
            'total_categories' => 0,
            'total_products' => 0,
            'total_inventory_value' => 0
        ]
    ];

    // Fetch users
    $result = $conn->query("SELECT id, username, email, created_at FROM users ORDER BY id DESC");
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $response['users'][] = $row;
        }
        $response['stats']['total_users'] = count($response['users']);
    }

    // Fetch categories with product count
    $result = $conn->query("
        SELECT c.id, c.name, c.description, c.created_at, COUNT(p.id) as product_count
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        GROUP BY c.id
        ORDER BY c.id DESC
    ");
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $response['categories'][] = $row;
        }
        $response['stats']['total_categories'] = count($response['categories']);
    }

    // Fetch products with category info
    $result = $conn->query("
        SELECT p.id, p.name, p.price, p.stock_quantity, p.description, p.created_at,
               c.id as category_id, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.id DESC
    ");
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $response['products'][] = $row;
            $response['stats']['total_inventory_value'] += ($row['price'] * $row['stock_quantity']);
        }
        $response['stats']['total_products'] = count($response['products']);
    }

    echo json_encode($response, JSON_PRETTY_PRINT);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
