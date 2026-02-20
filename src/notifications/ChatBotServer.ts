import * as WebSocket from 'ws';
import { AlertPayload } from '../types';

/**
 * ChatBotServer
 * A WebSocket server that pushes SOC alerts to connected browser clients.
 * Analysts open chatbot-ui/index.html to see real-time alerts.
 */
export class ChatBotServer {
    private wss: WebSocket.Server | null = null;
    private clients: Set<WebSocket> = new Set();

    constructor(private port: number) { }

    start(): void {
        this.wss = new WebSocket.Server({ port: this.port });

        this.wss.on('listening', () => {
            console.log(`[ChatBot] 🟢 WebSocket server listening on ws://localhost:${this.port}`);
            console.log(`[ChatBot] Open chatbot-ui/index.html in a browser to receive alerts.`);
        });

        this.wss.on('connection', (ws: WebSocket) => {
            this.clients.add(ws);
            console.log(`[ChatBot] New client connected. Total: ${this.clients.size}`);

            // Welcome message
            ws.send(JSON.stringify({
                type: 'system',
                message: '🟢 Conectado al SOC Agent. Esperando tickets...',
                timestamp: new Date().toISOString(),
            }));

            // Handle incoming commands from Analyst
            ws.on('message', (data: WebSocket.RawData) => {
                try {
                    const cmd = JSON.parse(data.toString());
                    console.log(`[ChatBot] Command received: ${JSON.stringify(cmd)}`);
                    this.handleCommand(ws, cmd);
                } catch {
                    console.warn('[ChatBot] Invalid command received.');
                }
            });

            ws.on('close', () => {
                this.clients.delete(ws);
                console.log(`[ChatBot] Client disconnected. Total: ${this.clients.size}`);
            });

            ws.on('error', (err) => {
                console.error('[ChatBot] Client error:', err);
                this.clients.delete(ws);
            });
        });
    }

    stop(): void {
        this.wss?.close();
        console.log('[ChatBot] Server stopped.');
    }

    /** Broadcast an alert to all connected Analyst clients */
    async sendAlert(payload: AlertPayload): Promise<void> {
        const message = JSON.stringify({
            type: 'alert',
            timestamp: new Date().toISOString(),
            ticket: payload.ticket,
            client: payload.client,
            policy: payload.policy,
            analyst: payload.analyst,
        });

        if (this.clients.size === 0) {
            console.warn('[ChatBot] No clients connected. Alert not delivered via ChatBot.');
            return;
        }

        this.clients.forEach((ws) => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(message);
            }
        });
        console.log(`[ChatBot] ✅ Alert sent to ${this.clients.size} client(s).`);
    }

    private handleCommand(ws: WebSocket, cmd: { action: string; ticketId?: number }): void {
        switch (cmd.action) {
            case 'acknowledge':
                ws.send(JSON.stringify({
                    type: 'system',
                    message: `✅ Ticket #${cmd.ticketId} acknowledged. Assigned to you.`,
                    timestamp: new Date().toISOString(),
                }));
                break;
            case 'escalate':
                ws.send(JSON.stringify({
                    type: 'system',
                    message: `⬆️ Ticket #${cmd.ticketId} escalated to N2.`,
                    timestamp: new Date().toISOString(),
                }));
                break;
            default:
                ws.send(JSON.stringify({
                    type: 'system',
                    message: `Unknown command: ${cmd.action}`,
                    timestamp: new Date().toISOString(),
                }));
        }
    }
}
