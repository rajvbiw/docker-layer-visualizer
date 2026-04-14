CREATE TABLE IF NOT EXISTS analyses (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    image_name VARCHAR(255) NOT NULL,
    total_size BIGINT NOT NULL,
    layers_json TEXT NOT NULL,
    suggestions_json TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
