-- BodegaTanaw database: warehouse pick-list system
-- Import this file into your OWN database: clark_bodegatanaw
-- Demo passwords: admin = admin@123; pickers = student@123
-- Passwords are stored as PHP bcrypt hashes, never plain text.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS order_lines;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS bins;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(30) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('supervisor','picker') NOT NULL DEFAULT 'picker',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  aisle VARCHAR(20) NOT NULL,
  rack VARCHAR(20) NOT NULL,
  level VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bin_location (aisle, rack, level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 0,
  bin_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_bin FOREIGN KEY (bin_id) REFERENCES bins(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_items_bin (bin_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(30) NOT NULL UNIQUE,
  assigned_picker_id INT NULL,
  status ENUM('pending','picking','packed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  packed_at DATETIME NULL,
  CONSTRAINT fk_orders_picker FOREIGN KEY (assigned_picker_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_orders_picker_status (assigned_picker_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE order_lines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  CONSTRAINT fk_lines_order FOREIGN KEY (order_id) REFERENCES orders(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_lines_item FOREIGN KEY (item_id) REFERENCES items(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  UNIQUE KEY uq_order_item (order_id, item_id),
  INDEX idx_lines_item (item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Demo accounts. Password hashes are the known LockerLumina demo hashes:
-- admin@123 for admin; student@123 for picker accounts.
INSERT INTO users (name, username, password_hash, role) VALUES
('Warehouse Supervisor', 'admin', '$2y$10$tH1TWZ7BibREzQlywctVf.6RkdZWlo/KYH4l/DQhrLmXL.7Dtp8g2', 'supervisor'),
('Clark Picker', '2026-0001', '$2y$10$kZ/lvunPLtH4mKiF.ZN7nOJg7PPAoHSoyEwhYEWbFGjfdHpic1bjK', 'picker'),
('Bryan Picker', '2026-0002', '$2y$10$kZ/lvunPLtH4mKiF.ZN7nOJg7PPAoHSoyEwhYEWbFGjfdHpic1bjK', 'picker'),
('Sharon Picker', '2026-0003', '$2y$10$kZ/lvunPLtH4mKiF.ZN7nOJg7PPAoHSoyEwhYEWbFGjfdHpic1bjK', 'picker'),
('Aerhon Picker', '2026-0004', '$2y$10$kZ/lvunPLtH4mKiF.ZN7nOJg7PPAoHSoyEwhYEWbFGjfdHpic1bjK', 'picker'),
('Shaira Picker', '2026-0005', '$2y$10$kZ/lvunPLtH4mKiF.ZN7nOJg7PPAoHSoyEwhYEWbFGjfdHpic1bjK', 'picker');

INSERT INTO bins (aisle, rack, level) VALUES
('A','01','01'), ('A','01','02'), ('A','02','01'),
('B','01','01'), ('B','02','01');

INSERT INTO items (item_name, description, quantity, bin_id) VALUES
('Rice 5kg', 'Premium rice sack', 50, 1),
('Cooking Oil 1L', 'Bottled cooking oil', 30, 2),
('Canned Sardines', '155g canned sardines', 8, 4),
('Instant Noodles', 'Pack of instant noodles', 100, 3),
('Laundry Detergent', 'Powder detergent 1kg', 25, 5);

-- Order 1: PASS scenario. Picker 2026-0001 can pack it (stock is sufficient).
-- Order 2: FAIL scenario. Requires 99 cans, but only 8 are available.
INSERT INTO orders (order_number, assigned_picker_id, status) VALUES
('BT-1001', 2, 'picking'),
('BT-1002', 2, 'picking'),
('BT-1003', 3, 'pending');

INSERT INTO order_lines (order_id, item_id, quantity) VALUES
(1, 1, 5), (1, 2, 3),
(2, 3, 99),
(3, 4, 10);
