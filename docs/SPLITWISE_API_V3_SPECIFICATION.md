# Splitwise Clone: REST API v3 Specification

> **Base URL**: `/api/v3.0`  
> **Authentication**: Bearer Token (`Authorization: Bearer <token>`) or API Key  
> **Source Fidelity**: Direct mapping to official Splitwise OpenAPI v3 specification (`splitwise.yaml`).  

---

## 1. Authentication & User Endpoints

### 1.1 `GET /get_current_user`
Returns the profile of the authenticated user.
- **Request Headers**: `Authorization: Bearer <token>`
- **Response `200 OK`**:
  ```json
  {
    "user": {
      "id": 101,
      "first_name": "Khush",
      "last_name": "Patel",
      "email": "user@example.com",
      "default_currency": "USD",
      "picture": {
        "medium": "https://s3.amazonaws.com/splitwise/default-avatar.png"
      }
    }
  }
  ```

### 1.2 `GET /get_user/{id}`
Returns details for a specific user ID.

### 1.3 `POST /update_user/{id}`
Updates the user profile (first name, last name, default currency, avatar).

---

## 2. Groups Endpoints

### 2.1 `GET /get_groups`
Returns all groups the current user belongs to, including members and real-time balances.
- **Response `200 OK`**:
  ```json
  {
    "groups": [
      {
        "id": 401,
        "name": "Apartment 4B",
        "group_type": "home",
        "simplify_by_default": true,
        "members": [
          {
            "id": 101,
            "first_name": "Khush",
            "balance": [{ "currency_code": "USD", "amount": "45.00" }]
          },
          {
            "id": 102,
            "first_name": "Sarah",
            "balance": [{ "currency_code": "USD", "amount": "-45.00" }]
          }
        ],
        "original_debts": [
          { "from": 102, "to": 101, "amount": "45.00", "currency_code": "USD" }
        ],
        "simplified_debts": [
          { "from": 102, "to": 101, "amount": "45.00", "currency_code": "USD" }
        ]
      }
    ]
  }
  ```

### 2.2 `GET /get_group/{id}`
Returns detailed group metadata and recent member balances for a single group.

### 2.3 `POST /create_group`
Creates a new group.
- **Request Body**:
  ```json
  {
    "name": "Japan Trip 2026",
    "group_type": "trip",
    "simplify_by_default": true,
    "users": [
      { "email": "friend1@example.com", "first_name": "Alex" }
    ]
  }
  ```

### 2.4 `POST /add_user_to_group`
Adds a member to an existing group.

### 2.5 `POST /remove_user_from_group`
Removes an un-indebted member from a group.

---

## 3. Friends Endpoints

### 3.1 `GET /get_friends`
Returns all friends and bilateral 1:1 net balances.

### 3.2 `POST /create_friend`
Creates a new friend relationship by email and name.

### 3.3 `POST /delete_friend/{id}`
Removes a friend relationship (permitted only when net balance is 0).

---

## 4. Expenses Endpoints

### 4.1 `GET /get_expenses`
Retrieves a paginated list of expenses.
- **Query Parameters**:
  - `group_id` (integer, optional)
  - `friend_id` (integer, optional)
  - `dated_after` (ISO timestamp, optional)
  - `dated_before` (ISO timestamp, optional)
  - `limit` (integer, default 20)
  - `offset` (integer, default 0)

### 4.2 `GET /get_expense/{id}`
Returns a single expense with full itemized breakdown and comments.

### 4.3 `POST /create_expense`
Creates a new expense or settlement payment.
- **Request Body (Equal Split Example)**:
  ```json
  {
    "cost": "75.00",
    "description": "Electricity Bill",
    "details": "May utilities invoice",
    "date": "2026-05-15",
    "currency_code": "USD",
    "group_id": 401,
    "split_equally": true
  }
  ```
- **Request Body (Itemized / Multi-User Explicit Split)**:
  ```json
  {
    "cost": "120.00",
    "description": "Dinner at Nobu",
    "date": "2026-05-15",
    "currency_code": "USD",
    "group_id": 401,
    "users__0__user_id": 101,
    "users__0__paid_share": "120.00",
    "users__0__owed_share": "40.00",
    "users__1__user_id": 102,
    "users__1__paid_share": "0.00",
    "users__1__owed_share": "40.00",
    "users__2__user_id": 103,
    "users__2__paid_share": "0.00",
    "users__2__owed_share": "40.00"
  }
  ```

### 4.4 `POST /update_expense/{id}`
Modifies an existing expense.

### 4.5 `POST /delete_expense/{id}`
Soft-deletes an expense.

---

## 5. Comments & Activity Endpoints

### 5.1 `GET /get_comments?expense_id={id}`
Returns all comments posted on a specific expense.

### 5.2 `POST /create_comment`
Adds a comment or note to an expense.

### 5.3 `GET /get_notifications`
Returns the recent activity stream across all user groups.
