@echo off
chcp 65001 > nul
echo ========================================================
echo         Radar IA - Actualizando Novedades
echo ========================================================
echo.
python "%~dp0radar.py" --horas 24
echo.
echo Proceso finalizado. Puedes abrir radar-ia.html para ver las novedades.
pause
