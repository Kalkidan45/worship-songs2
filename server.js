const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || process.env.CPANEL_PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database setup - Vercel compatible
const dbPath = process.env.VERCEL ? '/tmp/songs.db' : 'songs.db';
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user'
  )`);

    // Category types table
    db.run(`CREATE TABLE IF NOT EXISTS category_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    // Categories table
    db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (type_id) REFERENCES category_types(id)
  )`);

    // Song categories junction table (many-to-many relationship)
    db.run(`CREATE TABLE IF NOT EXISTS song_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    song_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE(song_id, category_id)
  )`);

    // Songs table (simplified)
    db.run(`CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    // Create default admin user
    const adminPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
        ['admin', adminPassword, 'admin']);

    // Create default category types
    db.run(`INSERT OR IGNORE INTO category_types (name) VALUES ('rhythm')`);
    db.run(`INSERT OR IGNORE INTO category_types (name) VALUES ('key')`);
    db.run(`INSERT OR IGNORE INTO category_types (name) VALUES ('song_type')`);

    // Create default regular user
    const userPassword = bcrypt.hashSync('user123', 10);
    db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
        ['user', userPassword, 'user']);

    // Add some sample categories
    db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES ('Fast', 'rhythm')`);
    db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES ('Slow', 'rhythm')`);
    db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES ('C Major', 'key')`);
    db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES ('G Major', 'key')`);
    db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES ('Worship', 'song_type')`);
    db.run(`INSERT OR IGNORE INTO categories (name, type) VALUES ('Praise', 'song_type')`);
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.sendStatus(401);
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Admin middleware
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

// Routes
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err || !user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
        res.json({ token, role: user.role });
    });
});

// For local development
if (process.env.NODE_ENV !== 'production') {
    const server = app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
        console.log('SIGTERM received, shutting down gracefully');
        server.close(() => {
            console.log('Process terminated');
        });
    });
}

// Export for Vercel
module.exports = app;

// Category Types routes (Admin only)
app.get('/api/category-types', authenticateToken, (req, res) => {
    db.all('SELECT * FROM category_types ORDER BY name', (err, types) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(types);
    });
});

app.post('/api/category-types', authenticateToken, requireAdmin, (req, res) => {
    const { name } = req.body;

    db.run('INSERT INTO category_types (name) VALUES (?)', [name], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name });
    });
});

app.put('/api/category-types/:id', authenticateToken, requireAdmin, (req, res) => {
    const { name } = req.body;
    const { id } = req.params;

    db.run('UPDATE category_types SET name = ? WHERE id = ?', [name, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id, name });
    });
});

app.delete('/api/category-types/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM category_types WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Category type deleted' });
    });
});

// Category routes (Admin only)
app.get('/api/categories', authenticateToken, (req, res) => {
    const query = `
    SELECT c.*, ct.name as type_name 
    FROM categories c
    JOIN category_types ct ON c.type_id = ct.id
    ORDER BY ct.name, c.name
  `;

    db.all(query, (err, categories) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(categories);
    });
});

app.post('/api/categories', authenticateToken, requireAdmin, (req, res) => {
    const { name, type_id } = req.body;

    db.run('INSERT INTO categories (name, type_id) VALUES (?, ?)', [name, type_id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name, type_id });
    });
});

app.put('/api/categories/:id', authenticateToken, requireAdmin, (req, res) => {
    const { name, type_id } = req.body;
    const { id } = req.params;

    db.run('UPDATE categories SET name = ?, type_id = ? WHERE id = ?', [name, type_id, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id, name, type_id });
    });
});

app.delete('/api/categories/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM categories WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Category deleted' });
    });
});

// Song routes
app.get('/api/songs', (req, res) => {
    const query = `
    SELECT s.*, 
           r.name as rhythm, 
           k.name as key_name, 
           st.name as song_type
    FROM songs s
    LEFT JOIN categories r ON s.rhythm_id = r.id AND r.type = 'rhythm'
    LEFT JOIN categories k ON s.key_id = k.id AND k.type = 'key'
    LEFT JOIN categories st ON s.song_type_id = st.id AND st.type = 'song_type'
    ORDER BY s.title
  `;

    db.all(query, (err, songs) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(songs);
    });
});

app.get('/api/songs/:id/similar', (req, res) => {
    const { id } = req.params;

    const query = `
    SELECT s2.*, 
           r.name as rhythm, 
           k.name as key_name, 
           st.name as song_type
    FROM songs s1
    JOIN songs s2 ON (s1.rhythm_id = s2.rhythm_id OR s1.key_id = s2.key_id OR s1.song_type_id = s2.song_type_id)
    LEFT JOIN categories r ON s2.rhythm_id = r.id AND r.type = 'rhythm'
    LEFT JOIN categories k ON s2.key_id = k.id AND k.type = 'key'
    LEFT JOIN categories st ON s2.song_type_id = st.id AND st.type = 'song_type'
    WHERE s1.id = ? AND s2.id != ?
    ORDER BY s2.title
  `;

    db.all(query, [id, id], (err, songs) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(songs);
    });
});

app.post('/api/songs', authenticateToken, requireAdmin, (req, res) => {
    const { title, category_ids } = req.body;

    db.run('INSERT INTO songs (title) VALUES (?)', [title], function (err) {
        if (err) return res.status(500).json({ error: err.message });

        const songId = this.lastID;

        // Insert song categories
        if (category_ids && category_ids.length > 0) {
            const placeholders = category_ids.map(() => '(?, ?)').join(', ');
            const values = category_ids.flatMap(catId => [songId, catId]);

            db.run(`INSERT INTO song_categories (song_id, category_id) VALUES ${placeholders}`, values, (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ id: songId, title, category_ids });
            });
        } else {
            res.json({ id: songId, title, category_ids: [] });
        }
    });
});

app.put('/api/songs/:id', authenticateToken, requireAdmin, (req, res) => {
    const { title, category_ids } = req.body;
    const { id } = req.params;

    db.run('UPDATE songs SET title = ? WHERE id = ?', [title, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });

        // Delete existing categories
        db.run('DELETE FROM song_categories WHERE song_id = ?', [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });

            // Insert new categories
            if (category_ids && category_ids.length > 0) {
                const placeholders = category_ids.map(() => '(?, ?)').join(', ');
                const values = category_ids.flatMap(catId => [id, catId]);

                db.run(`INSERT INTO song_categories (song_id, category_id) VALUES ${placeholders}`, values, (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ id, title, category_ids });
                });
            } else {
                res.json({ id, title, category_ids: [] });
            }
        });
    });
});

app.delete('/api/songs/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;

    // Delete song categories first (due to foreign key constraint)
    db.run('DELETE FROM song_categories WHERE song_id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // Then delete the song
        db.run('DELETE FROM songs WHERE id = ?', [id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Song deleted' });
        });
    });
});