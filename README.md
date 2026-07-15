<div align="center">

# 📡 NetMonitor

**Sistema profesional de monitoreo de red y sistema en tiempo real**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/TU_USUARIO/netmonitor/ci.yml?style=flat-square&label=CI)](../../actions)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

*Desarrollado como proyecto académico en el programa de Ingeniería en Sistemas Computacionales*  
*Tecnológico Nacional de México, Campus Tehuacán*

![Dashboard Preview](docs/preview.png)

</div>

---

## ✨ Características

| Módulo | Descripción |
|--------|-------------|
| ⚡ **CPU** | Uso en tiempo real, carga por núcleo, temperatura |
| 🧠 **RAM** | Memoria usada/libre, swap, historial |
| 💾 **Disco** | Particiones, I/O de lectura/escritura |
| 🌐 **Red** | Tráfico ↓↑, interfaces, estadísticas acumuladas |
| 🔔 **Alertas** | Umbrales automáticos, historial, reconocimiento |
| 📊 **Gráficas** | Historial de 120s en tiempo real vía WebSocket |
| 🖥️ **Equipos** | Info del sistema local, interfaces de red |
| ⚙️ **Config** | Umbrales configurables, info de conexión |

## 🏗️ Arquitectura

```
netmonitor/
├── backend/                    # API REST + WebSocket (Node.js/Express)
│   ├── src/
│   │   ├── server.js           # Entry point, HTTP + WebSocket server
│   │   ├── routes/             # REST endpoints
│   │   │   ├── metrics.js      # /api/metrics/*
│   │   │   ├── devices.js      # /api/devices/*
│   │   │   ├── alerts.js       # /api/alerts/*
│   │   │   └── stats.js        # /api/stats/*
│   │   ├── services/
│   │   │   ├── MetricsCollector.js   # Recolección con systeminformation
│   │   │   ├── WebSocketManager.js   # Gestión de clientes WS
│   │   │   └── AlertsService.js      # Motor de alertas
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── utils/
│   │   │   └── logger.js
│   │   └── config/
│   │       └── index.js
│   └── tests/
│       └── metrics.test.js
│
├── frontend/                   # SPA React
│   └── src/
│       ├── App.jsx             # Router + providers
│       ├── contexts/           # MetricsContext (WS), AlertsContext
│       ├── components/
│       │   ├── layout/         # Layout, Topbar, Sidebar
│       │   ├── charts/         # RealtimeChart (Recharts)
│       │   └── metrics/        # MetricCard
│       └── pages/              # Dashboard, Procesos, Red, Equipos, Alertas, Config
│
├── docs/                       # Documentación adicional
├── .github/
│   ├── workflows/              # CI/CD (GitHub Actions)
│   └── ISSUE_TEMPLATE/
└── docker-compose.yml
```

## 🚀 Instalación rápida

### Requisitos
- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- Sistema operativo: Linux, macOS, o Windows

### 1. Clonar repositorio
```bash
git clone https://github.com/TU_USUARIO/netmonitor.git
cd netmonitor
```

### 2. Instalar dependencias
```bash
# Backend
cd backend && npm install

# Frontend (en otra terminal)
cd frontend && npm install
```

### 3. Configurar variables de entorno
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 4. Ejecutar en desarrollo
```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

## 🐳 Docker (opcional)

```bash
docker-compose up -d
```

## 🔌 API Reference

### REST Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | Estado del servidor |
| GET | `/api/metrics/current` | Snapshot completo de métricas |
| GET | `/api/metrics/cpu` | CPU + núcleos + temperatura |
| GET | `/api/metrics/ram` | Memoria + swap |
| GET | `/api/metrics/disk` | Disco + I/O |
| GET | `/api/metrics/network` | Red + interfaces |
| GET | `/api/metrics/processes` | Lista de procesos |
| GET | `/api/devices` | Equipos detectados |
| GET | `/api/devices/info` | Info detallada del sistema |
| GET | `/api/alerts` | Historial de alertas |
| PATCH | `/api/alerts/:id/acknowledge` | Reconocer alerta |
| PATCH | `/api/alerts/acknowledge-all` | Reconocer todas |
| DELETE | `/api/alerts/clear` | Limpiar alertas |
| GET | `/api/stats/summary` | Resumen de estadísticas |
| GET | `/api/stats/history` | Historial de métricas |

### WebSocket (`ws://localhost:3001/ws`)

**Mensajes del servidor:**
```json
{ "type": "connected", "data": { "id": "uuid", "message": "..." } }
{ "type": "metrics",   "data": { "cpu": {...}, "ram": {...}, "disk": {...}, "network": {...}, ... } }
{ "type": "pong",      "ts": 1700000000000 }
```

**Mensajes del cliente:**
```json
{ "type": "ping" }
{ "type": "subscribe", "channels": ["metrics", "alerts"] }
```

## ⚙️ Configuración

Edita `backend/.env`:

```env
PORT=3001
NODE_ENV=production
FRONTEND_URL=http://localhost:5173
METRICS_INTERVAL=1000       # ms entre recolecciones
MAX_HISTORY_POINTS=300      # puntos máx en historial

# Umbrales de alerta (%)
CPU_WARN_THRESHOLD=75
CPU_CRITICAL_THRESHOLD=90
RAM_WARN_THRESHOLD=80
RAM_CRITICAL_THRESHOLD=90
DISK_WARN_THRESHOLD=85
DISK_CRITICAL_THRESHOLD=95
```

## 🧪 Tests

```bash
cd backend && npm test
cd backend && npm run test -- --coverage
```

## 🚢 Despliegue en producción

```bash
# Build del frontend
cd frontend && npm run build

# El backend sirve los estáticos si configuras express.static
cd backend && NODE_ENV=production npm start
```

## 🤝 Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md) para detalles sobre el flujo de trabajo y estándares de código.

## 📄 Licencia

[MIT](LICENSE) — Pedro · Tecnológico Nacional de México, Campus Tehuacán

---

<div align="center">
<sub>Ingeniería en Sistemas Computacionales · TecNM Campus Tehuacán</sub>
</div>
