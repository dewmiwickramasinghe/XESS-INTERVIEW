<?php
/**
 * Simple MongoDB Logger for Stock Management
 * Requires: composer require mongodb/mongodb
 */

class MongoDBLogger {
    private $client;
    private $collection;
    private $enabled;

    public function __construct() {
        // Check if MongoDB extension is available
        $this->enabled = extension_loaded('mongodb');
        
        if ($this->enabled) {
            try {
                // Connect to MongoDB (adjust connection string as needed)
                $this->client = new MongoDB\Driver\Manager("mongodb://localhost:27017");
                $this->collection = 'auth_system.stock_logs';
            } catch (Exception $e) {
                error_log("MongoDB connection failed: " . $e->getMessage());
                $this->enabled = false;
            }
        }
    }

    /**
     * Log stock change activity
     * @param string $action - 'create', 'update', 'order', 'delete'
     * @param int $product_id
     * @param string $product_name
     * @param int $old_quantity
     * @param int $new_quantity
     * @param int $user_id
     * @param array $additional_data - Any extra information
     */
    public function logStockChange($action, $product_id, $product_name, $old_quantity, $new_quantity, $user_id, $additional_data = []) {
        if (!$this->enabled) {
            // Fallback: log to file if MongoDB is not available
            $this->logToFile($action, $product_id, $product_name, $old_quantity, $new_quantity, $user_id, $additional_data);
            return;
        }

        try {
            $document = [
                'action' => $action,
                'product_id' => $product_id,
                'product_name' => $product_name,
                'old_quantity' => $old_quantity,
                'new_quantity' => $new_quantity,
                'change' => $new_quantity - $old_quantity,
                'user_id' => $user_id,
                'timestamp' => new MongoDB\BSON\UTCDateTime(),
                'date_readable' => date('Y-m-d H:i:s'),
                'additional_data' => $additional_data
            ];

            $bulk = new MongoDB\Driver\BulkWrite();
            $bulk->insert($document);
            
            $this->client->executeBulkWrite($this->collection, $bulk);
            
        } catch (Exception $e) {
            error_log("MongoDB logging failed: " . $e->getMessage());
            $this->logToFile($action, $product_id, $product_name, $old_quantity, $new_quantity, $user_id, $additional_data);
        }
    }

    /**
     * Fallback: Log to a simple text file
     */
    private function logToFile($action, $product_id, $product_name, $old_quantity, $new_quantity, $user_id, $additional_data) {
        $log_dir = __DIR__ . '/logs';
        if (!is_dir($log_dir)) {
            mkdir($log_dir, 0755, true);
        }
        
        $log_file = $log_dir . '/stock_changes.log';
        $timestamp = date('Y-m-d H:i:s');
        $change = $new_quantity - $old_quantity;
        $change_str = $change >= 0 ? "+$change" : "$change";
        
        $log_entry = sprintf(
            "[%s] %s | Product: %s (ID: %d) | %d → %d (%s) | User: %d | Data: %s\n",
            $timestamp,
            strtoupper($action),
            $product_name,
            $product_id,
            $old_quantity,
            $new_quantity,
            $change_str,
            $user_id,
            json_encode($additional_data)
        );
        
        file_put_contents($log_file, $log_entry, FILE_APPEND | LOCK_EX);
    }

    /**
     * Get recent stock logs (if MongoDB is available)
     * @param int $limit
     * @return array
     */
    public function getRecentLogs($limit = 50) {
        if (!$this->enabled) {
            return ['error' => 'MongoDB not available'];
        }

        try {
            $query = new MongoDB\Driver\Query([], [
                'sort' => ['timestamp' => -1],
                'limit' => $limit
            ]);
            
            $cursor = $this->client->executeQuery($this->collection, $query);
            $logs = [];
            
            foreach ($cursor as $document) {
                $logs[] = (array) $document;
            }
            
            return $logs;
            
        } catch (Exception $e) {
            return ['error' => $e->getMessage()];
        }
    }

    /**
     * Get logs for a specific product
     */
    public function getProductLogs($product_id, $limit = 20) {
        if (!$this->enabled) {
            return ['error' => 'MongoDB not available'];
        }

        try {
            $query = new MongoDB\Driver\Query(
                ['product_id' => $product_id],
                [
                    'sort' => ['timestamp' => -1],
                    'limit' => $limit
                ]
            );
            
            $cursor = $this->client->executeQuery($this->collection, $query);
            $logs = [];
            
            foreach ($cursor as $document) {
                $logs[] = (array) $document;
            }
            
            return $logs;
            
        } catch (Exception $e) {
            return ['error' => $e->getMessage()];
        }
    }
}
