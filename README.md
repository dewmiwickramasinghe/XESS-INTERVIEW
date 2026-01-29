# Session-Based Authentication System

A simple login system built with PHP, MySQL, and React for testing authentication basics and session handling.

## Features

- **User Registration**: Create new user accounts with validation
- **User Login**: Authenticate users with username and password
- **Session Management**: Track logged-in users with session timeout (1 hour)
- **Protected Routes**: Dashboard only accessible to authenticated users
- **Password Security**: Passwords are hashed using bcrypt
- **CORS Support**: Frontend and backend can run on different servers

## Project Structure

```
├── backend/              # PHP backend files
│   ├── config.php        # Database configuration
│   ├── register.php      # User registration endpoint
│   ├── login.php         # User login endpoint
│   ├── logout.php        # User logout endpoint
│   ├── check_auth.php    # Check authentication status
│   └── dashboard.php     # Protected dashboard endpoint
├── frontend/             # React frontend
│   ├── src/
│   │   ├── App.jsx       # Main App component
│   │   ├── components/   # React components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   └── styles/       # CSS styles
│   └── package.json
└── database/
    └── schema.sql        # MySQL database schema
```

## Setup Instructions

### 1. Database Setup

1. Open phpMyAdmin or MySQL client
2. Run the SQL script from `database/schema.sql`:
   ```sql
   CREATE DATABASE IF NOT EXISTS auth_system;
   USE auth_system;
   
   CREATE TABLE IF NOT EXISTS users (
       id INT PRIMARY KEY AUTO_INCREMENT,
       username VARCHAR(255) UNIQUE NOT NULL,
       email VARCHAR(255) UNIQUE NOT NULL,
       password VARCHAR(255) NOT NULL,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   );
   ```

### 2. Backend Setup (PHP)

1. Make sure you have PHP installed (version 7.4+)
2. Place the `backend/` folder in your web server root:
   - For XAMPP: `C:\xampp\htdocs\auth-system\backend\`
   - For WAMP: `C:\wamp\www\auth-system\backend\`

3. Update database credentials in `backend/config.php`:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   define('DB_NAME', 'auth_system');
   ```

4. Start your Apache/MySQL services

### 3. Frontend Setup (React)

1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```
   
   The app will open at `http://localhost:3000`

## API Endpoints

All endpoints return JSON responses.

### POST `/backend/register.php`
**Request:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

### POST `/backend/login.php`
**Request:**
```json
{
  "username": "john_doe",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

### POST `/backend/logout.php`
Destroys the current session.

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### GET `/backend/check_auth.php`
Check if the user is authenticated and session is valid.

**Response (Authenticated):**
```json
{
  "authenticated": true,
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

**Response (Not Authenticated):**
```json
{
  "authenticated": false,
  "message": "Not authenticated"
}
```

### GET `/backend/dashboard.php`
Get protected dashboard data (requires authentication).

**Response:**
```json
{
  "success": true,
  "message": "Welcome to dashboard",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com"
  },
  "data": {
    "title": "Dashboard",
    "content": "This is a protected route. Only authenticated users can see this."
  }
}
```

## Testing the System

1. **Test Registration:**
   - Click "Register" on the login page
   - Fill in username, email, and password
   - Submit the form
   - You should see a success message

2. **Test Login:**
   - Enter the username and password you just created
   - Click "Login"
   - You should be redirected to the dashboard

3. **Test Session:**
   - Refresh the page
   - You should remain logged in
   - Close the browser and reopen it - you'll need to login again

4. **Test Session Timeout:**
   - The session will expire after 1 hour of inactivity
   - Edit `SESSION_TIMEOUT` in `backend/config.php` to test (in seconds)

5. **Test Protected Routes:**
   - Try accessing `/backend/dashboard.php` without logging in
   - You should see an "Unauthorized" error
   - Login and try again - it should work

6. **Test Logout:**
   - Click the "Logout" button on the dashboard
   - You should be redirected to the login page

## Security Features

- ✅ Passwords hashed with bcrypt
- ✅ Session-based authentication
- ✅ Session timeout after 1 hour
- ✅ CORS enabled for development
- ✅ SQL injection prevention (prepared statements)
- ✅ Input validation on both client and server

## Key Concepts Demonstrated

### Session Handling
- User data stored in `$_SESSION` superglobal
- Session timeout tracking with login time
- Session destroyed on logout

### Authentication
- Login verification with password hashing
- Session check on protected routes
- Authentication status endpoint

### Database Integration
- MySQL connections with prepared statements
- User data persistence
- Unique constraints on username/email

### Frontend State Management
- React hooks (useState, useEffect)
- Authentication state tracking
- Protected component rendering

## Troubleshooting

**Issue:** CORS errors
- Make sure backend URLs are correct in React components
- Ensure `Access-Control-Allow-Origin` headers are set in PHP files

**Issue:** "Connection failed" error
- Check database credentials in `backend/config.php`
- Ensure MySQL service is running
- Verify database and users table exist

**Issue:** Sessions not persisting
- Check browser cookie settings
- Ensure session.save_path is writable on server
- Check PHP session configuration

**Issue:** React app won't start
- Ensure Node.js and npm are installed
- Run `npm install` in the frontend directory
- Check for port 3000 conflicts

## Future Enhancements

- Email verification
- Password reset functionality
- Two-factor authentication
- User profile management
- Admin panel
- User activity logging
- Remember me functionality
- Refresh tokens for better security

## License

This is a learning project for testing authentication basics.
