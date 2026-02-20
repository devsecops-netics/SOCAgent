import { DbMonitor } from '../monitor/DbMonitor';
import { Client } from '../types';

/**
 * ClientService
 * Fetches Client information from the database given a client_id.
 */
export class ClientService {
    constructor(private db: DbMonitor) { }

    async getClient(clientId: number): Promise<Client> {
        console.log(`[ClientService] Fetching client #${clientId}...`);
        const rows = await this.db.query<Client>(
            'SELECT * FROM clients WHERE id = $1',
            [clientId]
        );
        if (!rows.length) {
            throw new Error(`[ClientService] Client #${clientId} not found.`);
        }
        const client = rows[0];
        console.log(`[ClientService] Client resolved: "${client.name}" (${client.code})`);
        return client;
    }
}
