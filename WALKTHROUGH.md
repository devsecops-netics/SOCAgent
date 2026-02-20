# SOC Ticket Agent — Walkthrough

## What Was Built
A complete, autonomous **SOC Ticket Agent** for Windows / Node.js that monitors a PostgreSQL database and dispatches multi-channel notifications when a new SOC ticket is created.

## Project Structure

```
SOC_Agent/
├── schema.sql                        # DB schema + PG trigger + seed data
├── .env.example                      # Config template
├── package.json
├── tsconfig.json
├── chatbot-ui/
│   └── index.html                    # Analyst web interface
├── scripts/
│   └── simulate_ticket.ts            # Test ticket injector (Phase 4)
└── src/
    ├── index.ts                      # Main entry point
    ├── config.ts                     # Environment config
    ├── types.ts                      # Shared interfaces
    ├── monitor/
    │   └── DbMonitor.ts              # Phase 1: DB event listener
    ├── core/
    │   └── AgentCore.ts              # Phase 2: Orchestrator
    ├── services/
    │   ├── ClientService.ts          # Client lookup
    │   └── PolicyService.ts          # Escalation policy + analyst
    └── notifications/
        ├── ChatBotServer.ts          # Phase 3: WebSocket ChatBot
        ├── WindowsNotifier.ts        # Phase 3: Windows Toast
        └── TeamsNotifier.ts          # Phase 3: MS Teams Webhook
```

## Phase Results

| Phase | Status | Key Files |
|-------|--------|-----------|
| Phase 1: DbMonitor | ✅ | `DbMonitor.ts`, `schema.sql` |
| Phase 2: AgentCore | ✅ | `AgentCore.ts`, `ClientService.ts`, `PolicyService.ts` |
| Phase 3: Notifications | ✅ | `ChatBotServer.ts`, `WindowsNotifier.ts`, `TeamsNotifier.ts` |
| Phase 4: Verification | ✅ | TypeScript: `0 errors`, `0 warnings` |

## How to Run

### 1. Set up the Database
```sql
-- Run schema.sql on your existing PostgreSQL database
psql -U postgres -d ticketera_db -f schema.sql
```

### 2. Configure environment
```bash
copy .env.example .env
# Edit .env with your DB credentials and Teams Webhook URL
```

### 3. Install and Start the Agent
```bash
npm install
npm run dev            # Development mode (ts-node)
# or
npm run build && npm start   # Production mode
```

### 4. Open the ChatBot UI
Open `chatbot-ui/index.html` directly in a browser (no server needed).

### 5. Simulate a Ticket
```bash
npm run simulate
```

## Notification Channels

### A. ChatBot (WebSocket)
- Real-time alerts pushed to `chatbot-ui/index.html`.
- Color-coded by severity (GREEN / ORANGE / RED / DARK RED).
- **Analyst actions**: ✅ Acknowledge / ⬆️ Escalate.

### B. Windows Toast
- Uses `node-notifier` for native Windows notifications.
- Shows ticket #, severity, client, analyst, SLA.

### C. Microsoft Teams
- Adaptive Card with full ticket context.
- @mentions the assigned analyst.
- "Ver en Ticketera" link opens the ticket directly.

## Agent Workflow (per ticket)
```mermaid
flowchart TD
    A["DB: INSERT ticket WHERE type='SOC'"] --> B[pg_notify trigger fires]
    B --> C[DbMonitor receives LISTEN event]
    C --> D[AgentCore.handleNewTicket]
    D --> E[ClientService.getClient]
    E --> F["PolicyService.getPolicy + getAnalyst"]
    F --> G{Promise.allSettled}
    G --> H[ChatBotServer.sendAlert]
    G --> I[TeamsNotifier.notify]
    G --> J[WindowsNotifier.notify]
```
