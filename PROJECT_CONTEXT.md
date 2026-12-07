# Proyecto: Simulacros ESAD Murcia (2027-2028) — Especialidad Interpretación

## Contexto y fuentes obligatorias
Los documentos de referencia se encuentran en la carpeta padre (`../`):
- `../CRITERIOS CALIFICACIÓN PRUEBAS ACCESO 2026-27-2.pdf`
- `../BLOQUE B. Autores y obras más relevantes del teatro en lengua castellana.pdf`

## Estado actual
- **FASE 1 (Análisis de documentos y arquitectura)**: COMPLETADA. Ver `docs/FASE1_ANALISIS.md`.
- **FASE 2 (Generación de 17 simulacros temáticos + 6 generales)**: COMPLETADA (23 simulacros, 920 preguntas test, 46 preguntas de desarrollo con rúbrica y `supabase/seed.sql` validados). Pendiente únicamente sustituir el marcador `[FRAGMENTO AUTORIZADO PENDIENTE DE AÑADIR]` en Tema 10 (*El tragaluz*, PDF sin texto extraíble) y Tema 14 (*La tortuga de Darwin*, archivo en carpeta era un TFM).
- **FASE 3 (Desarrollo de la aplicación web)**: COMPLETADA (`src/`, `api/send-notification.js`, `supabase/schema.sql` con RLS y triggers). Pendiente ejecutar `supabase/schema.sql` y `supabase/seed.sql` en el SQL Editor de Supabase y promover la cuenta de la profesora a `admin`.
- **FASE 4 (Pruebas)**: PENDIENTE.
- **FASE 5 (Puesta en marcha)**: PENDIENTE.

## Decisiones técnicas confirmadas
- **Frontend**: React 18 + Vite + Tailwind CSS + Lucide Icons.
- **Base de datos y Auth**: Nuevo proyecto independiente en **Supabase** (PostgreSQL + Auth + RLS).
- **Notificaciones por correo**: Vercel Serverless Function (`/api/send-notification`) vía **SMTP dedicado** (coste 0 €, máxima privacidad).
- **Despliegue**: Vercel.
- **Estética de referencia** (no estricta): `https://www.unestudio.art/` — minimalista, contemporánea, editorial, sin tópicos teatrales; tipografías `Bebas Neue` (títulos/display) + `Poppins` / `Roboto` (interfaz y lectura), paleta neutra de alto contraste (`#FFFFFF`, `#F4F4F4`, `#212121`, `#000000`) con acento sobrio.

## Reglas estrictas del proyecto
1. Correspondencia exacta 1:1 entre Temas 1–16 y sus 16 obras oficiales. Tema 0 sin obra fija (cualquiera de las 16).
2. **Fragmentos auténticos**: prohibido inventar diálogos, parafrasear o generar fragmentos de memoria. Para obras con derechos de autor vigentes (Temas 9–16), solicitar el texto o edición autorizada a la profesora, o dejar el marcador `[FRAGMENTO AUTORIZADO PENDIENTE DE AÑADIR]`.
3. **Sistema de puntuación**: 100 puntos totales = 40 test (`+1` acierto, `-0.5` error, `0` blanco) + 30 desarrollo 1 + 30 desarrollo 2 (`-0.2` por falta de ortografía).
4. **Privacidad/RGPD**: Cada alumno solo accede a sus propios datos (RLS); nadie puede registrarse como `admin` desde el cliente.
