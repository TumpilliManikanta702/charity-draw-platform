import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const register = async (req, res) => {
    try {
        const { email, password, charity_id, charity_percentage } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Check if user exists
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const newUser = await pool.query(
            'INSERT INTO users (email, password, charity_id, charity_percentage) VALUES ($1, $2, $3, $4) RETURNING id, email, role, charity_id, charity_percentage',
            [email, password_hash, charity_id || null, charity_percentage || 10]
        );

        // Add mocked subscription
        await pool.query('INSERT INTO subscriptions (user_id, status) VALUES ($1, $2)', [newUser.rows[0].id, 'active']);

        const token = jwt.sign(
            { id: newUser.rows[0].id, email: newUser.rows[0].email, role: newUser.rows[0].role },
            process.env.JWT_SECRET || 'supersecretjwtkey_change_in_production',
            { expiresIn: '7d' }
        );

        res.status(201).json({ token, user: newUser.rows[0] });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = userResult.rows[0];

        // Add safety check (VERY IMPORTANT)
        if (!user || !user.password) { 
            return res.status(400).json({ error: "User not found or invalid data" }); 
        } 

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'supersecretjwtkey_change_in_production',
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                charity_id: user.charity_id,
                charity_percentage: user.charity_percentage
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getMe = async (req, res) => {
    try {
        const userResult = await pool.query('SELECT id, email, role, charity_id, charity_percentage FROM users WHERE id = $1', [req.user.id]);
        if (userResult.rows.length === 0) return res.status(404).json({ error: 'User not found' });
        
        const subResult = await pool.query('SELECT status FROM subscriptions WHERE user_id = $1', [req.user.id]);
        
        res.json({
            user: userResult.rows[0],
            subscription: subResult.rows.length > 0 ? subResult.rows[0] : { status: 'inactive' }
        });
    } catch (error) {
        console.error('getMe error', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
