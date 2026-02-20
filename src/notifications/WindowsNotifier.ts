import * as notifier from 'node-notifier';
import { AlertPayload } from '../types';

/**
 * WindowsNotifier
 * Sends a native Windows Toast notification to the local desktop.
 * Requires the Agent to be running on the Analyst's machine,
 * or accessible via RDP/shared session.
 */
export class WindowsNotifier {
    async notify(payload: AlertPayload): Promise<void> {
        const { ticket, client, analyst, policy } = payload;

        const title = `🚨 SOC TICKET #${ticket.id} [${ticket.severity}]`;
        const message = `Cliente: ${client.name}\nAnalista: ${analyst.name} (${analyst.level})\nSLA: ${policy.response_time} min\nTítulo: ${ticket.title}`;

        return new Promise((resolve) => {
            notifier.notify(
                {
                    title,
                    message,
                    icon: '',
                    sound: true, // Will play a sound on Windows
                    wait: false,
                    appID: 'SOC Ticket Agent',
                },
                (err, response) => {
                    if (err) {
                        console.error('[WindowsNotifier] Error:', err);
                    } else {
                        console.log('[WindowsNotifier] ✅ Windows notification sent. Response:', response);
                    }
                    resolve();
                }
            );
        });
    }
}
