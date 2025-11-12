require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Initialize database table
async function initDB() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS notes (
                id BIGINT PRIMARY KEY,
                type VARCHAR(10) NOT NULL DEFAULT 'note',
                content TEXT,
                created_at TIMESTAMP WITH TIME ZONE NOT NULL,
                datetime TIMESTAMP WITH TIME ZONE NOT NULL,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Database table initialized successfully');
    } catch (err) {
        console.error('Error initializing database:', err);
    }
}

// Routes

// Get all notes
app.get('/api/notes', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM notes ORDER BY created_at DESC'
        );

        // Parse content field (it's stored as JSON string for todos)
        const notes = result.rows.map(note => ({
            id: parseInt(note.id),
            type: note.type,
            content: note.type === 'todo' ? JSON.parse(note.content || '[]') : note.content,
            createdAt: note.created_at,
            datetime: note.datetime
        }));

        res.json(notes);
    } catch (err) {
        console.error('Error fetching notes:', err);
        res.status(500).json({ error: 'Failed to fetch notes' });
    }
});

// Get a single note
app.get('/api/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM notes WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Note not found' });
        }

        const note = result.rows[0];
        res.json({
            id: parseInt(note.id),
            type: note.type,
            content: note.type === 'todo' ? JSON.parse(note.content || '[]') : note.content,
            createdAt: note.created_at,
            datetime: note.datetime
        });
    } catch (err) {
        console.error('Error fetching note:', err);
        res.status(500).json({ error: 'Failed to fetch note' });
    }
});

// Create a new note
app.post('/api/notes', async (req, res) => {
    try {
        const { id, type, content, createdAt, datetime } = req.body;

        // Convert content to string for storage
        const contentStr = type === 'todo' ? JSON.stringify(content) : content;

        const result = await pool.query(
            `INSERT INTO notes (id, type, content, created_at, datetime)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [id, type, contentStr, createdAt, datetime]
        );

        const note = result.rows[0];
        res.status(201).json({
            id: parseInt(note.id),
            type: note.type,
            content: note.type === 'todo' ? JSON.parse(note.content || '[]') : note.content,
            createdAt: note.created_at,
            datetime: note.datetime
        });
    } catch (err) {
        console.error('Error creating note:', err);
        res.status(500).json({ error: 'Failed to create note' });
    }
});

// Update a note
app.put('/api/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { type, content, datetime } = req.body;

        // Convert content to string for storage
        const contentStr = type === 'todo' ? JSON.stringify(content) : content;

        const result = await pool.query(
            `UPDATE notes
             SET content = $1, datetime = $2, updated_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING *`,
            [contentStr, datetime, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Note not found' });
        }

        const note = result.rows[0];
        res.json({
            id: parseInt(note.id),
            type: note.type,
            content: note.type === 'todo' ? JSON.parse(note.content || '[]') : note.content,
            createdAt: note.created_at,
            datetime: note.datetime
        });
    } catch (err) {
        console.error('Error updating note:', err);
        res.status(500).json({ error: 'Failed to update note' });
    }
});

// Delete a note
app.delete('/api/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM notes WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Note not found' });
        }

        res.json({ message: 'Note deleted successfully', id: parseInt(result.rows[0].id) });
    } catch (err) {
        console.error('Error deleting note:', err);
        res.status(500).json({ error: 'Failed to delete note' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Start server
app.listen(port, async () => {
    console.log(`Server running on http://localhost:${port}`);
    await initDB();
});
