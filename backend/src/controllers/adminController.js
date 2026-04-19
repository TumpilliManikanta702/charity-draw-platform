import pool from '../config/db.js';

export const getAllUsers = async (req, res) => {
    try {
        const users = await pool.query('SELECT id, email, role, charity_id, charity_percentage, created_at FROM users');
        res.json(users.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAllScores = async (req, res) => {
     try {
         const scores = await pool.query(`
            SELECT s.id, s.score_value, s.date, s.created_at, u.email 
            FROM scores s 
            JOIN users u ON s.user_id = u.id 
            ORDER BY s.created_at DESC
         `);
         res.json(scores.rows);
     } catch (error) {
         res.status(500).json({ error: 'Internal server error' });
     }
}

export const updateScore = async (req, res) => {
    try {
        const { id } = req.params;
        const { score_value, date } = req.body;
        const result = await pool.query(
            'UPDATE scores SET score_value = $1, date = $2 WHERE id = $3 RETURNING *',
            [score_value, date, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Score not found' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteScore = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM scores WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Score not found' });
        res.json({ message: 'Score deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
