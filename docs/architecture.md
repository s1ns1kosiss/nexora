# Arquitectura de Nexora

## Visión general

Nexora es una Plataforma de Inteligencia de Software que actúa como un Arquitecto de Software Virtual.
Utiliza IA para analizar requerimientos, diseñar arquitecturas, estimar costos y generar propuestas.

## Arquitectura del sistema

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Frontend   │────▶│   Backend    │────▶│  AI Engine   │
│  Next.js    │     │   NestJS     │     │  FastAPI     │
│  :3000      │     │   :4000      │     │  :8000       │
└─────────────┘     └──────┬───────┘     └──────────────┘
                           │                     │
                           ▼                     ▼
                     ┌──────────┐        ┌──────────┐
                     │PostgreSQL│        │  Redis   │
                     └──────────┘        └──────────┘
```

## Componentes

### Frontend (Next.js)
- Renderizado del lado del servidor con React
- TailwindCSS + componentes Shadcn UI
- Capa de cliente API con autenticación

### Backend (NestJS)
- Arquitectura modular por dominios
- Autenticación JWT con Passport
- Prisma ORM para acceso a base de datos
- Diseño de API RESTful

### AI Engine (FastAPI)
- Orquestación de IA en Python
- Capa de abstracción de proveedores (Gemini, OpenAI, Claude)
- Motores de análisis por dominio
- Formateo estructurado de respuestas

## Flujo de datos

1. El usuario crea un proyecto y envía requerimientos
2. El backend almacena los requerimientos y crea una conversación
3. El frontend envía los requerimientos al AI Engine
4. El AI Engine analiza y devuelve información estructurada
5. El backend persiste los resultados del análisis
6. El usuario puede solicitar arquitectura, costos, riesgos, reportes

## Módulos del dominio

- Autenticación (basada en JWT)
- Usuarios y Organizaciones
- Proyectos y Requerimientos
- Conversaciones y Mensajes
- Motor de Arquitectura
- Motor Financiero
- Motor de Riesgos
- Generador de Reportes
