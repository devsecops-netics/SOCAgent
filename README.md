







Para Correr
# 1. Aplicar schema en tu DB
psql -U postgres -d ticketera_db -f schema.sql

# 2. Configurar credenciales
cp .env.example .env   # Editar con tu DB + Teams Webhook URL

# 3. Iniciar el agente
npm install
npm run dev

# 4. Abrir el ChatBot UI en el navegador
# SOC_Agent/chatbot-ui/index.html

# 5. Simular un ticket (en otra terminal)
npm run simulate
