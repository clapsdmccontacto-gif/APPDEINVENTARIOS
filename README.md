# Toma de Inventario · conteo por lotes (E1 / E2)

App web de un solo archivo (`index.html`) para inventariar por lotes con doble conteo
(auditoría + bodega), estado de lotes en vivo, panel para encargados e informes.

Funciona en celular, tablet y computador, **también sin internet** (ver «Sin internet» más abajo).
No necesita tienda de apps: se abre en el navegador (Chrome recomendado) y conviene instalarla con
"Agregar a pantalla de inicio".

---

## 1. Probarla ahora (modo local)

Abre `index.html` en Chrome. Viene con datos de demostración:

| Usuario | Rol | PIN |
|---|---|---|
| `admin1`, `admin2` | Encargado (panel en vivo, informes, administración) | 1234 |
| `auditor1`, `auditor2` | Auditor (toma lotes y cuenta) | 1234 |

En modo local los datos quedan **solo en ese navegador**. Para ver el "en vivo", abre dos
pestañas: una con `admin1` y otra con `auditor1`.

## 2. Usarla de verdad en varios dispositivos (Firebase, gratis)

1. Entra a <https://console.firebase.google.com> → **Crear proyecto**.
2. **Compilación → Firestore Database → Crear base de datos** (modo producción, región
   `southamerica-east1` o la más cercana).
3. En Firestore → **Reglas**, pega el contenido de `firestore.rules` y publica.
4. **Compilación → Authentication → Comenzar → Método de acceso → Anónimo → Habilitar.**
5. **Configuración del proyecto (engranaje) → Tus apps → Web `</>`** → registra la app y copia
   el bloque `firebaseConfig`.
6. Edita `index.html` (en GitHub: abre el archivo → ícono del lápiz), busca
   `const FIREBASE_CONFIG = null;` y reemplázalo por tu configuración:

   ```js
   const FIREBASE_CONFIG = {
     apiKey: "AIza...",
     authDomain: "tu-proyecto.firebaseapp.com",
     projectId: "tu-proyecto",
     storageBucket: "tu-proyecto.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abc123"
   };
   ```

7. Publica la app en internet con **https** (la cámara solo funciona con https):
   - **GitHub Pages (más fácil, ya está en este repositorio):** en GitHub →
     **Settings → Pages → Build and deployment → Source: Deploy from a branch →
     Branch: `main` / `(root)` → Save**. En uno o dos minutos queda en
     <https://clapsdmccontacto-gif.github.io/APPDEINVENTARIOS/>. Cada cambio que subas a
     `main` se publica solo.
   - **Firebase Hosting:** el repositorio ya trae `firebase.json`. Con el repositorio
     descargado en tu computador:

     ```bash
     npm install -g firebase-tools
     ```

     ```bash
     firebase login
     ```

     ```bash
     firebase deploy --project TU-PROYECTO
     ```

     Eso publica la app y también las reglas de `firestore.rules`.
   - **Netlify:** <https://app.netlify.com/drop> → arrastra la carpeta → te da un link.

8. Abre el link. La primera vez pedirá **crear el primer encargado**. Desde
   **Panel → Usuarios** se crean el segundo encargado y los auditores de contabilidad.
9. **Panel → Inventarios → Nuevo inventario** → sube el Excel del catálogo.

Con Firebase, cada conteo se ve al instante en todos los dispositivos, y si se corta la
señal en la bodega, todo se guarda en el equipo y se envía solo al volver la conexión.

**Pasar datos del modo local a la nube:** en modo local, *Ajustes → Exportar respaldo*;
luego, conectado a Firebase, *Ajustes → Importar respaldo*.

---

## 3. Cómo funciona

### Excel del catálogo
Lee la primera hoja y busca los encabezados (sin importar mayúsculas ni espacios):
`CODIGO`, `NOMBRE` (o `DESCRIPCION`), `U/M`, `SALDO E1`, `SALDO E2` (también `FAMILIA`, `MARCA`).
`SALDO E3` se ignora: solo se inventarían E1 y E2. Los códigos duplicados se suman.

