import { DbMonitor } from '../monitor/DbMonitor';
import { EscalationPolicy, Analyst } from '../types';

/**
 * PolicyService
 * Fetches the escalation policy for a given client + severity combination,
 * and resolves the correct analyst to notify.
 */
export class PolicyService {
    constructor(private db: DbMonitor) { }

    async getPolicy(clientId: number, severity: string): Promise<EscalationPolicy> {
        console.log(`[PolicyService] Fetching policy for client #${clientId}, severity=${severity}...`);
        const rows = await this.db.query<EscalationPolicy>(
            `SELECT * FROM escalation_policies
       WHERE client_id = $1 AND severity = $2
       LIMIT 1`,
            [clientId, severity]
        );
        if (!rows.length) {
            // Fallback: use a default policy if none defined for this client+severity
            console.warn(`[PolicyService] No policy found for client #${clientId} severity=${severity}. Using default.`);
            return {
                id: 0,
                client_id: clientId,
                severity,
                response_time: 30,
                analyst_level: 'N1',
                notify_teams: true,
                notify_windows: true,
                notify_chatbot: true,
            };
        }
        const policy = rows[0];
        console.log(`[PolicyService] Policy: SLA=${policy.response_time}min, Level=${policy.analyst_level}`);
        return policy;
    }

    async getAnalystByLevel(level: string): Promise<Analyst> {
        console.log(`[PolicyService] Fetching available analyst at level ${level}...`);
        const rows = await this.db.query<Analyst>(
            `SELECT * FROM analysts WHERE level = $1 LIMIT 1`,
            [level]
        );
        if (!rows.length) {
            throw new Error(`[PolicyService] No analyst available at level ${level}.`);
        }
        const analyst = rows[0];
        console.log(`[PolicyService] Analyst assigned: "${analyst.name}" (${analyst.level})`);
        return analyst;
    }
}
