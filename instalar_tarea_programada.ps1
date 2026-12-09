# Instalar Tarea Programada de Radar IA en Windows
$taskName = "RadarIA"
$pyw = (Get-Command pythonw -ErrorAction SilentlyContinue).Source

if (-not $pyw) {
    Write-Error "No se encontró pythonw.exe en el sistema."
    exit 1
}

$workDir = $PSScriptRoot
$scriptPath = Join-Path $workDir "radar.py"

Write-Host "Configurando tarea programada para Radar IA..." -ForegroundColor Cyan
Write-Host "Pythonw: $pyw"
Write-Host "Directorio: $workDir"

$action = New-ScheduledTaskAction -Execute $pyw -Argument "`"$scriptPath`" --horas 2" -WorkingDirectory $workDir
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

try {
    # Eliminar si ya existía previamente
    Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings | Out-Null
    Write-Host "`n¡Tarea '$taskName' registrada exitosamente!" -ForegroundColor Green
    Write-Host "Se ejecutará en segundo plano cada hora para actualizar radar-ia." -ForegroundColor Green
} catch {
    Write-Error "Error al registrar la tarea: $_"
}
