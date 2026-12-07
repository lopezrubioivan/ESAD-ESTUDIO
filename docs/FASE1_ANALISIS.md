# FASE 1 — Análisis de documentos y arquitectura técnica

## 1. Estructura oficial de las pruebas (ESAD Murcia — Especialidad Interpretación)
Fuente: `../CRITERIOS CALIFICACIÓN PRUEBAS ACCESO 2026-27-2.pdf`

### Primer Ejercicio (Prueba teórica — común a todas las especialidades)
- **Formato**: Un breve fragmento de un texto dramático perteneciente a uno de los 16 autores/obras del repertorio oficial en castellano, acompañado de:
  - **40 preguntas tipo test** sobre el teatro como género, sus manifestaciones y los autores más relevantes de su historia.
  - **2 preguntas de análisis y comentario de texto** sobre ese mismo fragmento (contenido: tema, argumento, conflicto, personajes, ideas; forma: estructura, lenguaje, recursos estilísticos, género dramático y contexto histórico, social y artístico).
- **Calificación**:
  - Escala oficial **0–10** (equivalente a **0–100 puntos** en los simulacros):
    - Test (40 preguntas): **40 puntos** (4 puntos en escala 0–10). Acierto `+1`, cada 2 errores anulan 1 acierto (`-0,5` por error), blanco `0`.
    - Pregunta de desarrollo 1: **30 puntos** (3 puntos en escala 0–10).
    - Pregunta de desarrollo 2: **30 puntos** (3 puntos en escala 0–10).
    - Ortografía en desarrollo: penalización de **0,2 puntos por falta**.
  - **Carácter eliminatorio**: Se supera con puntuación ≥ **5** (50/100). Representa el **50 % de la nota final**.

### Segundo Ejercicio (Especialidad Interpretación — Prueba práctica)
- Carácter eliminatorio (media ≥ 5 sobre 10) y **50 % restante de la nota final**.
- Áreas: **Danza y Expresión Corporal**, **Voz y Canto**, e **Interpretación** (al menos 2 propuestas escénicas, mínimo 1 texto de los 22 monólogos recomendados).

---

## 2. Relación de los 17 temas y correspondencia exacta (Temas 1–16)
Fuente: `../BLOQUE B. Autores y obras más relevantes del teatro en lengua castellana.pdf` y `../CRITERIOS CALIFICACIÓN PRUEBAS ACCESO 2026-27-2.pdf`.

- **Tema 0**: El teatro como género dramático: elementos fundamentales, manifestaciones y bases teóricas *(sin obra fija; cualquiera de las 16)*
- **Tema 1**: Lope de Vega — *Fuenteovejuna*
- **Tema 2**: Tirso de Molina — *Don Gil de las calzas verdes*
- **Tema 3**: Pedro Calderón de la Barca — *La vida es sueño*
- **Tema 4**: Leandro Fernández de Moratín — *El sí de las niñas*
- **Tema 5**: José Zorrilla — *Don Juan Tenorio*
- **Tema 6**: Jacinto Benavente — *La malquerida*
- **Tema 7**: Ramón María del Valle-Inclán — *Luces de Bohemia*
- **Tema 8**: Federico García Lorca — *Yerma*
- **Tema 9**: Miguel Mihura — *Ninette y un señor de Murcia*
- **Tema 10**: Antonio Buero Vallejo — *El tragaluz*
- **Tema 11**: Alfonso Sastre — *La taberna fantástica*
- **Tema 12**: Fernando Arrabal — *El triciclo*
- **Tema 13**: José Ramón Fernández — *Nina*
- **Tema 14**: Juan Mayorga — *La tortuga de Darwin*
- **Tema 15**: Angélica Liddell — *El matrimonio Palavrakis*
- **Tema 16**: Itziar Pascual — *Pared*

---

## 3. Criterios de evaluación del Primer Ejercicio
1. Reconocer los elementos dramáticos del texto.
2. Valorar los aspectos estéticos, lingüísticos y estilísticos.
3. Situar las obras y los autores en su contexto histórico.
4. Identificar los principales movimientos y creadores dramáticos.
5. Conocer los estilos, tendencias y movimientos clave en la literatura dramática española en sus aspectos artísticos, culturales y sociales.

---

## 4. Arquitectura técnica aprobada
- **Frontend**: React 18 + Vite + Tailwind CSS + Lucide Icons.
- **Base de datos y Auth**: Proyecto independiente en **Supabase** (PostgreSQL + Auth + RLS).
- **Notificaciones**: Vercel Serverless Function (`/api/send-notification`) vía **SMTP dedicado** (coste 0 €, privacidad sin servicios de marketing).
- **Hosting**: Vercel.
