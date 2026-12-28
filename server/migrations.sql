CREATE TABLE IF NOT EXISTS items (id text PRIMARY KEY, cat text NOT NULL, code text, name jsonb NOT NULL, descr jsonb NOT NULL, dims text, bar_len numeric, price numeric, img text, draw text NOT NULL, system text, verified boolean NOT NULL DEFAULT false, published boolean NOT NULL DEFAULT true, sort integer NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS systems_params (system_id text NOT NULL, key text NOT NULL, value numeric NOT NULL, PRIMARY KEY (system_id, key));
CREATE TABLE IF NOT EXISTS leads (id serial PRIMARY KEY, name text NOT NULL, phone text NOT NULL, note text NOT NULL DEFAULT '', lang text NOT NULL, lines jsonb NOT NULL, status text NOT NULL DEFAULT 'new', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS jobs (id serial PRIMARY KEY, title text NOT NULL, client text NOT NULL DEFAULT '', data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS gallery (id serial PRIMARY KEY, key text NOT NULL UNIQUE, w integer NOT NULL, h integer NOT NULL, caption jsonb NOT NULL, sort integer NOT NULL DEFAULT 0, published boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions (id_hash text PRIMARY KEY, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS auth_attempts (id serial PRIMARY KEY, kind text NOT NULL, subject text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS auth_attempts_idx ON auth_attempts (kind, subject, at);
CREATE TABLE IF NOT EXISTS series (id text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS quote_counters (year integer PRIMARY KEY, n integer NOT NULL);
CREATE TABLE IF NOT EXISTS quotes (id serial PRIMARY KEY, number text NOT NULL UNIQUE, year integer NOT NULL, data jsonb NOT NULL, status text NOT NULL DEFAULT 'draft', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())
