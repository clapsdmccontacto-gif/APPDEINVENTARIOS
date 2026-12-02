# Prompt: App de toma de inventario por lotes

> Copia todo lo que está debajo de la línea y pégalo en la herramienta de IA que uses para
> generar apps. Adjunta junto al prompt el Excel del catálogo y el JSON de ubicaciones.

---

Crea una aplicación web de **toma de inventario físico por lotes**, en español, con un diseño
**limpio, elegante y profesional**, pensada para usarse en celulares dentro de una bodega y en
computador por los encargados. Debe ser muy fácil de usar, con botones grandes, buen contraste
y modo claro/oscuro automático.

## Datos de entrada

1. **Catálogo de inventario (Excel)** que sube el encargado. Formato (primera hoja, primera
   fila con encabezados; los textos traen espacios al final que hay que recortar):
   `CODIGO | FAMILIA | NOMBRE | MARCA | U/M | SALDO E1 | SALDO E2 | SALDO E3`.
   - Usar `CODIGO` como clave, `NOMBRE` como descripción, `U/M` como unidad.
   - `SALDO E1` y `SALDO E2` son el saldo del sistema por bodega. Celdas vacías = 0.
   - **Solo se inventarían las bodegas E1 y E2**; E3 se ignora.
   - El archivo de ejemplo trae solo la familia N, pero el inventario real tiene todas las
     familias y muchos más códigos con el mismo formato.
2. **Ubicaciones (JSON)** exportadas de un mapa de bodega (`schemaName:
   warehouse-layout-multiitem-v8`). Usar `locationItems[]` → `codigo` + `humanLabel`
   (ej. "Rack 1 · Sección 1 · Altura 4", "POSTES 10 X 350") para saber dónde está cada
   producto. Un código puede tener varias ubicaciones. No todos los productos tienen ubicación.

## Lotes

- Al crear un inventario, la app solo le pregunta al encargado **la cantidad de lotes** y
  crea esa cantidad de lotes **vacíos** (Lote 01, Lote 02…), **sin ningún código asignado**.
  El Excel se usa solo como catálogo para buscar productos y comparar con el sistema.
- Una vez tomado el lote, **los códigos del lote son los que se van agregando al contar**.
  Si un código ya fue contado en otro lote de la misma bodega, avisar para evitar duplicados.
- Cada lote tiene número y **sección de bodega** (calculada con las ubicaciones de los
  productos contados en él, o escrita a mano por un encargado).
- En el consolidado, poder ver los productos del catálogo que **no se contaron en ningún lote**.
- Los lotes se muestran como **tarjetas** en una grilla, con el estado **en vivo** por bodega
  (E1 y E2) y quién lo está trabajando. Estados: **Libre, En curso, Terminado,
  No inventariado**. Filtros por estado y bodega, y buscador por lote, código o producto.
- Un lote puede ser **compartido**: si está en curso, otro auditor puede unirse como apoyo.

## Usuarios y roles

- Cada persona tiene su usuario (usuario + PIN) y trabaja desde su propio dispositivo.
- **Auditores** (personal de contabilidad): toman lotes y cuentan.
- **Encargados** (2 usuarios): ven todos los inventarios en tiempo real, los informes y
  administran usuarios, inventarios y lotes.
- La **contraparte de bodega** no tiene usuario: se escribe su nombre al tomar el lote.

## Flujo del auditor

1. **Tomar lote:** toca la tarjeta → elige bodega **E1 o E2** → abajo aparece su usuario como
   auditor responsable → escribe el nombre de la **contraparte de bodega** → botón
   **Confirmar y tomar lote**.
2. **Identificación:** muestra inventario seleccionado (habrá varios inventarios), número de
   lote, sección de bodega del lote, contraparte de bodega, auditor responsable (la cuenta que
   inició sesión) y fecha y hora de inicio. Botón **Siguiente**.
3. **Conteo:**
   - Lectura de códigos con la **mejor tecnología disponible**: cámara en vivo (BarcodeDetector
     nativo y ZXing como respaldo, con linterna si el equipo la tiene), lectura desde una foto
     y compatibilidad con pistolas lectoras USB/Bluetooth (escriben el código + Enter).
   - Búsqueda por **código o descripción** para agregar manualmente.
   - Al elegir el producto se muestra código, descripción y U/M; se ingresa **ubicación
     (opcional, sugerida desde el JSON)**, **cantidad contada** y **observaciones**.
   - Se trabaja con **un solo dispositivo** y se llevan **dos conteos separados**: uno de
     **Auditoría** y otro de **Bodega** (un selector indica a quién pertenece cada registro).
     Ambos registros se guardan para tener el informe de bodega y el de auditoría.
   - El lote empieza vacío. La búsqueda y el escaneo son siempre sobre todo el catálogo, y
     cada producto contado se agrega a la lista del lote, con conteo de auditoría, de bodega
     y estado (falta un conteo, coinciden, diferencia).
4. **Conciliación:** compara auditoría vs bodega, muestra diferencias, permite fijar la
   cantidad acordada por producto y exige que **ambas partes confirmen que están de acuerdo**.
5. **Informe:** inventario, lote, bodega, sección, auditor, contraparte de bodega, hora de
   inicio, hora de término, productos contados (auditoría, bodega, acordado, saldo sistema,
   diferencia), productos sin conteo y **conclusiones**. Dos acciones:
   - **Terminar lote:** se cierra; solo un encargado puede reabrirlo para recontar.
   - **Liberar lote:** vuelve a Libre para que otra persona lo retome (conserva lo contado).

## App de encargados

- **En vivo:** avance de E1 y E2, lotes en curso con auditor, contraparte, paso actual,
  progreso y última actividad; feed de registros en tiempo real; grilla de lotes.
- **Lotes:** reabrir para recontar, liberar, marcar no inventariado, editar nombre/sección,
  ver historial.
- **Informes:** por lote y consolidado (saldo sistema vs contado en E1 y E2 con diferencias),
  exportables a Excel.
- **Inventarios:** crear (subiendo el Excel e indicando la cantidad de lotes), cerrar,
  reabrir, eliminar; opción de **conteo ciego** (ocultar el saldo del sistema al contar).
- **Usuarios** y **Ajustes** (cargar JSON de ubicaciones, respaldo).

## Requisitos técnicos

- Sincronización en **tiempo real** entre dispositivos (por ejemplo Firebase Firestore) y
  funcionamiento con mala señal (guardar en el teléfono y sincronizar al volver la conexión).
- Tomar un lote debe ser una operación atómica para que dos personas no tomen el mismo lote
  al mismo tiempo sin saberlo.
- Responsive: primero celular; sin desplazamiento horizontal.
- Todo en español de Chile, fechas `dd-mm-aaaa hh:mm`.
