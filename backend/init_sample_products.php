<?php
require 'config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    // Sample products for phone shop
    $products = [
        ['name' => 'iPhone 15 Pro', 'category_id' => 1, 'price' => 1099.99, 'stock_quantity' => 15, 'description' => 'Latest Apple flagship'],
        ['name' => 'Samsung Galaxy S24', 'category_id' => 1, 'price' => 999.99, 'stock_quantity' => 20, 'description' => 'Premium Android phone'],
        ['name' => 'iPad Pro', 'category_id' => 2, 'price' => 1299.99, 'stock_quantity' => 8, 'description' => '12.9 inch tablet'],
        ['name' => 'Sony WH-1000XM5', 'category_id' => 3, 'price' => 399.99, 'stock_quantity' => 25, 'description' => 'Noise cancelling headphones'],
        ['name' => 'USB-C Charger', 'category_id' => 4, 'price' => 29.99, 'stock_quantity' => 50, 'description' => '65W fast charger'],
        ['name' => 'Silicone Phone Case', 'category_id' => 5, 'price' => 19.99, 'stock_quantity' => 100, 'description' => 'Protective case'],
        ['name' => 'Tempered Glass', 'category_id' => 6, 'price' => 9.99, 'stock_quantity' => 75, 'description' => 'Screen protector'],
        ['name' => 'Portable Power Bank', 'category_id' => 7, 'price' => 49.99, 'stock_quantity' => 30, 'description' => '20000 mAh capacity'],
    ];
    
    $inserted = 0;
    $errors = [];
    
    foreach ($products as $prod) {
        $name = $conn->real_escape_string($prod['name']);
        $category_id = $prod['category_id'];
        $price = $prod['price'];
        $stock = $prod['stock_quantity'];
        $desc = $conn->real_escape_string($prod['description']);
        
        $sql = "INSERT INTO products (name, category_id, price, stock_quantity, description, created_at, updated_at) 
                VALUES ('$name', $category_id, $price, $stock, '$desc', NOW(), NOW())";
        
        if ($conn->query($sql)) {
            $inserted++;
        } else {
            $errors[] = "Failed to insert: " . $prod['name'];
        }
    }
    
    echo json_encode([
        'success' => true, 
        'message' => "Created $inserted sample products",
        'errors' => $errors,
        'total_products' => $inserted
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>
