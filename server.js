const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' })); 
app.use(express.static(path.join(__dirname))); 

const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error("Database connection error:", err.message);
    else console.log("Connected to SQLite database.");
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price INTEGER,
        stock INTEGER,
        img TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cart_data TEXT,
        total_price INTEGER,
        customer_name TEXT,
        customer_phone TEXT,
        customer_address TEXT,
        date TEXT,
        status TEXT DEFAULT 'pending'
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS ads_config (
        id INTEGER PRIMARY KEY,
        config_data TEXT
    )`);

    db.get('SELECT * FROM ads_config WHERE id = 1', (err, row) => {
        if (!row) {
            const defaultAds = {
                banner: { img: '', link: '', clicks: 0 },
                sidebar: { img: '', link: '', clicks: 0 },
                popup: { img: '', link: '', clicks: 0 },
                profitPerClick: 5
            };
            db.run(`INSERT INTO ads_config (id, config_data) VALUES (1, ?)`, [JSON.stringify(defaultAds)]);
        }
    });
});

app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products', (req, res) => {
    const { name, price, stock, img } = req.body;
    db.run(`INSERT INTO products (name, price, stock, img) VALUES (?, ?, ?, ?)`,
        [name, price, stock, img], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, name, price, stock, img });
    });
});

app.put('/api/products/:id', (req, res) => {
    const { name, price, stock, img } = req.body;
    db.run(`UPDATE products SET name = ?, price = ?, stock = ?, img = ? WHERE id = ?`,
        [name, price, stock, img, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ updated: this.changes });
    });
});

app.delete('/api/products/:id', (req, res) => {
    db.run(`DELETE FROM products WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

app.post('/api/orders', (req, res) => {
    const { cart_data, total_price, customer_name, customer_phone, customer_address } = req.body;
    const date = new Date().toISOString();
    const cart = JSON.parse(cart_data);
    
    // Deduct stock
    cart.forEach(item => {
        db.run(`UPDATE products SET stock = stock - ? WHERE id = ?`, [item.quantity, item.id]);
    });

    db.run(`INSERT INTO orders (cart_data, total_price, customer_name, customer_phone, customer_address, date, status) 
            VALUES (?, ?, ?, ?, ?, ?, 'pending')`, 
            [cart_data, total_price, customer_name, customer_phone, customer_address, date], 
            function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, success: true });
    });
});

app.get('/api/orders', (req, res) => {
    db.all("SELECT * FROM orders ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/orders/phone/:phone', (req, res) => {
    db.all("SELECT * FROM orders WHERE customer_phone = ? AND status = 'pending' ORDER BY id DESC", [req.params.phone], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.delete('/api/orders/cancel/:id', (req, res) => {
    db.get(`SELECT cart_data FROM orders WHERE id = ? AND status = 'pending'`, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "Order not found or already shipped" });
        
        try {
            const cart = JSON.parse(row.cart_data);
            cart.forEach(item => {
                db.run(`UPDATE products SET stock = stock + ? WHERE id = ?`, [item.quantity, item.id]);
            });
            db.run(`DELETE FROM orders WHERE id = ?`, req.params.id, function(e) {
                if (e) return res.status(500).json({ error: e.message });
                res.json({ deleted: this.changes });
            });
        } catch(e) {
            res.status(500).json({ error: "Data corrupted" });
        }
    });
});

app.put('/api/orders/:id/shipped', (req, res) => {
    db.run(`UPDATE orders SET status = 'shipped' WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ updated: this.changes });
    });
});

app.delete('/api/orders/:id', (req, res) => {
    db.run(`DELETE FROM orders WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

app.get('/api/ads', (req, res) => {
    db.get("SELECT config_data FROM ads_config WHERE id = 1", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(JSON.parse(row.config_data));
    });
});

app.post('/api/ads', (req, res) => {
    const config_data = JSON.stringify(req.body);
    db.run("UPDATE ads_config SET config_data = ? WHERE id = 1", [config_data], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
