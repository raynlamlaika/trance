CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  link TEXT,
  sender_id INTEGER,
  event_key TEXT,
  read_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX notifications_user_id_event_key_key
  ON notifications (user_id, event_key);

CREATE TABLE websocket_sessions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  connected_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  disconnected_at TIMESTAMP
);

CREATE TABLE analytics_snapshots (
  id SERIAL PRIMARY KEY,
  date_bucket TIMESTAMP NOT NULL,
  metric_name VARCHAR(255) NOT NULL,
  metric_value DOUBLE PRECISION NOT NULL,
  dimensions_json JSONB NOT NULL
);

CREATE TABLE exports (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  status VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL
);


