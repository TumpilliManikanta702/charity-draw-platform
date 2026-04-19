import pool from '../config/db.js';

export const getCharities = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM charities ORDER BY name ASC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const addCharity = async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name) return res.status(400).json({ error: 'Name is required' });

        const result = await pool.query(
            'INSERT INTO charities (name, description) VALUES ($1, $2) RETURNING *',
            [name, description]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateCharity = async (req, res) => {
     try {
         const { id } = req.params;
         const { name, description } = req.body;
         const result = await pool.query(
             'UPDATE charities SET name = $1, description = $2 WHERE id = $3 RETURNING *',
             [name, description, id]
         );
         if (result.rows.length === 0) return res.status(404).json({error: 'Charity not found'});
         res.json(result.rows[0]);
     } catch(error) {
         res.status(500).json({ error: 'Internal server error' });
     }
}

export const deleteCharity = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM charities WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({error: 'Charity not found'});
        res.json({ message: 'Charity deleted successfully' });
    } catch(error) {
        res.status(500).json({ error: 'Could not delete charity.' });
    }
}
