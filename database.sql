DROP DATABASE IF EXISTS college_borrowing_db;
CREATE DATABASE college_borrowing_db;
USE college_borrowing_db;

CREATE TABLE departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    building_name VARCHAR(100) NOT NULL
);

CREATE TABLE borrowers (
    borrower_id INT AUTO_INCREMENT PRIMARY KEY,
    college_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    borrower_type ENUM('Student', 'Staff') NOT NULL,
    department_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_borrower_department FOREIGN KEY (department_id)
        REFERENCES departments(department_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(60) NOT NULL UNIQUE,
    max_days INT NOT NULL CHECK (max_days > 0),
    late_fee_per_day DECIMAL(8, 2) NOT NULL CHECK (late_fee_per_day >= 0),
    color_tag VARCHAR(20) NOT NULL
);

CREATE TABLE items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    asset_tag VARCHAR(30) NOT NULL UNIQUE,
    item_name VARCHAR(120) NOT NULL,
    category_id INT NOT NULL,
    shelf_row INT NOT NULL CHECK (shelf_row > 0),
    item_condition ENUM('New', 'Good', 'Fair', 'Damaged') NOT NULL DEFAULT 'Good',
    status ENUM('Available', 'Borrowed', 'Under Maintenance') NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_item_category FOREIGN KEY (category_id)
        REFERENCES categories(category_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE borrowing_records (
    borrow_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    borrower_id INT NOT NULL,
    issue_date DATE NOT NULL,
    expected_return_date DATE NOT NULL,
    actual_return_date DATE NULL,
    record_status ENUM('Active', 'Returned', 'Overdue') NOT NULL DEFAULT 'Active',
    CONSTRAINT chk_return_dates CHECK (expected_return_date >= issue_date),
    CONSTRAINT fk_borrow_item FOREIGN KEY (item_id)
        REFERENCES items(item_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_borrow_borrower FOREIGN KEY (borrower_id)
        REFERENCES borrowers(borrower_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE penalties (
    penalty_id INT AUTO_INCREMENT PRIMARY KEY,
    borrow_id INT NOT NULL UNIQUE,
    days_late INT NOT NULL CHECK (days_late >= 0),
    penalty_amount DECIMAL(8, 2) NOT NULL CHECK (penalty_amount >= 0),
    payment_status ENUM('Unpaid', 'Paid') NOT NULL DEFAULT 'Unpaid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_penalty_borrow FOREIGN KEY (borrow_id)
        REFERENCES borrowing_records(borrow_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE TABLE maintenance_logs (
    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    issue_note VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    maintenance_status ENUM('In Progress', 'Completed') NOT NULL DEFAULT 'In Progress',
    CONSTRAINT fk_maintenance_item FOREIGN KEY (item_id)
        REFERENCES items(item_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

INSERT INTO departments (department_name, building_name) VALUES
('Computer Science', 'Turing Block'),
('Electronics Engineering', 'Tesla Wing'),
('Mechanical Engineering', 'Newton Hall'),
('Physical Education', 'Campus Sports Complex'),
('Central Library', 'Knowledge Center');

INSERT INTO borrowers (college_code, full_name, email, phone, borrower_type, department_id) VALUES
('STU-2026-01', 'Aarav Sharma', 'aarav.sharma@college.edu', '9876543210', 'Student', 1),
('STU-2026-02', 'Meera Nair', 'meera.nair@college.edu', '9876543211', 'Student', 2),
('STU-2026-03', 'Rohan Verma', 'rohan.verma@college.edu', '9876543212', 'Student', 3),
('STF-2026-01', 'Prof. Kavita Rao', 'kavita.rao@college.edu', '9876543213', 'Staff', 1),
('STF-2026-02', 'Coach Vikram Singh', 'vikram.singh@college.edu', '9876543214', 'Staff', 4);

INSERT INTO categories (category_name, max_days, late_fee_per_day, color_tag) VALUES
('Chargers', 3, 20.00, '#f59e0b'),
('Laptops', 7, 100.00, '#6366f1'),
('Bicycles', 2, 50.00, '#10b981'),
('Sports Equipment', 3, 30.00, '#ef4444'),
('Books', 14, 10.00, '#0ea5e9'),
('Projectors', 2, 120.00, '#8b5cf6');

INSERT INTO items (asset_tag, item_name, category_id, shelf_row, item_condition, status) VALUES
('CHG-001', 'Anker 65W USB-C Charger', 1, 1, 'New', 'Available'),
('CHG-002', 'Apple MagSafe 96W Adapter', 1, 1, 'Good', 'Borrowed'),
('LAP-001', 'Dell Latitude 5440', 2, 1, 'New', 'Available'),
('LAP-002', 'Lenovo ThinkPad E14', 2, 1, 'Good', 'Borrowed'),
('BIC-001', 'Firefox Road Runner Bike', 3, 2, 'Good', 'Available'),
('BIC-002', 'Hero Sprint Pro Bicycle', 3, 2, 'Fair', 'Under Maintenance'),
('SPT-001', 'Yonex Badminton Kit', 4, 2, 'Good', 'Available'),
('SPT-002', 'Spalding Basketball', 4, 2, 'Good', 'Available'),
('BOK-001', 'Database System Concepts', 5, 3, 'New', 'Available'),
('BOK-002', 'Clean Code Handbook', 5, 3, 'Good', 'Available'),
('PRJ-001', 'Epson Portable HD Projector', 6, 3, 'New', 'Available'),
('PRJ-002', 'BenQ Classroom Projector', 6, 3, 'Good', 'Borrowed');

INSERT INTO borrowing_records (item_id, borrower_id, issue_date, expected_return_date, actual_return_date, record_status) VALUES
(2, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 1 DAY), NULL, 'Active'),
(4, 2, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), NULL, 'Overdue'),
(12, 4, DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 1 DAY), NULL, 'Active'),
(10, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Returned'),
(7, 5, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_SUB(CURDATE(), INTERVAL 9 DAY), DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'Returned');

INSERT INTO penalties (borrow_id, days_late, penalty_amount, payment_status) VALUES
(4, 3, 30.00, 'Unpaid'),
(2, 3, 300.00, 'Unpaid');

INSERT INTO maintenance_logs (item_id, issue_note, start_date, end_date, maintenance_status) VALUES
(6, 'Rear brake cable replacement and tire inflation', DATE_SUB(CURDATE(), INTERVAL 4 DAY), NULL, 'In Progress');

CREATE VIEW v_shelf_inventory AS
SELECT
    i.item_id,
    i.asset_tag,
    i.item_name,
    i.shelf_row,
    i.item_condition,
    i.status,
    c.category_id,
    c.category_name,
    c.max_days,
    c.late_fee_per_day,
    c.color_tag
FROM items i
JOIN categories c ON i.category_id = c.category_id;

CREATE VIEW v_borrowing_history AS
SELECT
    br.borrow_id,
    i.item_id,
    i.asset_tag,
    i.item_name,
    c.category_name,
    b.borrower_id,
    b.college_code,
    b.full_name,
    b.borrower_type,
    d.department_name,
    br.issue_date,
    br.expected_return_date,
    br.actual_return_date,
    br.record_status,
    COALESCE(p.penalty_amount, 0.00) AS penalty_amount,
    COALESCE(p.payment_status, 'None') AS payment_status
FROM borrowing_records br
JOIN items i ON br.item_id = i.item_id
JOIN categories c ON i.category_id = c.category_id
JOIN borrowers b ON br.borrower_id = b.borrower_id
JOIN departments d ON b.department_id = d.department_id
LEFT JOIN penalties p ON br.borrow_id = p.borrow_id
ORDER BY br.borrow_id DESC;
