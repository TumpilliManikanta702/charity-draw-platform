import pool from '../config/db.js';

// Helper to generate 5 unique random numbers between 1 and 45
const generateDrawNumbers = () => {
    const nums = new Set();
    while (nums.size < 5) {
        nums.add(Math.floor(Math.random() * 45) + 1);
    }
    return Array.from(nums).sort((a, b) => a - b);
};

export const triggerDraw = async (req, res) => {
    try {
        const winningNumbers = generateDrawNumbers();
        
        // Calculate pool (mock logic: $10 per subscription)
        const subCountResult = await pool.query("SELECT COUNT(*) FROM subscriptions WHERE status = 'active'");
        let currentPool = parseInt(subCountResult.rows[0].count) * 10;
        
        // Fetch rollover from latest draw
        const lastDrawResult = await pool.query('SELECT rollover_pool FROM draws ORDER BY draw_date DESC LIMIT 1');
        const previousRollover = lastDrawResult.rows.length > 0 ? parseFloat(lastDrawResult.rows[0].rollover_pool) : 0;
        
        const totalPool = currentPool + previousRollover;

        // Fetch all active users and their latest 5 scores
        const usersResult = await pool.query('SELECT id FROM users');
        const users = usersResult.rows;

        const winners = [];
        for (const user of users) {
             const userScoresResult = await pool.query(
                 'SELECT score_value FROM scores WHERE user_id = $1 ORDER BY date DESC LIMIT 5',
                 [user.id]
             );
             const userScores = userScoresResult.rows.map(s => s.score_value);
             const matchCount = userScores.filter(s => winningNumbers.includes(s)).length;

             if (matchCount >= 3) {
                 winners.push({ userId: user.id, matchCount });
             }
        }

        // Calculate prize distribution
        const p5_total = totalPool * 0.40;
        const p4_total = totalPool * 0.35;
        const p3_total = totalPool * 0.25;

        // Group winners by match count
        const count5 = winners.filter(w => w.matchCount === 5).length;
        const count4 = winners.filter(w => w.matchCount === 4).length;
        const count3 = winners.filter(w => w.matchCount === 3).length;

        let rollover_pool = 0;
        // If no 5-match, rollover the p5 pool
        if (count5 === 0) {
            rollover_pool += p5_total;
        }

        // Store draw record
        const drawResult = await pool.query(
            'INSERT INTO draws (match_numbers, total_pool, rollover_pool, status) VALUES ($1, $2, $3, $4) RETURNING *',
            [winningNumbers, totalPool, rollover_pool, 'completed']
        );
        const drawId = drawResult.rows[0].id;

        // Distribute prizes
        for (const w of winners) {
            let amount = 0;
            if (w.matchCount === 5) amount = p5_total / count5;
            else if (w.matchCount === 4) amount = p4_total / count4;
            else if (w.matchCount === 3) amount = p3_total / count3;

            if (amount > 0) {
                await pool.query(
                    'INSERT INTO winnings (draw_id, user_id, match_count, amount) VALUES ($1, $2, $3, $4)',
                    [drawId, w.userId, w.matchCount, amount]
                );
            }
        }

        res.json({
            draw: drawResult.rows[0],
            stats: { 
                winningNumbers, 
                totalPool, 
                winnersCount: winners.length,
                rollover: rollover_pool.toFixed(2),
                payouts: {
                    match5: count5 > 0 ? (p5_total / count5).toFixed(2) : 'Rolled over',
                    match4: count4 > 0 ? (p4_total / count4).toFixed(2) : 'No winners',
                    match3: count3 > 0 ? (p3_total / count3).toFixed(2) : 'No winners'
                }
            }
        });

    } catch (error) {
        console.error('Draw trigger error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getRecentDraws = async (req, res) => {
    try {
        const drawsResult = await pool.query('SELECT * FROM draws ORDER BY draw_date DESC LIMIT 10');
        res.json(drawsResult.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getMyWinnings = async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await pool.query(
            'SELECT w.*, d.draw_date, d.match_numbers FROM winnings w JOIN draws d ON w.draw_id = d.id WHERE w.user_id = $1 ORDER BY d.draw_date DESC',
            [userId]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
