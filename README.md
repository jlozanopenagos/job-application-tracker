# Job Application Tracker (Localhost + Google Sheets)

Aplicación local en `http://localhost:5173` para gestionar postulaciones laborales, sincronizada dinámicamente con un Google Sheet de 22 columnas mediante **Google Apps Script** (sin hardcodear el ID de la hoja ni credenciales en el código).

## Características principales
- **Conexión dinámica sin hardcodeo:** pega la URL o ID de tu Google Sheet, la URL de tu Web App de Apps Script (`/exec`) y tu `API_TOKEN` directamente desde **Configuración** (se guardan únicamente en `localStorage`).
- **Capa de seguridad (`API_TOKEN`):** validación opcional mediante `PropertiesService` en Apps Script.
- **Protección para tu mentor:** al editar una postulación desde la app, nunca se sobrescribe la columna `Comentarios Mentor`; al sincronizar, los comentarios del mentor aparecen destacados en la tabla, Kanban y panel de detalle.
- **Texto largo controlado:** al escribir en Google Sheets, Apps Script fuerza `WrapStrategy.CLIP` y altura fija de fila (30 px) para que el texto completo de `Vacante` no desborde ni deforme tu hoja.
- **Dos vistas + métricas:** vista **Tabla**, tablero **Kanban** (con drag-and-drop), alertas de seguimientos próximos/vencidos y posible *ghosting* (>14 días), dashboard de efectividad por **Canal** y **Versión CV**, y exportación a **CSV / JSON**.

## Estructura esperada del Google Sheet (22 columnas)

Crea la fila 1 (`A1:V1`) con estos encabezados exactos. Se recomienda configurar el ajuste de texto de las filas de datos en modo **Recortar (Clip)** y altura de fila uniforme para que el campo `Vacante` no deforme la hoja.

| Col | Encabezado | Tipo / Uso |
|---|---|---|
| A | `ID` | Texto único generado por la app (ej. `APP-001`) |
| B | `Fecha Aplicación` | Fecha (`YYYY-MM-DD`) |
| C | `Empresa` | Texto corto |
| D | `Puesto` | Texto corto |
| E | `Estado` | `Por aplicar`, `Aplicado`, `Screening / RRHH`, `Prueba técnica`, `Entrevista técnica`, `Entrevista final`, `Oferta`, `Rechazado`, `Sin respuesta`, `Descartada por mí` |
| F | `Prioridad` | `Alta`, `Media`, `Baja` |
| G | `Match / Ajuste` | Numérico `1` a `5` |
| H | `Canal` | `LinkedIn`, `Referido`, `Web empresa`, `Get on Board`, `Indeed`, `Contacto directo`, `Otro` |
| I | `Versión CV` | Texto corto (ej. `CV_Frontend_EN_v2`) |
| J | `Idioma` | `Español`, `Inglés`, `Portugués`, `Otro` |
| K | `Tipo de Contrato` | `Tiempo completo`, `Contractor`, `Freelance`, `Pasantía` |
| L | `Modalidad` | `Remoto`, `Híbrido`, `Presencial` |
| M | `Ubicación` | Texto corto |
| N | `Rango Salarial` | Texto corto |
| O | `Link Vacante` | URL |
| P | `Contacto / Referido` | Texto corto / URL |
| Q | `Último Contacto` | Fecha (`YYYY-MM-DD`) |
| R | `Próximo Seguimiento` | Fecha (`YYYY-MM-DD`) |
| S | `Vacante` | Texto largo (respaldo completo de la oferta) |
| T | `Notas del Proceso` | Texto largo |
| U | `Comentarios Mentor` | Texto largo (solo lectura desde la app) |
| V | `Última Actualización` | Fecha y hora (`YYYY-MM-DD HH:mm`) |

## Cómo ejecutarlo localmente

1. Instala dependencias (en Windows PowerShell usa `npm.cmd`):
   ```powershell
   npm.cmd install
   ```
2. Despliega el backend en Google Apps Script siguiendo [`apps-script/SETUP.md`](./apps-script/SETUP.md).
3. Inicia la app en localhost:
   ```powershell
   npm.cmd run dev
   ```
4. Abre `http://localhost:5173`, pulsa **Conectar Google Sheet**, pega tu enlace del Sheet, la URL `/exec`, el nombre de la pestaña inferior (ej. `Sheet1` o `Aplicaciones`) y tu `API_TOKEN`; prueba la conexión y guarda.
