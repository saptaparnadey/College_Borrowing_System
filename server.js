const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'college_borrowing_db',
    waitForConnections: true,
    connectionLimit: 10
});

app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ connected: true });
    } catch (error) {
        res.status(500).json({ connected: false, error: error.message });
    }
});

app.get('/api/data', async (req, res) => {
    try {
        const [items] = await pool.query('SELECT * FROM v_shelf_inventory ORDER BY shelf_row ASC, item_id ASC');
        const [categories] = await pool.query('SELECT * FROM categories ORDER BY category_id ASC');
        const [departments] = await pool.query('SELECT * FROM departments ORDER BY department_id ASC');
        const [borrowers] = await pool.query(
            'SELECT b.*, d.department_name FROM borrowers b JOIN departments d ON b.department_id = d.department_id ORDER BY b.borrower_id DESC'
        );
        const [records] = await pool.query('SELECT * FROM v_borrowing_history');
        const [penalties] = await pool.query(
            'SELECT p.*, i.item_name, i.asset_tag, b.full_name, b.college_code FROM penalties p JOIN borrowing_records br ON p.borrow_id = br.borrow_id JOIN items i ON br.item_id = i.item_id JOIN borrowers b ON br.borrower_id = b.borrower_id ORDER BY p.penalty_id DESC'
        );
        const [maintenance] = await pool.query(
            'SELECT m.*, i.item_name, i.asset_tag FROM maintenance_logs m JOIN items i ON m.item_id = i.item_id ORDER BY m.maintenance_id DESC'
        );

        res.json({
            items,
            categories,
            departments,
            borrowers,
            records,
            penalties,
            maintenance
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/items', async (req, res) => {
    const { asset_tag, item_name, category_id, shelf_row, item_condition } = req.body;
    if (!asset_tag || !item_name || !category_id || !shelf_row) {
        return res.status(400).json({ error: 'All item fields are required' });
    }
    try {
        await pool.query(
            'INSERT INTO items (asset_tag, item_name, category_id, shelf_row, item_condition, status) VALUES (?, ?, ?, ?, ?, ?)',
            [asset_tag.trim(), item_name.trim(), Number(category_id), Number(shelf_row), item_condition || 'Good', 'Available']
        );
        res.json({ message: 'Item added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/borrowers', async (req, res) => {
    const { college_code, full_name, email, phone, borrower_type, department_id } = req.body;
    if (!college_code || !full_name || !email || !phone || !borrower_type || !department_id) {
        return res.status(400).json({ error: 'All borrower fields are required' });
    }
    try {
        await pool.query(
            'INSERT INTO borrowers (college_code, full_name, email, phone, borrower_type, department_id) VALUES (?, ?, ?, ?, ?, ?)',
            [college_code.trim(), full_name.trim(), email.trim(), phone.trim(), borrower_type, Number(department_id)]
        );
        res.json({ message: 'Borrower registered successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/borrow', async (req, res) => {
    const { item_id, borrower_id, issue_date, expected_return_date } = req.body;
    if (!item_id || !borrower_id || !issue_date || !expected_return_date) {
        return res.status(400).json({ error: 'Missing borrow details' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [itemRows] = await conn.query('SELECT status FROM items WHERE item_id = ? FOR UPDATE', [Number(item_id)]);
        if (itemRows.length === 0 || itemRows[0].status !== 'Available') {
            await conn.rollback();
            return res.status(400).json({ error: 'Item is not available for borrowing' });
        }

        await conn.query(
            'INSERT INTO borrowing_records (item_id, borrower_id, issue_date, expected_return_date, record_status) VALUES (?, ?, ?, ?, ?)',
            [Number(item_id), Number(borrower_id), issue_date, expected_return_date, 'Active']
        );
        await conn.query('UPDATE items SET status = ? WHERE item_id = ?', ['Borrowed', Number(item_id)]);
        await conn.commit();
        res.json({ message: 'Item borrowed successfully' });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        conn.release();
    }
});

app.post('/api/return/:borrowId', async (req, res) => {
    const borrowId = Number(req.params.borrowId);
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [rows] = await conn.query(
            'SELECT br.*, c.late_fee_per_day FROM borrowing_records br JOIN items i ON br.item_id = i.item_id JOIN categories c ON i.category_id = c.category_id WHERE br.borrow_id = ? FOR UPDATE',
            [borrowId]
        );
        if (rows.length === 0 || rows[0].record_status === 'Returned') {
            await conn.rollback();
            return res.status(400).json({ error: 'Borrow record not found or already returned' });
        }

        const record = rows[0];
        await conn.query(
            'UPDATE borrowing_records SET actual_return_date = CURDATE(), record_status = ? WHERE borrow_id = ?',
            ['Returned', borrowId]
        );
        await conn.query('UPDATE items SET status = ? WHERE item_id = ?', ['Available', record.item_id]);

        const [lateRows] = await conn.query(
            'SELECT GREATEST(DATEDIFF(CURDATE(), ?), 0) AS days_late',
            [record.expected_return_date]
        );
        const daysLate = Number(lateRows[0].days_late);

        if (daysLate > 0) {
            const penaltyAmount = daysLate * Number(record.late_fee_per_day);
            await conn.query(
                'INSERT INTO penalties (borrow_id, days_late, penalty_amount, payment_status) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE days_late = VALUES(days_late), penalty_amount = VALUES(penalty_amount)',
                [borrowId, daysLate, penaltyAmount, 'Unpaid']
            );
        }

        await conn.commit();
        res.json({ message: daysLate > 0 ? `Returned ${daysLate} day(s) late` : 'Returned on time' });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        conn.release();
    }
});

app.post('/api/penalties/:penaltyId/pay', async (req, res) => {
    const penaltyId = Number(req.params.penaltyId);
    try {
        await pool.query('UPDATE penalties SET payment_status = ? WHERE penalty_id = ?', ['Paid', penaltyId]);
        res.json({ message: 'Penalty marked as paid' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/maintenance', async (req, res) => {
    const { item_id, issue_note } = req.body;
    if (!item_id || !issue_note) {
        return res.status(400).json({ error: 'Item and issue note are required' });
    }
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [itemRows] = await conn.query('SELECT status FROM items WHERE item_id = ? FOR UPDATE', [Number(item_id)]);
        if (itemRows.length === 0 || itemRows[0].status !== 'Available') {
            await conn.rollback();
            return res.status(400).json({ error: 'Only available items can be moved to maintenance' });
        }
        await conn.query(
            'INSERT INTO maintenance_logs (item_id, issue_note, start_date, maintenance_status) VALUES (?, ?, CURDATE(), ?)',
            [Number(item_id), issue_note.trim(), 'In Progress']
        );
        await conn.query('UPDATE items SET status = ? WHERE item_id = ?', ['Under Maintenance', Number(item_id)]);
        await conn.commit();
        res.json({ message: 'Item sent to maintenance' });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        conn.release();
    }
});

app.post('/api/maintenance/:maintenanceId/complete', async (req, res) => {
    const maintenanceId = Number(req.params.maintenanceId);
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [rows] = await conn.query('SELECT * FROM maintenance_logs WHERE maintenance_id = ? FOR UPDATE', [maintenanceId]);
        if (rows.length === 0 || rows[0].maintenance_status === 'Completed') {
            await conn.rollback();
            return res.status(400).json({ error: 'Maintenance log not found or already completed' });
        }
        await conn.query(
            'UPDATE maintenance_logs SET end_date = CURDATE(), maintenance_status = ? WHERE maintenance_id = ?',
            ['Completed', maintenanceId]
        );
        await conn.query('UPDATE items SET status = ? WHERE item_id = ?', ['Available', rows[0].item_id]);
        await conn.commit();
        res.json({ message: 'Maintenance completed' });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        conn.release();
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
