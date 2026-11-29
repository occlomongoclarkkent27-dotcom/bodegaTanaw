# BodegaTanaw: Warehouse Pick Lists
**Developer:** Clark Kent Lomongo (BSIT-3C)

### The problem in my own words
Warehouse workers in a grocery distribution center currently use printed orders when collecting products. This makes the picking process slower because workers need to walk back and forth between different aisles to find items. Stock records can also become inaccurate when inventory deductions are delayed. BodegaTanaw will solve these problems by creating organized pick lists based on bin locations and updating stock only when an order is marked as packed.

### Roles
| Role               | What they can do |
|--------------------|------------------|
| Warehouse Supervisor | Manage items, bin locations, orders, and order lines. Assign orders to pickers and monitor order status and inventory.|
|  Picker             | View assigned orders, access sorted pick lists, mark items as picked, and mark orders as packed. Cannot directly edit stock or manage items and bins.|


### Resources (my database tables)

| Resource           | Fields                                         |
|--------------------|------------------------------------------------|
| Users              | id, name, username, password, role             |
| Items	             | id, item_name, description, quantity, bin_id   |
| Bin                | Locations	id, aisle, rack, level            |
| Orders             | id, order_number, assigned_picker_id, status, created_at |
| Order Lines        | id, order_id, item_id, quantity                |

### Key feature

BodegaTanaw generates a pick list for each order and sorts the items according to their bin locations (aisle, rack, and level), making it easier for pickers to collect products. Stock quantities are deducted only when the picker marks the order as packed. This process must be checked in PHP because users can bypass React and send requests directly to the API. The PHP backend must verify the user's role, order assignment, order status, and available stock before allowing inventory deductions.

### Rules (who can do what)

- Only the Warehouse Supervisor can create, edit, and delete items and bin locations.

- Only the Warehouse Supervisor can create orders, manage order lines, and assign orders to pickers.

- Pickers can only view and process orders assigned to their accounts.
- Pickers cannot directly change item quantities or edit inventory records.

- Stock is deducted only when an assigned picker successfully marks an order as packed.

- The PHP API must check user roles and permissions before allowing protected actions.

- An order cannot be packed if there is insufficient stock for its required items.

- Stock deductions must not be repeated when an order has already been packed.

## Activity 3 and 4 implementation

- Database schema and demo records: [`database.sql`](database.sql)
- Setup and Postman instructions: [`ACTIVITY-3-4-GUIDE.md`](ACTIVITY-3-4-GUIDE.md)
- PHP API helpers: `api/_db.php`, `api/_auth.php`, `api/_rules.php`
- API endpoints: `api/auth.php`, `api/users.php`, `api/bins.php`, `api/items.php`, `api/orders.php`, `api/order_lines.php`

Use your own local database name, `clark_bodegatanaw`, in `api/config.local.php`.
