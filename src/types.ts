// Shared TypeScript interfaces for the SOC Agent

export interface Ticket {
    id: number;
    client_id: number;
    title: string;
    description: string;
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    status: string;
    assigned_analyst: number | null;
    created_at: string;
}

export interface Client {
    id: number;
    name: string;
    code: string;
    contact: string;
    email: string;
    phone: string;
}

export interface Analyst {
    id: number;
    name: string;
    level: 'N1' | 'N2' | 'N3';
    email: string;
    windows_user: string;
    teams_email: string;
}

export interface EscalationPolicy {
    id: number;
    client_id: number;
    severity: string;
    response_time: number; // minutes
    analyst_level: string;
    notify_teams: boolean;
    notify_windows: boolean;
    notify_chatbot: boolean;
}

export interface AlertPayload {
    ticket: Ticket;
    client: Client;
    policy: EscalationPolicy;
    analyst: Analyst;
}