### Lotes
Al crear el inventario la app solo pregunta **¿Cuántos lotes quieres?** y crea esa cantidad
de lotes **vacíos** (Lote 01, Lote 02…), sin códigos asignados. El Excel solo se usa como
catálogo para buscar los productos y comparar con el saldo del sistema.

Cuando alguien toma un lote, los productos que va contando quedan agregados a ese lote. Si un
código ya se contó en otro lote de la misma bodega, la app lo avisa ("Ya contado en E1 en
lote 03") para evitar contarlo dos veces. Si de verdad está en dos lugares, se suman.

Los lotes se pueden ver como **tarjetas** (con el estado de E1 y E2, quién cuenta y cuántos
productos lleva) o como **mapa**: una casilla por lote con su número, coloreada según su estado
en la bodega E1 (gris libre, azul en curso, verde terminado, rojo no inventariado). Como casi todo
se cuenta en E1, los contadores de estado y el mapa miran E1; el estado de E2 se ve en las tarjetas
y al abrir el lote. Con más de 40 lotes la app abre el mapa por defecto.

La **sección de bodega** de cada lote se calcula sola con las ubicaciones de los productos
contados en él. El encargado también puede escribirla a mano (por ejemplo "Rack 1 a 3")
desde *Panel → Lotes → abrir el lote → Editar nombre y sección*.

En *Informes → Consolidado*, el filtro **Solo sin contar** muestra los productos del catálogo
que todavía no se cuentan en ningún lote.

### Estados del lote (por bodega E1 y E2, en vivo)
`Libre` → `En curso` → `Terminado`, o `No inventariado` (lo marca el encargado, o se marca
solo al cerrar el inventario con lotes que nadie tomó). Un lote en curso puede ser
**compartido**: otro auditor se une como apoyo y sus conteos se suman.

### Flujo del auditor
1. Elige el lote → la bodega (E1/E2) → ve su usuario como auditor responsable → escribe el
   nombre de la **contraparte de bodega** → *Confirmar y tomar lote*.
2. **Identificación:** inventario, lote, bodega, contraparte, auditor, fecha y hora de inicio.
3. **Conteo:** el lote empieza vacío y cada producto contado se agrega a él. Se puede escanear con la cámara (lector nativo del navegador o ZXing), leer desde una
   foto, usar una pistola lectora USB/Bluetooth (escribe y da Enter), o buscar por código o
   descripción. Por producto: cantidad, ubicación (opcional, sugerida) y observaciones.
   Un selector indica si se registra el conteo de **Auditoría** o de **Bodega**: quedan los
   dos registros por separado en el mismo dispositivo. *Escaneo rápido* suma 1 por lectura.
4. **Conciliación:** compara ambos conteos, se resuelve cada diferencia con la cantidad
   acordada y **ambas partes confirman** que están de acuerdo (si los conteos cambian después,
   se pide confirmar de nuevo). La confirmación se marca en verde al instante y se guarda en la
   nube en segundo plano, también sin señal.
5. **Informe:** datos del lote, hora de inicio y término, la **cantidad total contada** del lote
   (suma de las cantidades acordadas de todos sus productos: es el número que se anota en el papel
   del lote), productos contados (auditoría, bodega, acordado, sistema, diferencia) y conclusiones.
   Al tocar *Terminar lote* se vuelve a mostrar el total antes de confirmar.
   *Terminar lote* lo cierra (solo un encargado puede reabrirlo). *Liberar lote* lo deja libre
   para otra persona y conserva lo contado.

**Conteo ciego** (opcional por inventario): el saldo del sistema no se muestra al contar,
solo en el informe.

### Lectura de códigos de barras
Las etiquetas de bodega usan **Code 128** con el mismo código del producto (por ejemplo `A1303`).
La app los lee de tres formas:
- **Cámara:** usa el lector del sistema si el navegador lee Code 128 (Chrome en Android); si no,
  usa zxing-cpp en WebAssembly, que viene incluido en `assets/zxing/` (iPhone, Windows, etc.).
  Tiene linterna y zoom cuando el teléfono los ofrece, y un campo para escribir el código si no lee.
  **La cámara solo funciona abriendo la app desde https** (el link de GitHub Pages); en la vista
  previa de claude.ai o abriendo el archivo directamente no hay cámara.
- **Foto:** saca una foto a la etiqueta y la app lee el código.
- **Pistola lectora USB o Bluetooth:** funciona aunque no esté seleccionado el campo de búsqueda.

Con **Escaneo rápido** activado, la cámara queda abierta y cada lectura suma 1 al conteo
seleccionado (para volver a sumar el mismo código, sácalo del recuadro un momento).

Si un código no está en el catálogo del inventario, la app lo avisa, muestra la descripción y
ubicación que tenga en el archivo de ubicaciones, y permite buscarlo por descripción o contarlo igual
(queda marcado como «fuera del catálogo» en el informe).

El total del lote también se ve mientras se cuenta (arriba, junto a los productos), en las
tarjetas de lote, en la ficha del lote del encargado y en el Excel (hoja Lotes, columna *total contado*).

### Panel de encargados
- **En vivo:** avance E1/E2, quién está contando qué lote, con quién, en qué paso y hace
  cuánto tuvo actividad; feed de cada registro y grilla de lotes.
- **Lotes:** tabla completa; al abrir un lote: liberar, cerrar, reabrir para recontar
  (conservando o borrando conteos), marcar no inventariado, editar nombre/sección, historial.
- **Informes:** por lote y consolidado (sistema vs contado en E1 y E2), con dos formatos:
  - **Informe PDF** formal, listo para imprimir o enviar. El de lote trae los datos del lote, la
    cantidad total contada, el detalle de productos con totales, las conclusiones y líneas de firma
    para el auditor y la contraparte. El consolidado trae el avance, los lotes inventariados y el
    consolidado por producto (si en la pantalla Consolidado hay un filtro activo, el PDF sale con
    ese filtro).
  - **Excel** con 3 hojas: Consolidado, Conteos (auditoría y bodega por separado) y Lotes.

  El auditor también puede descargar el PDF o el Excel de su lote en el paso 4 (Informe).
- **Inventarios, Usuarios, Ajustes** (ubicaciones, conexión, respaldo).

### Ubicaciones
Vienen precargadas desde `respaldo_ubicaciones_bodega_4.json` (411 códigos, 313 ubicaciones).
Para actualizarlas: *Ajustes → Cargar JSON de ubicaciones* (mismo formato del mapa de bodega,
o un JSON simple `{"CODIGO": ["Rack 1 · Sección 2 · Altura 3"]}`).

---

### Sin internet
La bodega puede tener mala señal o ninguna. La app está hecha para seguir funcionando igual:
- **Todo se guarda primero en el equipo** (tomar un lote, contar, conciliar, terminar, liberar) y la
  app sigue al instante, sin esperar a la nube. Cuando vuelve la señal, los cambios se envían solos.
- Arriba se ve el estado: verde **En línea**, ámbar **Enviando…** (con la cantidad de cambios por
  enviar) o rojo **Sin conexión**. Al terminar de enviar aparece «Listo: lo guardado sin señal ya
  se envió a la nube».
- **La app abre sin internet**: queda guardada en el equipo, junto con el lector de códigos de barras
  y el generador de PDF. Para eso hay que **abrirla una vez con internet** en cada equipo (idealmente
  antes de entrar a la bodega) e iniciar sesión.
- Si la señal es muy lenta, tomar un lote espera la nube hasta 6 segundos y luego sigue sin ella.
- Recomendación para tablets y teléfonos: instalar la app con *Agregar a pantalla de inicio* (Chrome
  en Android, Safari en iPhone/iPad). Así el sistema no borra los datos guardados del navegador.
- No borrar los datos del navegador ni usar modo incógnito mientras haya cambios **por enviar**.
- Si dos personas toman el mismo lote sin señal al mismo tiempo, al volver la conexión queda la
  última toma enviada (con señal, la app lo impide). Los conteos nunca se pierden: cada registro es
  independiente.

### Actualizaciones
Cada vez que se sube una versión nueva a GitHub, la app abierta muestra el aviso **«Hay una versión
nueva de la app»** con un botón *Actualizar* (revisa al volver a la pestaña y cada 5 minutos). La
versión instalada aparece en la pantalla de ingreso y en *Ajustes*. GitHub Pages puede tardar hasta
10 minutos en entregar la versión nueva.

## 4. Capacidad de la base de datos (Firestore)
La base aguanta de sobra el tamaño de un inventario: cada registro de conteo ocupa menos de 1 KB, así
que 100.000 conteos son unos 40 MB, frente a 1 GB gratis de almacenamiento. El catálogo se guarda en
bloques de 1.000 productos.

El límite real del plan gratuito (Spark) son las **operaciones por día**: 50.000 lecturas y 20.000
escrituras. Cada conteo es una escritura, y cada equipo abierto lo recibe como una lectura. Con 8
equipos y 3.000 conteos en el día ya son unas 24.000 lecturas, y cada vez que se abre la app se leen
de nuevo los conteos del inventario. En un día grande de inventario se puede pasar el límite, y en ese
caso Firestore deja de responder hasta el día siguiente.

Recomendación: en Firebase pasa el proyecto al plan **Blaze (pago por uso)** y crea una alerta de
presupuesto. Mantiene las mismas cuotas gratis cada día y solo cobra lo que las supere, del orden de
centavos de dólar por día de inventario. La app ya reduce escrituras: la presencia «quién está
contando» se actualiza cada 2 a 3 minutos y no en cada registro.

## 5. Seguridad: qué tener en cuenta
- El acceso es con **usuario + PIN**; el PIN se guarda cifrado (hash), no en texto.
- La app pide usuario y PIN, pero las reglas de Firestore solo exigen la sesión anónima de
  Firebase. Alguien con conocimientos técnicos y el link podría leer o escribir la base sin
  pasar por la app. Para cerrarlo más: en Firebase, *Authentication → Configuración →
  Dominios autorizados* deja solo tu dominio, y activa *App Check*. El paso siguiente sería
  cambiar el ingreso por correo y contraseña de Firebase con reglas por rol.
- No compartas públicamente el link si el inventario es información sensible.
- **Este repositorio es público.** `index.html` trae precargadas las ubicaciones de bodega
  (códigos y descripciones) y un catálogo de ejemplo de la familia N con saldos. Si no quieres
  que se vean, cambia el repositorio a privado en *Settings → General → Danger Zone*
  (GitHub Pages con repositorio privado requiere un plan pago de GitHub; Firebase Hosting y
  Netlify no). La configuración de Firebase que pegues no es una clave secreta: está hecha
  para ir en la página, la protección son las reglas de Firestore.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La app completa (encargados y auditores) |
| `assets/ilustraciones/` | Ilustraciones del kit de diseño Índigo (deben quedar junto a `index.html`) |
| `sw.js` | Guarda la app en el equipo para que abra sin internet |
| `manifest.webmanifest`, `assets/icons/` | Permiten instalar la app en la pantalla de inicio |
| `assets/pdf/` | Generador de informes PDF (jsPDF y jsPDF-AutoTable, licencia MIT). Debe quedar junto a `index.html` |
| `assets/zxing/` | Lector de códigos de barras (zxing-cpp en WebAssembly, licencia MIT). Debe quedar junto a `index.html` |
| `version.json` | Número de la última versión publicada (lo usa el aviso de actualización) |
| `firestore.rules` | Reglas de seguridad para Firestore |
| `firebase.json` | Configuración para publicar con Firebase Hosting |
| `PROMPT.md` | Descripción completa de la app, para usar como prompt en otras herramientas |
