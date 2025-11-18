# Postman API Testing Guide

## Prerequisites

1. Make sure your backend server is running:
   ```bash
   cd backend
   npm start
   ```

2. Ensure you have the following environment variables set in your `.env` file:
   ```
   MONGO_URL=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=30d
   FRONTEND_URL=http://localhost:5173
   PORT=2020
   ```

3. Import the Postman collection (`postman_collection.json`) into Postman

## API Endpoints

### Base URL
```
http://localhost:2020/api
```

### 1. Health Check
**GET** `http://localhost:2020/`
- No authentication required
- Should return: `api working...`

### 2. Register User
**POST** `http://localhost:2020/api/users/register`
- **Body (JSON):**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Expected Response (201):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      ...
    },
    "token": "jwt_token_here"
  }
  ```
- The token is automatically saved to collection variable `token`

### 3. Login User
**POST** `http://localhost:2020/api/users/login`
- **Body (JSON):**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Expected Response (200):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "user": {...},
    "token": "jwt_token_here"
  }
  ```

### 4. Get User Profile (Protected)
**GET** `http://localhost:2020/api/users/profile`
- **Headers:**
  ```
  Authorization: Bearer {{token}}
  ```
- **Expected Response (200):**
  ```json
  {
    "success": true,
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      ...
    }
  }
  ```

### 5. Update User Profile (Protected)
**PUT** `http://localhost:2020/api/users/profile`
- **Headers:**
  ```
  Authorization: Bearer {{token}}
  Content-Type: application/json
  ```
- **Body (JSON):**
  ```json
  {
    "name": "John Updated",
    "avatar": "https://example.com/avatar.jpg"
  }
  ```
- **Expected Response (200):**
  ```json
  {
    "success": true,
    "message": "Profile updated successfully",
    "user": {...}
  }
  ```

### 6. Get All Users (Protected)
**GET** `http://localhost:2020/api/users`
- **Headers:**
  ```
  Authorization: Bearer {{token}}
  ```
- **Expected Response (200):**
  ```json
  {
    "success": true,
    "count": 5,
    "users": [
      {
        "_id": "...",
        "name": "User 1",
        "email": "user1@example.com",
        ...
      },
      ...
    ]
  }
  ```

### 7. Get User By ID (Protected)
**GET** `http://localhost:2020/api/users/:id`
- **Headers:**
  ```
  Authorization: Bearer {{token}}
  ```
- Replace `:id` with actual user ID
- **Expected Response (200):**
  ```json
  {
    "success": true,
    "user": {
      "_id": "...",
      "name": "...",
      "email": "...",
      ...
    }
  }
  ```

### 8. Logout User (Protected)
**POST** `http://localhost:2020/api/users/logout`
- **Headers:**
  ```
  Authorization: Bearer {{token}}
  ```
- **Expected Response (200):**
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

## Testing Steps

1. **Test Health Check**
   - Send GET request to `http://localhost:2020/`
   - Should return "api working..."

2. **Test Registration**
   - Send POST to `/api/users/register` with user data
   - Verify 201 response with user and token
   - Token is saved automatically (if using collection)

3. **Test Login**
   - Send POST to `/api/users/login` with credentials
   - Verify 200 response with user and token
   - Token is saved automatically

4. **Test Protected Routes**
   - Use the saved token in Authorization header
   - Test profile, users list, etc.
   - All should return 200 with data

5. **Test Error Cases**
   - Register with existing email (should return 400)
   - Login with wrong password (should return 401)
   - Access protected route without token (should return 401)
   - Access protected route with invalid token (should return 401)

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Error message here"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized, no token provided"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

## Tips

- The Postman collection automatically saves the token after login/register
- You can manually set the token in collection variables if needed
- For cookie-based auth, enable "Send cookies" in Postman settings
- Check server console for detailed error logs

