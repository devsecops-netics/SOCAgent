@echo off
echo ============================================
echo   SOC Agent - Instalacion de Dependencias
echo ============================================
echo.

:: Verificar si Node.js esta instalado
node --version >nul 2>&1
IF ERRORLEVEL 1 (
    echo [ERROR] Node.js no esta instalado.
    echo Descargalo desde: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js detectado:
node --version
echo.

:: Verificar si npm esta instalado
npm --version >nul 2>&1
IF ERRORLEVEL 1 (
    echo [ERROR] npm no encontrado.
    pause
    exit /b 1
)

echo [OK] npm detectado:
npm --version
echo.

:: Navegar a la carpeta del proyecto
cd /d "%~dp0"

:: Instalar dependencias
echo [INFO] Instalando dependencias desde package.json...
echo.
npm install

IF ERRORLEVEL 1 (
    echo.
    echo [ERROR] La instalacion fallo. Revisa los errores anteriores.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   Instalacion completada exitosamente!
echo ============================================
echo.
echo Proximos pasos:
echo   1. Copia .env.example a .env y edita tus credenciales
echo   2. Aplica el schema: psql -U postgres -d ticketera_db -f schema.sql
echo   3. Inicia el agente: npm run dev
echo   4. Abre chatbot-ui/index.html en tu navegador
echo   5. Simula un ticket: npm run simulate
echo.
pause
