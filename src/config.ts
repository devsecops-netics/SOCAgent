import * as dotenv from 'dotenv';
dotenv.config();

export const config = {
    db: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        database: process.env.DB_NAME || 'ticketera_db',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
    },
    teams: {
        webhookUrl: process.env.TEAMS_WEBHOOK_URL || '',
        enabled: process.env.NOTIFY_TEAMS !== 'false',
    },
    chatbot: {
        port: parseInt(process.env.CHATBOT_PORT || '8080', 10),
        enabled: process.env.NOTIFY_CHATBOT !== 'false',
    },
    windows: {
        enabled: process.env.NOTIFY_WINDOWS !== 'false',
    },
    pollIntervalMs: parseInt(process.env.POLL_INTERVAL_MS || '10000', 10),
};
