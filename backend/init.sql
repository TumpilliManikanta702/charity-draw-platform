-- init.sql

CREATE TABLE IF NOT EXISTS charities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    charity_id INTEGER REFERENCES charities(id),
    charity_percentage INTEGER DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scores (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    score_value INTEGER NOT NULL CHECK (score_value >= 1 AND score_value <= 45),
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_date UNIQUE (user_id, date)
);

CREATE TABLE IF NOT EXISTS draws (
    id SERIAL PRIMARY KEY,
    match_numbers INTEGER[] NOT NULL,
    total_pool DECIMAL(10, 2) DEFAULT 0.00,
    rollover_pool DECIMAL(10, 2) DEFAULT 0.00,
    draw_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'completed'
);

CREATE TABLE IF NOT EXISTS winnings (
    id SERIAL PRIMARY KEY,
    draw_id INTEGER REFERENCES draws(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    match_count INTEGER NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mock subscription table
CREATE TABLE IF NOT EXISTS subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert some default charities
INSERT INTO charities (name, description) VALUES
('Global Relief Fund', 'Providing basic needs globally'),
('EduCare Foundation', 'Promoting education for underprivileged children'),
('Green Earth Alliance', 'Environmental conservation efforts')
ON CONFLICT DO NOTHING;
