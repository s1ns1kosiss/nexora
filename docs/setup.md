# Guía de Configuración de Nexora

## Requisitos previos

- Node.js >= 18
- Python >= 3.11
- PostgreSQL >= 15
- Redis (opcional, para caché)

## Inicio rápido

### 1. Clonar e instalar dependencias

```bash
cd nexora

# Instalar dependencias del workspace
npm install

# Instalar dependencias de Python
cd apps/ai-engine
pip install -r requirements.txt
cd ../..
```

### 2. Configurar base de datos

```bash
# Crear base de datos PostgreSQL
createdb nexora

# Ejecutar migraciones de Prisma
npm run db:migrate

# Cargar datos de demostración
npm run db:seed
```

### 3. Configurar entorno

```bash
# Backend
cp apps/backend/.env.example apps/backend/.env
# Editar DATABASE_URL y JWT_SECRET

# Frontend
cp apps/frontend/.env.example apps/frontend/.env.local
# Las URLs de API están preconfiguradas para desarrollo local

# AI Engine
cp apps/ai-engine/.env.example apps/ai-engine/.env
# Agregar GEMINI_API_KEY para funciones de IA
```

### 4. Iniciar servidores de desarrollo

```bash
# Iniciar todos los servicios (desde la raíz)
npm run dev

# O iniciar individualmente:

# Frontend (http://localhost:3000)
cd apps/frontend && npm run dev

# Backend (http://localhost:4000)
cd apps/backend && npm run dev

# AI Engine (http://localhost:8000)
cd apps/ai-engine && uvicorn main:app --reload --port 8000
```

### 5. Acceder a la aplicación

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api
- AI Engine: http://localhost:8000/docs
- Documentación Backend API: http://localhost:4000/api (Swagger)

## Credenciales de demostración

Después de ejecutar el seed: `demo@nexora.ai` / `password123`

## Estructura del proyecto

```
nexora/
├── apps/
│   ├── frontend/        # Aplicación web Next.js
│   ├── backend/         # Servidor API NestJS
│   └── ai-engine/       # Servicios de IA Python FastAPI
├── packages/
│   ├── ui/              # Componentes React compartidos
│   ├── types/           # Tipos TypeScript compartidos
│   └── config/          # Configuraciones compartidas
├── database/            # Scripts de base de datos
└── docs/                # Documentación
```

## Variables de entorno

### Backend (.env)
| Variable | Descripción |
|---|---|
| DATABASE_URL | Cadena de conexión a PostgreSQL |
| JWT_SECRET | Secreto para firmar JWT |
| JWT_EXPIRATION | Tiempo de expiración del token |
| PORT | Puerto del servidor (por defecto: 4000) |
| FRONTEND_URL | Origen permitido para CORS |

### Frontend (.env.local)
| Variable | Descripción |
|---|---|
| NEXT_PUBLIC_API_URL | URL del backend API |
| NEXT_PUBLIC_AI_ENGINE_URL | URL del AI Engine |

### AI Engine (.env)
| Variable | Descripción |
|---|---|
| GEMINI_API_KEY | Clave API de Google Gemini |
| REDIS_URL | Cadena de conexión a Redis |
| BACKEND_URL | URL del backend API |

## Endpoints de API

### Autenticación
- POST /api/auth/register - Crear cuenta
- POST /api/auth/login - Iniciar sesión
- GET /api/auth/me - Usuario actual

### Proyectos
- GET /api/projects?organizationId=xxx - Listar proyectos
- POST /api/projects - Crear proyecto
- GET /api/projects/:id - Obtener proyecto
- PATCH /api/projects/:id - Actualizar proyecto
- DELETE /api/projects/:id - Eliminar proyecto

### AI Engine
- POST /api/analyze - Analizar requerimientos
- POST /api/architecture - Generar arquitectura
- POST /api/financial - Estimar costos
- POST /api/risk - Evaluar riesgos
- POST /api/report - Generar reporte
