# ============================================
#   SOC Agent - Instalacion de Dependencias
#   Uso: .\install.ps1
# ============================================

$ErrorActionPreference = "Stop"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  SOC Agent - Instalacion de Dependencias  " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
try {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js detectado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js no esta instalado." -ForegroundColor Red
    Write-Host "        Descargalo desde: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Verificar npm
try {
    $npmVersion = npm --version
    Write-Host "[OK] npm detectado: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] npm no encontrado." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[INFO] Instalando dependencias desde package.json..." -ForegroundColor Cyan
Write-Host ""

# Cambiar al directorio del script
Set-Location $PSScriptRoot

# Instalar dependencias
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[ERROR] La instalacion fallo." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Instalacion completada exitosamente!     " -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Proximos pasos:" -ForegroundColor Yellow
Write-Host "  1. Copia .env.example a .env y edita tus credenciales"
Write-Host "  2. Aplica el schema:"
Write-Host "       psql -U postgres -d ticketera_db -f schema.sql"
Write-Host "  3. Inicia el agente:"
Write-Host "       npm run dev"
Write-Host "  4. Abre chatbot-ui/index.html en tu navegador"
Write-Host "  5. Simula un ticket:"
Write-Host "       npm run simulate"
Write-Host ""
