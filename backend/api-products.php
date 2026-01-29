<?php
header('Content-Type: application/json');
$allowed_origins = ['http://localhost:3000', 'http://localhost:3002', 'http://localhost:3003'];
if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

error_reporting(E_ALL);
ini_set('display_errors', 0);

include 'config.php';
require_once 'mongodb_logger.php';

// Initialize logger
$logger = new MongoDBLogger();

// Check if user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'GET':
        if ($action === 'get' && $id > 0) {
            getProduct($conn, $id);
        } else {
            getAllProducts($conn);
        }
        break;
    
    case 'POST':
        createProduct($conn);
        break;
    
    case 'PUT':
        updateProduct($conn, $id);
        break;
    
    case 'DELETE':
        deleteProduct($conn, $id);
        break;
    
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}

function getAllProducts($conn) {
    try {
        $result = $conn->query("
            SELECT p.id, p.name, p.category_id, c.name as category_name, p.price, 
                   p.stock_quantity, p.description, p.created_at 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            ORDER BY p.created_at DESC
        ");
        
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }
        
        echo json_encode(['success' => true, 'products' => $products]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function getProduct($conn, $id) {
    try {
        $stmt = $conn->prepare("
            SELECT p.id, p.name, p.category_id, c.name as category_name, p.price, 
                   p.stock_quantity, p.description, p.created_at 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE p.id = ?
        ");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            $product = $result->fetch_assoc();
            echo json_encode(['success' => true, 'product' => $product]);
        } else {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Product not found']);
        }
        $stmt->close();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function createProduct($conn) {
    global $logger;
    $data = json_decode(file_get_contents("php://input"), true);
    
    $name = isset($data['name']) ? trim($data['name']) : '';
    $category_id = isset($data['category_id']) ? intval($data['category_id']) : 0;
    $price = isset($data['price']) ? floatval($data['price']) : 0;
    $stock_quantity = isset($data['stock_quantity']) ? intval($data['stock_quantity']) : 0;
    $description = isset($data['description']) ? trim($data['description']) : '';
    
    if (empty($name) || $category_id <= 0 || $price <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name, category, and price are required']);
        return;
    }
    
    try {
        // Verify category exists
        $cat_check = $conn->query("SELECT id FROM categories WHERE id = $category_id");
        if ($cat_check->num_rows === 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid category']);
            return;
        }
        
        $stmt = $conn->prepare("INSERT INTO products (name, category_id, price, stock_quantity, description) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("sidis", $name, $category_id, $price, $stock_quantity, $description);
        
        if ($stmt->execute()) {
            $new_id = $conn->insert_id;
            
            // Log the creation
            $logger->logStockChange(
                'create',
                $new_id,
                $name,
                0,
                $stock_quantity,
                $_SESSION['user_id'],
                ['price' => $price, 'category_id' => $category_id]
            );
            
            echo json_encode([
                'success' => true,
                'message' => 'Product created successfully',
                'id' => $new_id
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to create product']);
        }
        $stmt->close();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function updateProduct($conn, $id) {
    global $logger;
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid product ID']);
        return;
    }
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    $name = isset($data['name']) ? trim($data['name']) : '';
    $category_id = isset($data['category_id']) ? intval($data['category_id']) : 0;
    $price = isset($data['price']) ? floatval($data['price']) : 0;
    $stock_quantity = isset($data['stock_quantity']) ? intval($data['stock_quantity']) : 0;
    $description = isset($data['description']) ? trim($data['description']) : '';
    
    if (empty($name) || $category_id <= 0 || $price <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name, category, and price are required']);
        return;
    }
    
    try {
        // Get old product data for logging
        $old_stmt = $conn->prepare("SELECT name, stock_quantity FROM products WHERE id = ?");
        $old_stmt->bind_param("i", $id);
        $old_stmt->execute();
        $old_result = $old_stmt->get_result();
        $old_product = $old_result->fetch_assoc();
        $old_stmt->close();
        
        if (!$old_product) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Product not found']);
            return;
        }
        
        // Verify category exists
        $cat_check = $conn->query("SELECT id FROM categories WHERE id = $category_id");
        if ($cat_check->num_rows === 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid category']);
            return;
        }
        
        $stmt = $conn->prepare("UPDATE products SET name = ?, category_id = ?, price = ?, stock_quantity = ?, description = ? WHERE id = ?");
        $stmt->bind_param("sidisi", $name, $category_id, $price, $stock_quantity, $description, $id);
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                // Log stock change if quantity changed
                if ($old_product['stock_quantity'] != $stock_quantity) {
                    $logger->logStockChange(
                        'update',
                        $id,
                        $name,
                        $old_product['stock_quantity'],
                        $stock_quantity,
                        $_SESSION['user_id'],
                        ['price' => $price, 'category_id' => $category_id]
                    );
                }
                
                echo json_encode(['success' => true, 'message' => 'Product updated successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Product not found']);
            }
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to update product']);
        }
        $stmt->close();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function deleteProduct($conn, $id) {
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid product ID']);
        return;
    }
    
    try {
        $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
        $stmt->bind_param("i", $id);
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                echo json_encode(['success' => true, 'message' => 'Product deleted successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Product not found']);
            }
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to delete product']);
        }
        $stmt->close();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

$conn->close();
?>
