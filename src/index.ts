import { DbMonitor } from './monitor/DbMonitor';
import { AgentCore } from './core/AgentCore';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║         SOC TICKET AGENT - STARTING         ║');
    console.log('╚══════════════════════════════════════════════╝\n');

    const db = new DbMonitor();
    const core = new AgentCore(db);

    // Graceful shutdown
    process.on('SIGINT', async () => { console.log('\n[Main] Shutting down...'); await core.stop(); process.exit(0); });
    process.on('SIGTERM', async () => { console.log('\n[Main] Shutting down...'); await core.stop(); process.exit(0); });

    try {
        await core.start();
    } catch (err) {
        console.error('[Main] Fatal error:', err);
        process.exit(1);
    }
}

main();
