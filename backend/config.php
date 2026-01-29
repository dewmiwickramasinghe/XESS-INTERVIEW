<?php
// Start session first (before any headers are sent)
session_start();

// Suppress PHP warnings for cleaner JSON responses
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'auth_system');

// Create database connection
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    // Try to create the database first
    $temp_conn = new mysqli(DB_HOST, DB_USER, DB_PASS);
    if (!$temp_conn->connect_error) {
        $temp_conn->query("CREATE DATABASE IF NOT EXISTS " . DB_NAME);
        $temp_conn->close();
        
        // Try connecting again
        $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
        
        if ($conn->connect_error) {
            header('Content-Type: application/json');
            die(json_encode(['error' => 'Database connection failed after creation: ' . $conn->connect_error]));
        }
    } else {
        header('Content-Type: application/json');
        die(json_encode(['error' => 'MySQL not running or credentials incorrect: ' . $temp_conn->connect_error]));
    }
}

// Set charset to UTF-8
$conn->set_charset("utf8");

// Create users table if it doesn't exist
$table_sql = "CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)";
$conn->query($table_sql);

// Create categories table if it doesn't exist
$categories_sql = "CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)";
$conn->query($categories_sql);

// Create products table if it doesn't exist
$products_sql = "CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2),
    quantity INT DEFAULT 0,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
)";
$conn->query($products_sql);

// Create customers table if it doesn't exist
$customers_sql = "CREATE TABLE IF NOT EXISTS customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone)
)";
$conn->query($customers_sql);

// Create orders table if it doesn't exist
$orders_sql = "CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    status ENUM('pending', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_status (status)
)";
$conn->query($orders_sql);

// Ensure orders.customer_id foreign key uses ON DELETE CASCADE
$fk_check_sql = "SELECT rc.CONSTRAINT_NAME, rc.DELETE_RULE
    FROM information_schema.REFERENTIAL_CONSTRAINTS rc
    WHERE rc.CONSTRAINT_SCHEMA = DATABASE()
      AND rc.TABLE_NAME = 'orders'";
$fk_check_result = $conn->query($fk_check_sql);
if ($fk_check_result) {
    while ($fk_row = $fk_check_result->fetch_assoc()) {
        if ($fk_row['DELETE_RULE'] !== 'CASCADE') {
            $fk_name = $fk_row['CONSTRAINT_NAME'];
            $conn->query("ALTER TABLE orders DROP FOREIGN KEY `{$fk_name}`");
            $conn->query("ALTER TABLE orders ADD CONSTRAINT `{$fk_name}` FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE");
        }
    }
}

// Add status column to existing orders table if it doesn't exist
$conn->query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS status ENUM('pending', 'completed', 'cancelled') NOT NULL DEFAULT 'pending' AFTER total_amount");
$conn->query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at");

// Create order items table if it doesn't exist
$order_items_sql = "CREATE TABLE IF NOT EXISTS order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order_id (order_id),
    INDEX idx_product_id (product_id)
)";
$conn->query($order_items_sql);

// Session configuration
define('SESSION_TIMEOUT', 3600); // 1 hour in seconds
