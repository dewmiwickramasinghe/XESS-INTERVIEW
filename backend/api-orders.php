<?php
header('Content-Type: application/json');
$allowed_origins = ['http://localhost:3000', 'http://localhost:3002', 'http://localhost:3003'];
if (isset($_SERVER['HTTP_ORIGIN']) && in_array($_SERVER['HTTP_ORIGIN'], $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
}
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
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

// Initialize logger
$logger = new MongoDBLogger();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'GET':
        if ($id > 0) {
            getOrder($conn, $id);
        } else {
            getOrders($conn);
        }
        break;
    case 'POST':
        createOrder($conn);
        break;
    case 'PUT':
        updateOrderStatus($conn, $id);
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}

function getOrders($conn) {
    try {
        $result = $conn->query("SELECT o.id, o.customer_id, c.name AS customer_name, o.total_amount, o.status, o.created_at FROM orders o JOIN customers c ON o.customer_id = c.id ORDER BY o.created_at DESC");
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }

        foreach ($orders as &$order) {
            $stmt = $conn->prepare("SELECT oi.product_id, p.name AS product_name, oi.quantity, oi.unit_price, oi.line_total FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?");
            $stmt->bind_param("i", $order['id']);
            $stmt->execute();
            $items_result = $stmt->get_result();
            $items = [];
            while ($item = $items_result->fetch_assoc()) {
                $items[] = $item;
            }
            $stmt->close();
            $order['items'] = $items;
        }

        echo json_encode(['success' => true, 'orders' => $orders]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function getOrder($conn, $id) {
    try {
        $stmt = $conn->prepare("SELECT o.id, o.customer_id, c.name AS customer_name, o.total_amount, o.status, o.created_at FROM orders o JOIN customers c ON o.customer_id = c.id WHERE o.id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        if ($result->num_rows !== 1) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Order not found']);
            $stmt->close();
            return;
        }
        $order = $result->fetch_assoc();
        $stmt->close();

        $stmt_items = $conn->prepare("SELECT oi.product_id, p.name AS product_name, oi.quantity, oi.unit_price, oi.line_total FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?");
        $stmt_items->bind_param("i", $id);
        $stmt_items->execute();
        $items_result = $stmt_items->get_result();
        $items = [];
        while ($item = $items_result->fetch_assoc()) {
            $items[] = $item;
        }
        $stmt_items->close();

        $order['items'] = $items;
        echo json_encode(['success' => true, 'order' => $order]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function createOrder($conn) {
    global $logger;
    $data = json_decode(file_get_contents("php://input"), true);

    $customer_id = isset($data['customer_id']) ? intval($data['customer_id']) : 0;
    $items = isset($data['items']) && is_array($data['items']) ? $data['items'] : [];

    if ($customer_id <= 0 || count($items) === 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Customer and items are required']);
        return;
    }

    $stmt_customer = $conn->prepare("SELECT id FROM customers WHERE id = ?");
    $stmt_customer->bind_param("i", $customer_id);
    $stmt_customer->execute();
    $customer_result = $stmt_customer->get_result();
    $stmt_customer->close();

    if ($customer_result->num_rows !== 1) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Customer not found']);
        return;
    }

    $conn->begin_transaction();

    try {
        $total_amount = 0;
        $validated_items = [];

        foreach ($items as $item) {
            $product_id = isset($item['product_id']) ? intval($item['product_id']) : 0;
            $quantity = isset($item['quantity']) ? intval($item['quantity']) : 0;

            if ($product_id <= 0 || $quantity <= 0) {
                throw new Exception('Invalid product or quantity');
            }

            $stmt_product = $conn->prepare("SELECT name, price, stock_quantity FROM products WHERE id = ? FOR UPDATE");
            $stmt_product->bind_param("i", $product_id);
            $stmt_product->execute();
            $product_result = $stmt_product->get_result();
            $product = $product_result->fetch_assoc();
            $stmt_product->close();

            if (!$product) {
                throw new Exception('Product not found');
            }

            $available = intval($product['stock_quantity']);
            if ($quantity > $available) {
                throw new Exception('Not enough stock for ' . $product['name'] . '. Available: ' . $available);
            }

            $unit_price = floatval($product['price']);
            $line_total = $unit_price * $quantity;
            $total_amount += $line_total;

            $validated_items[] = [
                'product_id' => $product_id,
                'product_name' => $product['name'],
                'old_stock' => $available,
                'quantity' => $quantity,
                'unit_price' => $unit_price,
                'line_total' => $line_total
            ];
        }

        $stmt_order = $conn->prepare("INSERT INTO orders (customer_id, total_amount) VALUES (?, ?)");
        $stmt_order->bind_param("id", $customer_id, $total_amount);
        if (!$stmt_order->execute()) {
            throw new Exception('Failed to create order');
        }
        $order_id = $conn->insert_id;
        $stmt_order->close();

        $stmt_item = $conn->prepare("INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)");
        $stmt_update = $conn->prepare("UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?");

        foreach ($validated_items as $item) {
            $stmt_item->bind_param("iiidd", $order_id, $item['product_id'], $item['quantity'], $item['unit_price'], $item['line_total']);
            if (!$stmt_item->execute()) {
                throw new Exception('Failed to save order items');
            }

            $stmt_update->bind_param("ii", $item['quantity'], $item['product_id']);
            if (!$stmt_update->execute()) {
                throw new Exception('Failed to update stock');
            }
            
            // Log stock reduction
            $new_stock = $item['old_stock'] - $item['quantity'];
            $logger->logStockChange(
                'order',
                $item['product_id'],
                $item['product_name'],
                $item['old_stock'],
                $new_stock,
                $_SESSION['user_id'],
                ['order_id' => $order_id, 'customer_id' => $customer_id]
            );
        }

        $stmt_item->close();
        $stmt_update->close();

        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Order created successfully', 'order_id' => $order_id]);
    } catch (Exception $e) {
        $conn->rollback();
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

function updateOrderStatus($conn, $id) {
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid order ID']);
        return;
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $status = isset($data['status']) ? trim($data['status']) : '';

    $allowed_statuses = ['pending', 'completed', 'cancelled'];
    if (!in_array($status, $allowed_statuses)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid status. Allowed: pending, completed, cancelled']);
        return;
    }

    try {
        $stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ?");
        $stmt->bind_param("si", $status, $id);
        
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                echo json_encode(['success' => true, 'message' => 'Order status updated successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Order not found']);
            }
        } else {
            throw new Exception('Failed to update order status');
        }
        $stmt->close();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

$conn->close();
?>
