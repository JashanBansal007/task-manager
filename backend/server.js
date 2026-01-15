const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../frontend'));

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// MySQL Connection
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'bansal123',
    database: 'taskmanager'
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err.message);
        return;
    }
    console.log('✅ Connected to MySQL Database');
    createTables();
});

// Create Tables
function createTables() {
    const usersTable = `
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;

    const tasksTable = `
        CREATE TABLE IF NOT EXISTS tasks (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            category VARCHAR(50),
            priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
            status ENUM('Pending', 'In Progress', 'Completed') DEFAULT 'Pending',
            due_date DATE,
            due_time TIME,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `;

    db.query(usersTable, (err) => {
        if (err) console.log('Error creating users table:', err.message);
        else console.log('✅ Users table ready');
    });

    db.query(tasksTable, (err) => {
        if (err) console.log('Error creating tasks table:', err.message);
        else console.log('✅ Tasks table ready');
    });
}

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// ============ AUTH ROUTES ============

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user exists
        db.query('SELECT id FROM users WHERE email = ?', [email], async (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }

            if (results.length > 0) {
                return res.status(400).json({ message: 'Email already registered' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user
            db.query(
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                [name, email, hashedPassword],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({ message: 'Error creating user' });
                    }

                    const token = jwt.sign(
                        { id: result.insertId, email, name },
                        JWT_SECRET,
                        { expiresIn: '7d' }
                    );

                    res.status(201).json({
                        message: 'Registration successful',
                        token,
                        user: { id: result.insertId, name, email }
                    });
                }
            );
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = results[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });
    });
});

// Get Profile
app.get('/api/auth/profile', authenticateToken, (req, res) => {
    db.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(results[0]);
    });
});

// ============ TASK ROUTES ============

// Get all tasks
app.get('/api/tasks', authenticateToken, (req, res) => {
    const { status, priority, category, search, sort } = req.query;
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    let params = [req.user.id];

    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }

    if (priority) {
        query += ' AND priority = ?';
        params.push(priority);
    }

    if (category) {
        query += ' AND category = ?';
        params.push(category);
    }

    if (search) {
        query += ' AND (title LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    // Sorting - Default: High priority first, then by earliest due date/time
    if (sort === 'dueDate') {
        query += ' ORDER BY due_date ASC, due_time ASC';
    } else if (sort === 'priority') {
        query += ' ORDER BY FIELD(priority, "High", "Medium", "Low")';
    } else if (sort === 'status') {
        query += ' ORDER BY FIELD(status, "Pending", "In Progress", "Completed")';
    } else {
        query += ' ORDER BY FIELD(priority, "High", "Medium", "Low"), due_date ASC, due_time ASC, created_at DESC';
    }

    db.query(query, params, (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error fetching tasks' });
        }
        res.json(results);
    });
});

// Get task stats
app.get('/api/tasks/stats', authenticateToken, (req, res) => {
    const queries = {
        total: 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ?',
        pending: 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = "Pending"',
        inProgress: 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = "In Progress"',
        completed: 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = "Completed"',
        highPriority: 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND priority = "High" AND status != "Completed"',
        overdue: 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND due_date < CURDATE() AND status != "Completed"'
    };

    const stats = {};
    let completed = 0;

    Object.entries(queries).forEach(([key, query]) => {
        db.query(query, [req.user.id], (err, results) => {
            if (!err) {
                stats[key] = results[0].count;
            }
            completed++;
            if (completed === Object.keys(queries).length) {
                res.json(stats);
            }
        });
    });
});

// Get categories
app.get('/api/tasks/categories', authenticateToken, (req, res) => {
    db.query(
        'SELECT DISTINCT category FROM tasks WHERE user_id = ? AND category IS NOT NULL AND category != ""',
        [req.user.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Error fetching categories' });
            }
            res.json(results.map(r => r.category));
        }
    );
});

// Get single task
app.get('/api/tasks/:id', authenticateToken, (req, res) => {
    db.query(
        'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Error fetching task' });
            }
            if (results.length === 0) {
                return res.status(404).json({ message: 'Task not found' });
            }
            res.json(results[0]);
        }
    );
});

// Create task
app.post('/api/tasks', authenticateToken, (req, res) => {
    const { title, description, category, priority, status, dueDate, dueTime } = req.body;

    if (!title) {
        return res.status(400).json({ message: 'Title is required' });
    }

    db.query(
        'INSERT INTO tasks (user_id, title, description, category, priority, status, due_date, due_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [req.user.id, title, description || null, category || null, priority || 'Medium', status || 'Pending', dueDate || null, dueTime || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Error creating task' });
            }
            res.status(201).json({
                message: 'Task created successfully',
                taskId: result.insertId
            });
        }
    );
});

// Update task
app.put('/api/tasks/:id', authenticateToken, (req, res) => {
    const { title, description, category, priority, status, dueDate, dueTime } = req.body;

    db.query(
        'UPDATE tasks SET title = ?, description = ?, category = ?, priority = ?, status = ?, due_date = ?, due_time = ? WHERE id = ? AND user_id = ?',
        [title, description, category, priority, status, dueDate || null, dueTime || null, req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Error updating task' });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Task not found' });
            }
            res.json({ message: 'Task updated successfully' });
        }
    );
});

// Delete task
app.delete('/api/tasks/:id', authenticateToken, (req, res) => {
    db.query(
        'DELETE FROM tasks WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Error deleting task' });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Task not found' });
            }
            res.json({ message: 'Task deleted successfully' });
        }
    );
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
