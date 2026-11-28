# Splitwise Clone: Relational Database Schema Design

> **Target Engines**: PostgreSQL 15+ / SQLite 3.35+ (with WAL mode)  
> **Currency Invariant**: Monetary amounts stored as `DECIMAL(12, 2)` or integer cents to eliminate floating-point imprecision.  

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ GROUP_MEMBERS : joins
    GROUPS ||--o{ GROUP_MEMBERS : contains
    GROUPS ||--o{ EXPENSES : contains
    USERS ||--o{ EXPENSES : creates
    EXPENSES ||--o{ EXPENSE_USERS : splits
    USERS ||--o{ EXPENSE_USERS : participates
    EXPENSES ||--o{ COMMENTS : has
    USERS ||--o{ COMMENTS : authors
    USERS ||--o{ FRIENDSHIPS : friends
    CATEGORIES ||--o{ EXPENSES : categorizes
    CATEGORIES ||--o{ CATEGORIES : subcategory_of
    GROUPS ||--o{ ACTIVITY_LOGS : records
    USERS ||--o{ ACTIVITY_LOGS : performs

    USERS {
        int id PK
        string email
        string password_hash
        string first_name
        string last_name
        string default_currency
        string avatar_url
        boolean is_registered
        datetime created_at
        datetime updated_at
    }

    GROUPS {
        int id PK
        string name
        string group_type
        boolean simplify_debts
        string avatar_url
        string invite_code
        datetime created_at
        datetime updated_at
    }

    GROUP_MEMBERS {
        int id PK
        int group_id FK
        int user_id FK
        string role
        datetime joined_at
    }

    EXPENSES {
        int id PK
        int group_id FK
        int created_by_user_id FK
        string description
        text details
        decimal cost
        string currency_code
        date expense_date
        int category_id FK
        boolean is_payment
        boolean repeats
        string repeat_interval
        datetime deleted_at
        datetime created_at
        datetime updated_at
    }

    EXPENSE_USERS {
        int id PK
        int expense_id FK
        int user_id FK
        decimal paid_share
        decimal owed_share
        decimal net_balance
    }

    FRIENDSHIPS {
        int id PK
        int user_id_1 FK
        int user_id_2 FK
        string status
        datetime created_at
    }

    CATEGORIES {
        int id PK
        string name
        int parent_id FK
        string icon
    }

    COMMENTS {
        int id PK
        int expense_id FK
        int user_id FK
        text content
        datetime created_at
    }

    ACTIVITY_LOGS {
        int id PK
        int group_id FK
        int user_id FK
        string action_type
        string entity_type
        int entity_id
        text metadata_json
        datetime created_at
    }
```

---

## 2. Table Specifications & Constraints

### 2.1 `users`
Represents registered users or invited contacts.
- `id`: Auto-incrementing Primary Key.
- `email`: Unique string. Nullable for offline contact placeholders.
- `password_hash`: Bcrypt / Argon2 hash.
- `first_name`: First name (required).
- `last_name`: Last name (optional).
- `default_currency`: 3-character ISO currency code (default: `'USD'`).
- `avatar_url`: CDN URL or local asset path.
- `is_registered`: Boolean flag (true = full user; false = placeholder friend).

### 2.2 `groups`
Represents shared expense groups.
- `id`: Auto-incrementing Primary Key.
- `name`: Group title (e.g., "Apartment 4B", "Road Trip").
- `group_type`: Enum (`'home'`, `'trip'`, `'couple'`, `'other'`).
- `simplify_debts`: Boolean flag indicating whether to apply optimal debt simplification.
- `avatar_url`: Group icon URL.
- `invite_code`: Unique random URL slug for quick joining.

### 2.3 `group_members`
Junction table linking users to groups.
- `group_id`: Foreign key referencing `groups(id)` on delete cascade.
- `user_id`: Foreign key referencing `users(id)` on delete cascade.
- `role`: Enum (`'admin'`, `'member'`).
- `joined_at`: Timestamp.
- **Unique Constraint**: `(group_id, user_id)`.

### 2.4 `expenses`
The primary financial record.
- `id`: Auto-incrementing Primary Key.
- `group_id`: Foreign key referencing `groups(id)` (nullable for non-group 1-on-1 expenses).
- `created_by_user_id`: Foreign key referencing `users(id)`.
- `description`: Text title of the expense (e.g. "Trader Joe's", "Dinner").
- `details`: Extended notes or receipt transcription.
- `cost`: Total expense cost, `DECIMAL(12, 2) NOT NULL CHECK (cost > 0)`.
- `currency_code`: 3-letter ISO code (e.g., `'USD'`).
- `expense_date`: Date the transaction occurred.
- `category_id`: Foreign key referencing `categories(id)`.
- `is_payment`: Boolean flag. If `true`, this is a debt settlement rather than a bill.
- `repeats`: Boolean (true for recurring expenses).
- `repeat_interval`: Enum (`'never'`, `'weekly'`, `'fortnightly'`, `'monthly'`, `'yearly'`).
- `deleted_at`: Timestamp for soft deletion.

### 2.5 `expense_users`
Itemized ledger distribution for each participant in an expense.
- `id`: Auto-incrementing Primary Key.
- `expense_id`: Foreign key referencing `expenses(id)` on delete cascade.
- `user_id`: Foreign key referencing `users(id)`.
- `paid_share`: Amount this user paid upfront toward the total cost (`DECIMAL(12, 2)`).
- `owed_share`: Amount this user is obligated to contribute (`DECIMAL(12, 2)`).
- `net_balance`: Stored calculated delta: `paid_share - owed_share`.
- **Validation Rule**:
  $$\sum \text{paid\_share} = \text{expense.cost} \quad \text{and} \quad \sum \text{owed\_share} = \text{expense.cost}$$

### 2.6 `friendships`
Bilateral direct ledger relationship.
- `user_id_1`: Lower user ID.
- `user_id_2`: Higher user ID (guarantees canonical direction).
- `status`: Enum (`'active'`, `'pending'`, `'blocked'`).
- **Unique Constraint**: `(user_id_1, user_id_2)`.

### 2.7 `categories`
Hierarchical category tree (Food, Utilities, Transportation, Entertainment, etc.).
- `id`: Primary Key.
- `name`: Category label.
- `parent_id`: Self-referencing FK for subcategories.
- `icon`: Icon identifier.

---

## 3. High-Performance Indexing Strategy

To guarantee sub-millisecond query performance on large ledgers:
1. `CREATE INDEX idx_expenses_group_date ON expenses(group_id, expense_date DESC) WHERE deleted_at IS NULL;`
2. `CREATE INDEX idx_expense_users_user ON expense_users(user_id, expense_id);`
3. `CREATE INDEX idx_group_members_user ON group_members(user_id, group_id);`
4. `CREATE INDEX idx_friendships_lookup ON friendships(user_id_1, user_id_2);`
5. `CREATE INDEX idx_activity_group_date ON activity_logs(group_id, created_at DESC);`
