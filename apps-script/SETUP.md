# Despliegue de Google Apps Script (sin hardcodear el Sheet)

Sigue estos 5 pasos para conectar tu Google Sheet con la app local en `localhost`:

## Paso 1: Crear o abrir el proyecto de Apps Script
1. Abre tu Google Sheet (o ve a [script.google.com](https://script.google.com) si prefieres un script independiente que funcione con cualquier hoja de tu cuenta).
2. Si lo abres desde tu Google Sheet, haz clic en **Extensiones → Apps Script**.
3. Borra el contenido inicial de `Código.gs` y pega todo el contenido de [`Code.gs`](./Code.gs).
4. Guarda con **Ctrl + S**.

## Paso 2: Activar la capa de seguridad (`API_TOKEN`)
1. En el menú izquierdo del editor de Apps Script, ve a **Configuración del proyecto** (ícono de engranaje).
2. Baja hasta **Propiedades de la secuencia de comandos → Agregar propiedad**:
   - **Propiedad:** `API_TOKEN`
   - **Valor:** escribe una clave secreta personal (por ejemplo, una contraseña larga que recuerdes o generada).
   > **Tip rápido:** También puedes abrir el editor, seleccionar la función `generarTokenSeguro` arriba y pulsar **Ejecutar**; creará un token aleatorio automáticamente, lo guardará en `API_TOKEN` y lo mostrará en el **Registro de ejecución**.

## Paso 3: Desplegar como Aplicación web
1. Haz clic en **Implementar → Nueva implementación**.
2. En el ícono de engranaje junto a *Seleccionar tipo*, elige **Aplicación web**.
3. Configura exactamente así:
   - **Descripción:** `Job Application Tracker API`
   - **Ejecutar como:** `Yo (tu correo)`
   - **Quién tiene acceso:** `Cualquier persona` *(necesario para que el proxy local de Vite pueda llamar al endpoint sin sesión de navegador; la seguridad queda cubierta por tu `API_TOKEN`)*.
4. Haz clic en **Implementar**, autoriza los permisos de Google Sheets cuando te los pida y copia la **URL de la aplicación web** (termina en `/exec`).

## Paso 4: Conectar desde la app en localhost
1. Inicia la app local (`npm.cmd run dev`) y abre `http://localhost:5173`.
2. Haz clic en **Configuración / Conectar Google Sheet**.
3. Pega:
   - **URL o ID del Google Sheet** (el enlace completo de tu hoja).
   - **URL del Web App (Apps Script)** (la URL `/exec`).
   - **Nombre de la pestaña** (`Aplicaciones`).
   - **Token de seguridad** (el mismo `API_TOKEN` que configuraste en el Paso 2).
4. Pulsa **Probar conexión** y luego **Guardar y sincronizar**.

---

## Si editas `Code.gs` en el futuro
Cada vez que modifiques el código de Apps Script, debes crear una nueva versión del despliegue para que los cambios apliquen en la URL `/exec`:
1. Ve a **Implementar → Administrar implementaciones**.
2. Pulsa el ícono de **lápiz (Editar)**.
3. En **Versión**, selecciona **Nueva versión** y haz clic en **Implementar**.
