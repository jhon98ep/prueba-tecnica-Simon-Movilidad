Write-Host "Iniciando simulador de datos y creacion de usuarios (Colombia)..." -ForegroundColor Cyan

$backendUrl = "http://localhost:8080"
$token = ""

# 1. Intentar crear el usuario Administrador
$adminBody = @{
    correo = "admin@demo.com"
    contrasena = "admin123"
    rol = "admin"
} | ConvertTo-Json

try {
    Write-Host "Creando usuario Admin..." -ForegroundColor Yellow
    $resAdmin = Invoke-RestMethod -Uri "$backendUrl/auth/registro" -Method Post -Body $adminBody -ContentType "application/json"
    $token = $resAdmin.token
} catch {
    Write-Host "El usuario Admin ya existe. Iniciando sesion..." -ForegroundColor Yellow
    $loginBody = @{
        correo = "admin@demo.com"
        contrasena = "admin123"
    } | ConvertTo-Json
    $resLogin = Invoke-RestMethod -Uri "$backendUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $token = $resLogin.token
}

if (-not $token) {
    Write-Host "Error critico: No se pudo obtener el token. Revisa si el backend esta arriba." -ForegroundColor Red
    exit
}

$headers = @{ Authorization = "Bearer $token" }

# 2. Intentar crear el usuario Operador
$opBody = @{
    correo = "operador@demo.com"
    contrasena = "operador123"
    rol = "operador"
} | ConvertTo-Json

try {
    Write-Host "Creando usuario Operador..." -ForegroundColor Yellow
    Invoke-RestMethod -Uri "$backendUrl/auth/registro" -Method Post -Body $opBody -ContentType "application/json" | Out-Null
} catch {
    Write-Host "El usuario Operador ya existe." -ForegroundColor Yellow
}

Write-Host "Usuarios listos." -ForegroundColor Green
Write-Host "Generando historico de datos..." -ForegroundColor Cyan

# Vehiculos colombianos
$vehiculos = @("WGY-123", "ABC-456", "XYZ-789")

# Coordenadas base de Bogota, Colombia
$latBase = 4.6097
$lonBase = -74.0817

# 3. Inyectar 20 datos historicos para cada vehiculo
for ($i = 0; $i -lt 20; $i++) {
    foreach ($v in $vehiculos) {
        $lat = $latBase + (Get-Random -Minimum -0.05 -Maximum 0.05)
        $lon = $lonBase + (Get-Random -Minimum -0.05 -Maximum 0.05)
        
        $sensorBody = @{
            vehiculoId = $v
            latitud = $lat
            longitud = $lon
            velocidad = Get-Random -Minimum 20 -Maximum 90
            combustible = [math]::Round((Get-Random -Minimum 10 -Maximum 50), 1)
            temperatura = Get-Random -Minimum 60 -Maximum 85
            consumoPromedio = 2.0
        } | ConvertTo-Json

        Invoke-RestMethod -Uri "$backendUrl/sensores" -Method Post -Headers $headers -Body $sensorBody -ContentType "application/json" | Out-Null
    }
}

Write-Host "Historico generado." -ForegroundColor Green
Write-Host "Iniciando transmision en tiempo real (20 iteraciones)..." -ForegroundColor Yellow

# 4. Bucle limitado a 20 iteraciones (simulando movimiento en Bogota)
for ($j = 0; $j -lt 20; $j++) {
    foreach ($v in $vehiculos) {
        $latBase += (Get-Random -Minimum -0.001 -Maximum 0.001)
        $lonBase += (Get-Random -Minimum -0.001 -Maximum 0.001)
        
        # Generamos combustible aleatorio. Algunos bajan para que salten las alertas.
        $combustible = [math]::Round((Get-Random -Minimum 0.2 -Maximum 3.0), 1)

        $sensorBody = @{
            vehiculoId = $v
            latitud = $latBase
            longitud = $lonBase
            velocidad = Get-Random -Minimum 0 -Maximum 80
            combustible = $combustible
            temperatura = Get-Random -Minimum 65 -Maximum 95
            consumoPromedio = 2.0
        } | ConvertTo-Json

        Invoke-RestMethod -Uri "$backendUrl/sensores" -Method Post -Headers $headers -Body $sensorBody -ContentType "application/json" | Out-Null
        
        if ($combustible -lt 2.0) {
            Write-Host "Enviado $v -> ALERTA: Combustible $combustible L (Autonomia: $([math]::Round($combustible/2, 2)) h)" -ForegroundColor Red
        } else {
            Write-Host "Enviado $v -> Normal: Combustible $combustible L" -ForegroundColor Gray
        }
    }
    Start-Sleep -Seconds 1
}

Write-Host "Simulacion finalizada exitosamente." -ForegroundColor Green