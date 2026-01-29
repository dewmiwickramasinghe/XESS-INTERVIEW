# Stock Management Logging System

## Overview
This system logs all stock changes (creates, updates, orders) to MongoDB or a fallback log file if MongoDB is not available.

## Features Added

### 1. Order Status Management
- Orders now have status: `pending`, `completed`, `cancelled`
- Status can be updated from the Orders page
- Color-coded status badges for easy visualization
- Only pending orders can be marked as completed or cancelled

### 2. Low Stock Highlighting
- Products with stock quantity < 10 are highlighted with:
  - Red border on the table row
  - Warning emoji and "Low Stock" text
  - Pulsing animation on the stock badge
  - Light red background

### 3. MongoDB Stock Logging
- Logs all stock changes to MongoDB (or file if MongoDB unavailable)
- Tracks:
  - Product creation (0 → initial stock)
  - Stock updates (old quantity → new quantity)
  - Order fulfillment (stock reduction)
  - User who made the change
  - Timestamp
  - Additional metadata

## Installation

### MongoDB Setup (Optional)
If you want to use MongoDB for logging:

1. Install MongoDB PHP extension:
   ```bash
   # Windows (via PECL or download DLL)
   pecl install mongodb
   
   # Add to php.ini:
   extension=mongodb
   ```

2. Install MongoDB server:
   - Download from https://www.mongodb.com/try/download/community
   - Run MongoDB service

3. The logger will automatically use MongoDB if available

### File Logging (Automatic Fallback)
If MongoDB is not available, logs are automatically written to:
```
backend/logs/stock_changes.log
```

## API Endpoints

### Get Stock Logs
```http
GET /api-stock-logs.php
GET /api-stock-logs.php?product_id=5
GET /api-stock-logs.php?limit=100
```

Response:
```json
{
  "success": true,
  "logs": [
    {
      "action": "order",
      "product_id": 5,
      "product_name": "iPhone 14",
      "old_quantity": 50,
      "new_quantity": 49,
      "change": -1,
      "user_id": 1,
      "date_readable": "2026-01-29 13:45:00",
      "additional_data": {
        "order_id": 123,
        "customer_id": 45
      }
    }
  ],
  "count": 1
}
```

### Update Order Status
```http
PUT /api-orders.php?id=5
Content-Type: application/json

{
  "status": "completed"
}
```

## Database Changes

### Orders Table
Added columns:
- `status` ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending'
- `updated_at` TIMESTAMP

## Log File Format
If using file logging, format is:
```
[2026-01-29 13:45:00] ORDER | Product: iPhone 14 (ID: 5) | 50 → 49 (-1) | User: 1 | Data: {"order_id":123}
```

## Usage Examples

### View Low Stock Products
- Open Products page
- Products with stock < 10 will be highlighted in red
- Look for the ⚠️ Low Stock warning

### Manage Order Status
1. Go to Orders page
2. Find a pending order
3. Click "Complete" or "Cancel" button
4. Status badge will update with color coding

### View Stock Change Logs
Access the API endpoint:
```javascript
fetch('http://localhost:8000/api-stock-logs.php', {
  credentials: 'include'
})
.then(res => res.json())
.then(data => console.log(data.logs));
```

## Notes
- MongoDB logging is optional - the system works with file logging
- All timestamps are stored in both UTC (MongoDB) and local readable format
- Stock changes are logged atomically within database transactions
- Logs include the user ID for audit trail purposes
