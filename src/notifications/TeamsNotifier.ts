import axios from 'axios';
import { AlertPayload } from '../types';
import { config } from '../config';

/**
 * TeamsNotifier
 * Sends an Adaptive Card message to a Microsoft Teams channel
 * via an Incoming Webhook.
 *
 * Setup: Teams > Channel > (···) > Connectors > Incoming Webhook > Configure
 *        Copy the URL and paste it in .env as TEAMS_WEBHOOK_URL
 */
export class TeamsNotifier {
    async notify(payload: AlertPayload): Promise<void> {
        if (!config.teams.webhookUrl) {
            console.warn('[TeamsNotifier] TEAMS_WEBHOOK_URL not configured. Skipping Teams notification.');
            return;
        }

        const { ticket, client, analyst, policy } = payload;

        const severityColor: Record<string, string> = {
            LOW: '00B050',   // Green
            MEDIUM: 'FFA500',   // Orange
            HIGH: 'FF0000',   // Red
            CRITICAL: '8B0000',   // Dark Red
        };
        const color = severityColor[ticket.severity] ?? 'FF0000';

        // Adaptive Card payload for Teams
        const body = {
            type: 'message',
            attachments: [
                {
                    contentType: 'application/vnd.microsoft.card.adaptive',
                    content: {
                        $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
                        type: 'AdaptiveCard',
                        version: '1.4',
                        body: [
                            {
                                type: 'TextBlock',
                                size: 'Large',
                                weight: 'Bolder',
                                color: 'Attention',
                                text: `🚨 NUEVO TICKET SOC #${ticket.id} - ${ticket.severity}`,
                            },
                            {
                                type: 'FactSet',
                                facts: [
                                    { title: 'Cliente:', value: client.name },
                                    { title: 'Severidad:', value: ticket.severity },
                                    { title: 'SLA:', value: `${policy.response_time} min` },
                                    { title: 'Analista N1:', value: analyst.name },
                                    { title: 'Título:', value: ticket.title },
                                    { title: 'Descripción:', value: ticket.description || '—' },
                                    { title: 'Creado:', value: new Date(ticket.created_at).toLocaleString('es-CL') },
                                ],
                            },
                        ],
                        actions: [
                            {
                                type: 'Action.OpenUrl',
                                title: '🔍 Ver en Ticketera',
                                url: `http://localhost/tickets/${ticket.id}`,
                            },
                        ],
                        msteams: {
                            width: 'Full',
                            entities: [
                                {
                                    type: 'mention',
                                    text: `<at>${analyst.name}</at>`,
                                    mentioned: {
                                        id: analyst.teams_email,
                                        name: analyst.name,
                                    },
                                },
                            ],
                        },
                    },
                },
            ],
        };

        try {
            await axios.post(config.teams.webhookUrl, body);
            console.log(`[TeamsNotifier] ✅ Teams notification sent for Ticket #${ticket.id}`);
        } catch (err: any) {
            console.error('[TeamsNotifier] ❌ Error sending Teams notification:', err?.message);
        }
    }
}
