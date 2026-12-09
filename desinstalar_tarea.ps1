# Desinstalar Tarea Programada de Radar IA
$taskName = "RadarIA"
try {
    Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction Stop
    Write-Host "La tarea programada '$taskName' ha sido eliminada con éxito." -ForegroundColor Yellow
} catch {
    Write-Host "No se encontró ninguna tarea registrada con el nombre '$taskName'." -ForegroundColor Gray
}
