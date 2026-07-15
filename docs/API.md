# NetMonitor — Referencia de API

## Base URL

```
http://localhost:3001
```

## Autenticación

En esta versión, la API no requiere autenticación. Para producción se recomienda agregar JWT o API Keys mediante middleware.

---

## Health

### `GET /health`

Verifica el estado del servidor.

**Respuesta:**
```json
{
  "status": "OK",
  "uptime": 3600.5,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

---

## Métricas

### `GET /api/metrics/current`

Snapshot completo de todas las métricas del sistema.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "cpu":     { "usage": 34.5, "temperature": 58.2 },
    "ram":     { "total": 17179869184, "used": 8589934592, "percent": 50.0 },
    "disk":    [{ "mount": "/", "size": 512000000000, "used": 128000000000, "use": 25.0, "fs": "ext4" }],
    "network": { "download": 0, "upload": 0, "iface": "eth0" }
  }
}
```

### `GET /api/metrics/cpu`

Detalle completo de CPU.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "usage": 34.5,
    "cores": [{ "core": 0, "load": 28.1 }, { "core": 1, "load": 41.2 }],
    "info": {
      "manufacturer": "Intel", "brand": "Core i7-12700K",
      "speed": 3.6, "cores": 16, "physicalCores": 12
    },
    "temperature": 58.2
  }
}
```

### `GET /api/metrics/ram`

Memoria RAM y swap.

### `GET /api/metrics/disk`

Particiones y velocidad I/O.

### `GET /api/metrics/network`

Estadísticas de red e interfaces.

### `GET /api/metrics/processes`

Lista de procesos activos.

**Query params:**
| Param | Tipo | Default | Descripción |
|-------|------|---------|-------------|
| `limit` | number | 20 | Máx procesos |
| `sort` | string | `cpu` | Ordenar por `cpu` o `mem` |

---

## Dispositivos

### `GET /api/devices`

Lista de equipos detectados en la red local.

### `GET /api/devices/info`

Información detallada del sistema local: OS, CPU, RAM, BIOS, placa madre.

---

## Alertas

### `GET /api/alerts`

Lista de alertas con filtros opcionales.

**Query params:**
| Param | Tipo | Descripción |
|-------|------|-------------|
| `severity` | `warning` \| `critical` | Filtrar por severidad |
| `metric` | `cpu` \| `ram` \| `disk` | Filtrar por métrica |
| `unacknowledged` | `true` | Solo alertas no leídas |

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "id": "uuid",
        "severity": "critical",
        "metric": "cpu",
        "message": "CPU Usage is at 92.3% — CRITICAL threshold exceeded",
        "value": 92.3,
        "timestamp": 1700000000000,
        "acknowledged": false
      }
    ],
    "stats": { "total": 5, "critical": 1, "warning": 4, "unacknowledged": 3 }
  }
}
```

### `PATCH /api/alerts/:id/acknowledge`

Marca una alerta como leída.

### `PATCH /api/alerts/acknowledge-all`

Marca todas las alertas como leídas.

### `DELETE /api/alerts/clear`

Elimina todo el historial de alertas.

---

## Estadísticas

### `GET /api/stats/summary`

Resumen rápido del estado actual del sistema.

### `GET /api/stats/history`

Historial de métricas (últimos 5 minutos, 300 puntos).

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "cpu":       [{ "ts": 1700000000000, "v": 34.5 }],
    "ram":       [{ "ts": 1700000000000, "v": 50.2 }],
    "netRx":     [{ "ts": 1700000000000, "v": 12.3 }],
    "netTx":     [{ "ts": 1700000000000, "v": 2.1  }],
    "diskRead":  [{ "ts": 1700000000000, "v": 8.4  }],
    "diskWrite": [{ "ts": 1700000000000, "v": 3.2  }]
  }
}
```

---

## WebSocket

### Conexión

```javascript
const ws = new WebSocket('ws://localhost:3001/ws');
```

### Eventos del servidor → cliente

```json
// Al conectar
{ "type": "connected", "data": { "id": "uuid", "message": "NetMonitor WebSocket ready" } }

// Cada segundo — métricas completas
{
  "type": "metrics",
  "data": {
    "timestamp": 1700000000000,
    "cpu":  { "usage": 34.5, "cores": [...], "temperature": 58 },
    "ram":  { "total": 17179869184, "used": 8589934592, "percent": 50.0, "swap": {...} },
    "disk": { "percent": 25.0, "total": 512000000000, "used": 128000000000, "readSpeed": 8.4, "writeSpeed": 3.2, "partitions": [...] },
    "network":   { "download": 12.3, "upload": 2.1, "iface": "eth0", "totalRx": 5000000000, "totalTx": 1200000000 },
    "processes": { "total": 312, "running": 4, "sleeping": 308, "top": [...] },
    "os":        { "platform": "linux", "distro": "Ubuntu", "release": "22.04", "hostname": "myhost", "arch": "x64", "uptime": 86400 }
  }
}

// Respuesta a ping
{ "type": "pong", "ts": 1700000000000 }
```

### Comandos cliente → servidor

```json
{ "type": "ping" }
{ "type": "subscribe", "channels": ["metrics", "alerts"] }
```
