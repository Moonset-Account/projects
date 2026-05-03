export const schema = `
CREATE TABLE IF NOT EXISTS routes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    difficulty VARCHAR(10) NOT NULL,
    color VARCHAR(20) NOT NULL,
    section VARCHAR(5) NOT NULL,
    setter_name VARCHAR(100) NOT NULL,
    set_date DATE NOT NULL,
    popularity INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    hold_positions INTEGER[] DEFAULT '{}',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS holds (
    id SERIAL PRIMARY KEY,
    grid_position INTEGER NOT NULL,
    section VARCHAR(5) NOT NULL,
    route_id INTEGER REFERENCES routes(id),
    wear_level VARCHAR(20) DEFAULT 'low',
    last_maintenance_date DATE NOT NULL,
    next_maintenance_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(grid_position)
);

CREATE TABLE IF NOT EXISTS maintenance_records (
    id SERIAL PRIMARY KEY,
    hold_id INTEGER REFERENCES holds(id) NOT NULL,
    route_id INTEGER REFERENCES routes(id),
    action VARCHAR(100) NOT NULL,
    performed_by VARCHAR(100) NOT NULL,
    performed_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS feedback (
    id SERIAL PRIMARY KEY,
    route_id INTEGER REFERENCES routes(id) NOT NULL,
    member_name VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    rating INTEGER DEFAULT 3,
    wear_concern BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_by VARCHAR(100),
    resolved_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_routes_section ON routes(section);
CREATE INDEX IF NOT EXISTS idx_routes_difficulty ON routes(difficulty);
CREATE INDEX IF NOT EXISTS idx_routes_status ON routes(status);
CREATE INDEX IF NOT EXISTS idx_holds_section ON holds(section);
CREATE INDEX IF NOT EXISTS idx_holds_route ON holds(route_id);
CREATE INDEX IF NOT EXISTS idx_holds_wear ON holds(wear_level);
CREATE INDEX IF NOT EXISTS idx_maintenance_hold ON maintenance_records(hold_id);
CREATE INDEX IF NOT EXISTS idx_feedback_route ON feedback(route_id);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
`;
