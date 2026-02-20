import { Pool, Client } from 'pg';
import { EventEmitter } from 'events';
import { config } from '../config';
import { Ticket } from '../types';

/**
 * DbMonitor
 * Uses PostgreSQL LISTEN/NOTIFY to react to new SOC tickets in real-time.
 * Falls back to polling if LISTEN setup fails.
 */
export class DbMonitor extends EventEmitter {
    private pool: Pool;
    private listenClient: Client | null = null;
    private pollTimer: NodeJS.Timeout | null = null;
    private lastCheckedId: number = 0;

    constructor() {
        super();
        this.pool = new Pool(config.db);
    }

    /** Start monitoring the DB for new SOC tickets */
    async start(): Promise<void> {
        console.log('[DbMonitor] Starting...');
        try {
            await this.startListenMode();
        } catch (err) {
            console.warn('[DbMonitor] LISTEN mode failed, falling back to polling:', err);
            await this.startPollingMode();
        }
    }

    /** Stop monitoring */
    async stop(): Promise<void> {
        if (this.listenClient) {
            await this.listenClient.end();
            this.listenClient = null;
        }
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
        await this.pool.end();
        console.log('[DbMonitor] Stopped.');
    }

    /** Helper: run queries using the shared pool */
    async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
        const result = await this.pool.query(sql, params);
        return result.rows as T[];
    }

    // -- Private ---------------------------------------------------------

    private async startListenMode(): Promise<void> {
        this.listenClient = new Client(config.db);
        await this.listenClient.connect();
        await this.listenClient.query('LISTEN new_soc_ticket');
        console.log('[DbMonitor] Listening on channel "new_soc_ticket"...');

        this.listenClient.on('notification', (msg) => {
            try {
                const ticket: Ticket = JSON.parse(msg.payload || '{}');
                console.log(`[DbMonitor] New SOC Ticket received: #${ticket.id} - "${ticket.title}"`);
                this.emit('new_ticket', ticket);
            } catch (e) {
                console.error('[DbMonitor] Error parsing notification:', e);
            }
        });

        this.listenClient.on('error', (err) => {
            console.error('[DbMonitor] DB connection error:', err);
            this.emit('error', err);
        });
    }

    private async startPollingMode(): Promise<void> {
        console.log(`[DbMonitor] Polling every ${config.pollIntervalMs}ms...`);
        // Get the current max ID to avoid reprocessing existing tickets on start
        const rows = await this.query<{ max: string }>('SELECT COALESCE(MAX(id), 0) as max FROM tickets');
        this.lastCheckedId = parseInt(rows[0]?.max || '0', 10);

        this.pollTimer = setInterval(async () => {
            try {
                const newTickets = await this.query<Ticket>(
                    `SELECT * FROM tickets WHERE type = 'SOC' AND id > $1 ORDER BY id ASC`,
                    [this.lastCheckedId]
                );
                for (const ticket of newTickets) {
                    console.log(`[DbMonitor] Polled new SOC Ticket: #${ticket.id} - "${ticket.title}"`);
                    this.lastCheckedId = ticket.id;
                    this.emit('new_ticket', ticket);
                }
            } catch (err) {
                console.error('[DbMonitor] Polling error:', err);
            }
        }, config.pollIntervalMs);
    }
}
