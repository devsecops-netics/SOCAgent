import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

/**
 * Simulation Script - Phase 4 Verification
 * Inserts a fake SOC ticket into the DB to trigger the Agent.
 * Usage: npm run simulate
 */
async function simulateTicket() {
    const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        database: process.env.DB_NAME || 'ticketera_db',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
    });

    const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const severity = severities[Math.floor(Math.random() * severities.length)];

    console.log('[Simulate] Inserting test SOC Ticket...');
    const result = await pool.query(
        `INSERT INTO tickets (client_id, title, description, type, severity, status)
     VALUES ($1, $2, $3, 'SOC', $4, 'OPEN')
     RETURNING id`,
        [
            1,
            `[TEST] Alerta de Seguridad - ${new Date().toISOString()}`,
            'Simulación de ticket SOC. Intrusión detectada en endpoint.',
            severity,
        ]
    );

    console.log(`[Simulate] ✅ Ticket #${result.rows[0].id} insertado con severidad ${severity}.`);
    console.log('[Simulate] El agente debería detectarlo y enviar notificaciones en segundos...');
    await pool.end();
}

simulateTicket().catch(console.error);
