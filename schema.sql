-- ============================================================
-- SOC Agent - Mock Database Schema
-- Run this on your PostgreSQL DB to set up the required tables
-- ============================================================

-- Clients Table
CREATE TABLE IF NOT EXISTS clients (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    code        VARCHAR(50)  UNIQUE NOT NULL,
    contact     VARCHAR(255),
    email       VARCHAR(255),
    phone       VARCHAR(50)
);

-- Analysts Table
CREATE TABLE IF NOT EXISTS analysts (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    level         VARCHAR(10)  NOT NULL DEFAULT 'N1',  -- N1, N2, N3
    email         VARCHAR(255),
    windows_user  VARCHAR(100),                        -- e.g. CORP\jperez
    teams_email   VARCHAR(255)                         -- used for @mention in Teams
);

-- Escalation Policies Table
CREATE TABLE IF NOT EXISTS escalation_policies (
    id              SERIAL PRIMARY KEY,
    client_id       INT REFERENCES clients(id),
    severity        VARCHAR(20) NOT NULL,              -- LOW, MEDIUM, HIGH, CRITICAL
    response_time   INT         NOT NULL,              -- SLA in minutes
    analyst_level   VARCHAR(10) NOT NULL DEFAULT 'N1',
    notify_teams    BOOLEAN DEFAULT TRUE,
    notify_windows  BOOLEAN DEFAULT TRUE,
    notify_chatbot  BOOLEAN DEFAULT TRUE
);

-- Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
    id               SERIAL PRIMARY KEY,
    client_id        INT REFERENCES clients(id),
    title            VARCHAR(500) NOT NULL,
    description      TEXT,
    type             VARCHAR(50)  NOT NULL DEFAULT 'SOC',
    severity         VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
    status           VARCHAR(50)  NOT NULL DEFAULT 'OPEN',
    assigned_analyst INT REFERENCES analysts(id),
    created_at       TIMESTAMPTZ  DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  DEFAULT NOW()
);

-- ============================================================
-- PostgreSQL LISTEN/NOTIFY Trigger
-- Fires pg_notify when a new SOC ticket is inserted
-- ============================================================
CREATE OR REPLACE FUNCTION notify_new_soc_ticket()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.type = 'SOC' THEN
        PERFORM pg_notify('new_soc_ticket', row_to_json(NEW)::TEXT);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS soc_ticket_trigger ON tickets;
CREATE TRIGGER soc_ticket_trigger
    AFTER INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION notify_new_soc_ticket();

-- ============================================================
-- Seed Data (for testing)
-- ============================================================
INSERT INTO clients (name, code, contact, email, phone) VALUES
    ('AIEP Universidad', 'AIEP-001', 'Carlos Rivas', 'c.rivas@aiep.cl',  '+56912345678'),
    ('Banco Estado',     'BE-002',   'Ana Torres',   'a.torres@bde.cl',  '+56987654321')
ON CONFLICT (code) DO NOTHING;

INSERT INTO analysts (name, level, email, windows_user, teams_email) VALUES
    ('Juan Perez',  'N1', 'j.perez@soc.cl',  'CORP\jperez',  'j.perez@corp.cl'),
    ('Maria Lopez', 'N2', 'm.lopez@soc.cl',  'CORP\mlopez',  'm.lopez@corp.cl')
ON CONFLICT DO NOTHING;

INSERT INTO escalation_policies (client_id, severity, response_time, analyst_level) VALUES
    (1, 'LOW',      60,  'N1'),
    (1, 'MEDIUM',   30,  'N1'),
    (1, 'HIGH',     15,  'N2'),
    (1, 'CRITICAL',  5,  'N2'),
    (2, 'LOW',      45,  'N1'),
    (2, 'MEDIUM',   20,  'N1'),
    (2, 'HIGH',     10,  'N2'),
    (2, 'CRITICAL',  5,  'N2')
ON CONFLICT DO NOTHING;
