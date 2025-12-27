@echo off
echo ========================================
echo GearGuard Database Setup
echo ========================================
echo.

set PGPATH=C:\Program Files\PostgreSQL\18\bin
set PGPASSWORD=postgres

echo Creating database 'gearguard'...
"%PGPATH%\createdb.exe" -U postgres gearguard 2>nul

if %ERRORLEVEL% EQU 0 (
    echo ✓ Database created successfully!
) else (
    echo Database might already exist or check your PostgreSQL password
    echo You can also create it manually using pgAdmin
)

echo.
echo ========================================
echo Next Steps:
echo 1. Make sure PostgreSQL password in backend\.env matches your actual password
echo 2. Run: cd backend ^&^& npm run dev
echo 3. In another terminal: cd frontend ^&^& npm run dev
echo ========================================
pause
