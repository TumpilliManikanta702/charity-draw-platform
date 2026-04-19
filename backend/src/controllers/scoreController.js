import pool from '../config/db.js';

export const addScore = async (req, res) => {
    try {
        const { score_value, date } = req.body;
        const user_id = req.user.id;

        if (!score_value || !date) {
            return res.status(400).json({ error: 'Score value and date are required' });
        }

        if (score_value < 1 || score_value > 45) {
            return res.status(400).json({ error: 'Score value must be between 1 and 45' });
        }

        // Check if date already exists for this user
        const existingScore = await pool.query('SELECT id FROM scores WHERE user_id = $1 AND date = $2', [user_id, date]);
        if (existingScore.rows.length > 0) {
            return res.status(400).json({ error: 'A score for this date already exists' });
        }

        // Insert new score
        const newScore = await pool.query(
            'INSERT INTO scores (user_id, score_value, date) VALUES ($1, $2, $3) RETURNING *',
            [user_id, score_value, date]
        );

        // Keep only latest 5 scores (based on date descending)
        const allScores = await pool.query('SELECT id FROM scores WHERE user_id = $1 ORDER BY date DESC', [user_id]);
        
        if (allScores.rows.length > 5) {
            const idsToDelete = allScores.rows.slice(5).map(row => row.id);
            await pool.query('DELETE FROM scores WHERE id = ANY($1::int[])', [idsToDelete]);
        }

        res.status(201).json(newScore.rows[0]);
    } catch (error) {
        console.error('Error adding score:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getMyScores = async (req, res) => {
    try {
        const user_id = req.user.id;
        // The requirements say "Display scores in reverse chronological order"
        const scores = await pool.query('SELECT * FROM scores WHERE user_id = $1 ORDER BY date DESC LIMIT 5', [user_id]);
        res.json(scores.rows);
    } catch (error) {
        console.error('Error fetching scores:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
