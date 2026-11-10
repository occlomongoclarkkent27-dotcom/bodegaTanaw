#BodegaTanaw: Warehouse Pick Lists



#Developer: Clark Kent Lomongo (BSIT-3C)

The problem in my own words

Warehouse workers in a grocery distribution center currently use printed orders when collecting items, which makes picking slower because they have to walk back and forth between different aisles. Stock records can also become inaccurate when item quantities are not deducted immediately or are updated late. BodegaTanaw will organize orders into sorted pick lists based on bin locations and update inventory only when an order is marked as packed.

Roles
Role	What they can do
Warehouse Supervisor	Manage items, bin locations, orders, and order lines. Assign orders to pickers and monitor order status and inventory.
Picker	View assigned orders, access sorted pick lists, mark picked items, and mark orders as packed. Cannot directly edit inventory or manage items and bins.
Resources (my database tables)
Resource	Fields
Users	id, name, username, password, role
Items	id, item_name, description, quantity, bin_id
Bin Locations	id, aisle, rack, level
Orders	id, order_number, assigned_picker_id, status, created_at
Order Lines	id, order_id, item_id, quantity
Key feature

BodegaTanaw generates a pick list for every order and automatically sorts the items according to their bin locations (aisle, rack, and level), helping pickers collect products more efficiently. Stock quantities are deducted only when the picker marks the order as packed. This must be checked in PHP because users could bypass React or send requests directly to the API, so the server must verify the user's role, order assignment, order status, and available stock before updating inventory.

Rules (who can do what)
Only the Warehouse Supervisor can create, edit, and delete items and bin locations.
Only the Warehouse Supervisor can create orders, manage order lines, and assign orders to pickers.
Pickers can only view and process orders assigned to their own accounts.
Pickers cannot directly change item quantities or edit inventory records.
Stock is deducted only when an assigned picker successfully marks an order as packed.
The PHP API must verify user roles and permissions before allowing any protected action.
An order cannot be packed if there is insufficient stock for its required items.
Once an order has been packed, its stock deduction must not be repeated.