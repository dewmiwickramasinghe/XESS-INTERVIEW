<?php
require 'config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    // Check if categories already exist
    $check = $conn->query("SELECT COUNT(*) as count FROM categories");
    $result = $check->fetch_assoc();
    
    if ($result['count'] > 0) {
        echo json_encode(['success' => false, 'message' => 'Categories already exist']);
        exit;
    }
    
    // Phone shop categories
    $categories = [
        ['name' => 'Smartphones', 'description' => 'Latest smartphones and mobile phones'],
        ['name' => 'Tablets', 'description' => 'Tablets and iPad devices'],
        ['name' => 'Headphones', 'description' => 'Wireless and wired headphones'],
        ['name' => 'Chargers', 'description' => 'Phone chargers and power adapters'],
        ['name' => 'Cases & Covers', 'description' => 'Phone cases and protective covers'],
        ['name' => 'Screen Protectors', 'description' => 'Tempered glass and screen protectors'],
        ['name' => 'Power Banks', 'description' => 'Portable power banks and batteries'],
        ['name' => 'Cables', 'description' => 'USB cables and charging cables'],
    ];
    
    $inserted = 0;
    foreach ($categories as $cat) {
        $name = $conn->real_escape_string($cat['name']);
        $description = $conn->real_escape_string($cat['description']);
        
        $sql = "INSERT INTO categories (name, description, created_at) VALUES ('$name', '$description', NOW())";
        if ($conn->query($sql)) {
            $inserted++;
        }
    }
    
    echo json_encode(['success' => true, 'message' => "Created $inserted phone categories"]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>
