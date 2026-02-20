import { ClientService } from '../services/ClientService';
import { PolicyService } from '../services/PolicyService';
import { DbMonitor } from '../monitor/DbMonitor';
import { Ticket, AlertPayload } from '../types';
import { ChatBotServer } from '../notifications/ChatBotServer';
import { WindowsNotifier } from '../notifications/WindowsNotifier';
import { TeamsNotifier } from '../notifications/TeamsNotifier';
import { config } from '../config';

/**
 * AgentCore
 * Orchestrates: Detection -> Analysis -> Notification
 * All analysis tasks run in parallel where possible.
 */
export class AgentCore {
    private clientService: ClientService;
    private policyService: PolicyService;
    private chatBot: ChatBotServer;
    private windowsNotifier: WindowsNotifier;
    private teamsNotifier: TeamsNotifier;

    constructor(private db: DbMonitor) {
        this.clientService = new ClientService(db);
        this.policyService = new PolicyService(db);
        this.chatBot = new ChatBotServer(config.chatbot.port);
        this.windowsNotifier = new WindowsNotifier();
        this.teamsNotifier = new TeamsNotifier();
    }

    async start(): Promise<void> {
        // Start ChatBot server
        if (config.chatbot.enabled) {
            this.chatBot.start();
        }

        // Start DB Monitor and bind ticket event
        this.db.on('new_ticket', async (ticket: Ticket) => {
            await this.handleNewTicket(ticket);
        });

        await this.db.start();
        console.log('[AgentCore] Agent is running and waiting for SOC tickets...');
    }

    async stop(): Promise<void> {
        await this.db.stop();
        this.chatBot.stop();
    }

    // -- Private ---------------------------------------------------------

    private async handleNewTicket(ticket: Ticket): Promise<void> {
        console.log(`\n${'='.repeat(60)}`);
        console.log(`[AgentCore] ⚠️  New SOC Ticket #${ticket.id}: "${ticket.title}"`);
        console.log(`[AgentCore] Severity: ${ticket.severity} | Client ID: ${ticket.client_id}`);
        console.log(`${'='.repeat(60)}`);

        try {
            // STEP 1: Get client (must happen first)
            const client = await this.clientService.getClient(ticket.client_id);

            // STEP 2: Get policy and analyst in parallel (both depend on client_id)
            const [policy,] = await Promise.all([
                this.policyService.getPolicy(ticket.client_id, ticket.severity),
            ]);

            const analyst = await this.policyService.getAnalystByLevel(policy.analyst_level);

            const payload: AlertPayload = { ticket, client, policy, analyst };

            // STEP 3: Send all notifications in parallel
            console.log(`\n[AgentCore] 🚀 Dispatching notifications in parallel...`);
            const notifyTasks: Promise<void>[] = [];

            if (config.chatbot.enabled && policy.notify_chatbot) {
                notifyTasks.push(this.chatBot.sendAlert(payload));
            }
            if (config.windows.enabled && policy.notify_windows) {
                notifyTasks.push(this.windowsNotifier.notify(payload));
            }
            if (config.teams.enabled && policy.notify_teams) {
                notifyTasks.push(this.teamsNotifier.notify(payload));
            }

            await Promise.allSettled(notifyTasks);
            console.log(`[AgentCore] ✅ All notifications dispatched for Ticket #${ticket.id}\n`);

        } catch (err) {
            console.error(`[AgentCore] ❌ Error processing ticket #${ticket.id}:`, err);
        }
    }
}
