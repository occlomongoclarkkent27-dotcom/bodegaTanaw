# BodegaTanaw – Activity 3 and 4 Setup Guide

This project is based on Clark's README/PROJECT requirements. The LockerLumina project is used only as a PHP/database structure reference.

## Activity 3 – Database

1. Start **Apache** and **MySQL** in XAMPP.
2. Open `http://localhost/phpmyadmin`.
3. Click **New** and create a database named exactly `clark_bodegatanaw` (collation `utf8mb4_general_ci` is fine).
4. Click the new database, choose **Import**, select this repository's `database.sql`, then click **Import/Go**.
5. Confirm these five tables exist: `users`, `bins`, `items`, `orders`, `order_lines`.
6. Open `users` and confirm the demo accounts are present.

**Important:** The SQL starts by dropping and recreating its five tables. Import only into your own database. Do not import it into a classmate's database.

### Demo accounts

| Role | Username | Password |
|---|---|---|
| Supervisor | `admin` | `admin@123` |
| Picker | `2026-0001` | `student@123` |
| Picker | `2026-0002` | `student@123` |
| Picker | `2026-0003` | `student@123` |
| Picker | `2026-0004` | `student@123` |
| Picker | `2026-0005` | `student@123` |

## Activity 4 – API files and exact locations

All paths below are relative to the repository root `it304-3c-lomongo-clark-kent/`.

| File | Paste/create location | Purpose |
|---|---|---|
| `_db.php` | `api/_db.php` | PDO connection, JSON helpers |
| `_auth.php` | `api/_auth.php` | Session login and role checks |
| `_rules.php` | `api/_rules.php` | Atomic pack/stock deduction rule |
| `auth.php` | `api/auth.php` | Login, logout, current user |
| `users.php` | `api/users.php` | Supervisor manages user accounts |
| `bins.php` | `api/bins.php` | Bin location CRUD |
| `items.php` | `api/items.php` | Item CRUD and stock fields |
| `orders.php` | `api/orders.php` | Order CRUD, assignment, start, pack |
| `order_lines.php` | `api/order_lines.php` | Order line CRUD and sorted pick list |
| `health.php` | `api/health.php` | Database connection check |
| `config.local.example.php` | `api/config.local.example.php` | Local database settings template |

These PHP files are included in this project ZIP. If you are pasting manually, open the named file in VS Code, replace its contents with the matching code file, and save.

### Configure the database connection

1. In VS Code, open `api/config.local.example.php`.
2. Make a copy in the same `api` folder.
3. Name the copy exactly `config.local.php` (remove `.example`).
4. Make sure the database name is `clark_bodegatanaw`.
5. For a normal XAMPP installation, use `root` as `db_user` and an empty string for `db_pass`, unless you changed your MySQL password.
6. Do not upload `config.local.php` to GitHub. It is already listed in `.gitignore`.

The API helper looks for the server's `../../config.php` first, then your local `api/config.local.php`.

### Start and check the API

1. Keep Apache and MySQL running.
2. Open this URL in your browser (adjust the folder name only if your htdocs folder has a different name):
   `http://localhost/it304-3c-lomongo-clark-kent/api/health.php`
3. Expected response: JSON containing `"api":"ok"` and `"db":"ok"`.
4. If the response says the database is unavailable, check the database name and credentials in `api/config.local.php`.

## Postman testing

Set the base URL to:

`http://localhost/it304-3c-lomongo-clark-kent/api`

For every request with a JSON body, choose **Body → raw → JSON**. Keep Postman's cookie jar enabled so the PHP session cookie from login is sent with later requests.

### 1. Login as supervisor

- Method: `POST`
- URL: `/auth.php?action=login`
- Body:

```json
{
  "username": "admin",
  "password": "admin@123"
}
```

Expected: `200 OK` and a user object with role `supervisor`.

### 2. Read the resources

- `GET /bins.php`
- `GET /items.php`
- `GET /orders.php`
- `GET /order_lines.php?order_id=1`

Expected: `200 OK`. Order lines are sorted by aisle, rack, and level.

### 3. Supervisor CRUD tests

Create a bin:

- `POST /bins.php`

```json
{ "aisle": "C", "rack": "01", "level": "01" }
```

Create an item (use a real `bin_id` from `GET /bins.php`):

- `POST /items.php`

```json
{
  "item_name": "Test Product",
  "description": "Postman test item",
  "quantity": 20,
  "bin_id": 1
}
```

Create an order (use a real picker user ID; the seeded picker `2026-0001` has ID `2`):

- `POST /orders.php`

```json
{
  "order_number": "BT-POSTMAN-01",
  "assigned_picker_id": 2
}
```

Add a line (use the returned order ID and a real item ID):

- `POST /order_lines.php`

```json
{
  "order_id": 4,
  "item_id": 1,
  "quantity": 2
}
```

The example order ID `4` assumes the three seeded orders still exist and no additional order has been created. Use the actual returned ID if it differs.

### 4. Test the PHP permission rule (should fail)

Log out, then log in as picker:

- `POST /auth.php?action=logout`
- `POST /auth.php?action=login`

```json
{
  "username": "2026-0001",
  "password": "student@123"
}
```

Now try:

- `POST /items.php` with a valid item JSON body.

Expected: `403 Forbidden`. Pickers cannot create or edit inventory.

### 5. Test the key feature – stock deduction

As picker `2026-0001`, use the seeded orders:

**PASS test – sufficient stock**

- `PUT /orders.php?id=1`
- Body:

```json
{ "action": "pack" }
```

Expected: `200 OK`. Order `BT-1001` is assigned to this picker and requires 5 Rice 5kg and 3 Cooking Oil 1L; the stock is sufficient. Check `items` in phpMyAdmin: those quantities should be reduced.

**FAIL test – insufficient stock**

- `PUT /orders.php?id=2`
- Body:

```json
{ "action": "pack" }
```

Expected: `409 Conflict`. Order `BT-1002` requires 99 Canned Sardines, but only 8 are available. The API must return an insufficient-stock error and deduct nothing.

**FAIL test – prevent duplicate deduction**

Send the PASS request for order `1` again.

Expected: `409 Conflict` because the order is already packed. Stock must not be deducted a second time.

**FAIL test – wrong picker**

Log in as `2026-0002`, then try to pack order `1`.

Expected: `403 Forbidden`, because order `1` belongs to picker `2026-0001`.

## Endpoint summary

| Endpoint | GET | POST | PUT | DELETE |
|---|---|---|---|---|
| `auth.php` | `?action=me` | login/logout | — | — |
| `users.php` | Supervisor sees users | Supervisor creates | Supervisor edits name/password `?id=` | Supervisor deletes picker `?id=` |
| `bins.php` | List bins | Supervisor creates | Supervisor edits `?id=` | Supervisor deletes `?id=` |
| `items.php` | List items | Supervisor creates | Supervisor edits `?id=` | Supervisor deletes `?id=` |
| `orders.php` | Supervisor sees all; picker sees assigned | Supervisor creates | Assign/start/cancel (supervisor); pack (assigned picker) | Supervisor deletes eligible orders |
| `order_lines.php` | List by `?order_id=` | Supervisor adds | Supervisor changes quantity `?id=` | Supervisor deletes `?id=` |

## Before submitting

- Import `database.sql` into `clark_bodegatanaw`.
- Verify `/api/health.php` returns database `ok`.
- Test both successful and failing Postman requests.
- Take screenshots of the `200`, `403`, and `409` responses and the changed stock values.
- Keep working on your `dev` branch and commit your changes there.
