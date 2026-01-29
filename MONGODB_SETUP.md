# MongoDB Setup Guide for Stock Logging

## Step 1: Install MongoDB

1. **Download MongoDB Community Server:**
   - Go to: https://www.mongodb.com/try/download/community
   - Download Windows MSI installer
   - Run the installer (choose "Complete" setup)

2. **Start MongoDB Service:**
   ```powershell
   # MongoDB should auto-start as a service
   # To check if it's running:
   Get-Service MongoDB
   
   # If not running, start it:
   Start-Service MongoDB
   ```

## Step 2: Install MongoDB PHP Extension

### Option A: Using PECL (Recommended)
```powershell
# In Command Prompt as Administrator:
pecl install mongodb
```

### Option B: Manual DLL Installation
1. Download from: https://pecl.php.net/package/mongodb
2. Get the DLL matching your PHP version (8.2 Thread Safe x64)
3. Copy `php_mongodb.dll` to your PHP `ext` folder (e.g., `C:\php\ext\`)
4. Edit `php.ini` and add:
   ```ini
   extension=mongodb
   ```
5. Restart your PHP server

## Step 3: Verify MongoDB is Working

Run this test script:
```powershell
cd "c:\Users\dewmi\New folder (2)\backend"
php -r "echo extension_loaded('mongodb') ? 'MongoDB extension loaded!' : 'MongoDB NOT loaded';"
```

## Step 4: View Logs in MongoDB

Once MongoDB is installed and the extension is loaded, logs will automatically go to MongoDB.

### Using MongoDB Shell:
```powershell
# Open MongoDB shell
mongosh

# Switch to database
use auth_system

# View all stock logs
db.stock_logs.find().sort({timestamp: -1}).limit(10)

# View logs for specific product
db.stock_logs.find({product_id: 5}).sort({timestamp: -1})

# View order-related logs
db.stock_logs.find({action: "order"}).sort({timestamp: -1})

# Count logs by action type
db.stock_logs.aggregate([
  { $group: { _id: "$action", count: { $sum: 1 } } }
])

# Get today's logs
db.stock_logs.find({
  date_readable: { $regex: "^2026-01-29" }
})
```

### Using MongoDB Compass (GUI):
1. Download: https://www.mongodb.com/try/download/compass
2. Connect to: `mongodb://localhost:27017`
3. Navigate to: `auth_system` database → `stock_logs` collection
4. Browse and filter logs visually

## View Logs via API

You can also view logs through the web API:
```javascript
// Get all recent logs
fetch('http://localhost:8000/api-stock-logs.php', {
  credentials: 'include'
})
.then(res => res.json())
.then(data => console.table(data.logs));

// Get logs for product ID 5
fetch('http://localhost:8000/api-stock-logs.php?product_id=5', {
  credentials: 'include'
})
.then(res => res.json())
.then(data => console.table(data.logs));

// Get last 100 logs
fetch('http://localhost:8000/api-stock-logs.php?limit=100', {
  credentials: 'include'
})
.then(res => res.json())
.then(data => console.table(data.logs));
```

## Current Status

**Your logs are currently being saved to:**
- `backend/logs/stock_changes.log` (text file)

**Once MongoDB is set up, logs will go to:**
- MongoDB database: `auth_system`
- Collection: `stock_logs`

The system automatically detects MongoDB and switches to it when available!

## Troubleshooting

### Check if MongoDB extension is loaded:
```powershell
php -m | Select-String mongodb
```

### Check MongoDB connection:
```powershell
cd "c:\Users\dewmi\New folder (2)\backend"
php -r "try { \$m = new MongoDB\Driver\Manager('mongodb://localhost:27017'); echo 'Connected to MongoDB!'; } catch (Exception \$e) { echo 'Error: ' . \$e->getMessage(); }"
```

### View current log file:
```powershell
Get-Content "c:\Users\dewmi\New folder (2)\backend\logs\stock_changes.log"
```
