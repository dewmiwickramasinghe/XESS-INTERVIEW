<?php
// Migration script to add status column to orders table
include 'config.php';

echo "Starting database migration...\n\n";

// Add status column if it doesn't exist
$sql = "ALTER TABLE orders 
        ADD COLUMN IF NOT EXISTS status ENUM('pending', 'completed', 'cancelled') 
        NOT NULL DEFAULT 'pending' AFTER total_amount";

if ($conn->query($sql) === TRUE) {
    echo "✓ Status column added successfully (or already exists)\n";
} else {
    echo "Error adding status column: " . $conn->error . "\n";
}

// Add updated_at column if it doesn't exist  
$sql2 = "ALTER TABLE orders 
         ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP 
         DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at";

if ($conn->query($sql2) === TRUE) {
    echo "✓ Updated_at column added successfully (or already exists)\n";
} else {
    echo "Error adding updated_at column: " . $conn->error . "\n";
}

// Add index on status
$sql3 = "ALTER TABLE orders ADD INDEX IF NOT EXISTS idx_status (status)";
if ($conn->query($sql3) === TRUE) {
    echo "✓ Status index added successfully (or already exists)\n";
} else {
    // Index might already exist, that's okay
    echo "Status index: " . $conn->error . "\n";
}

// Update existing orders to have 'pending' status
$sql4 = "UPDATE orders SET status = 'pending' WHERE status IS NULL OR status = ''";
if ($conn->query($sql4) === TRUE) {
    echo "✓ Existing orders updated to pending status\n";
    echo "  Rows affected: " . $conn->affected_rows . "\n";
} else {
    echo "Error updating orders: " . $conn->error . "\n";
}

echo "\n✅ Migration completed!\n";

$conn->close();
?>
