# Guía de publicación y mantenimiento — Web de Powerlifting Cantabria

Esta web no necesita base de datos, ni servidor propio, ni programas de pago. Son páginas HTML que leen la información de unos archivos de tabla (CSV) de la carpeta `data/`. Para actualizar la web casi siempre basta con editar uno de esos archivos.

---

## 1. Publicar la web gratis (GitHub Pages)

GitHub Pages es gratuito, no pide tarjeta y no tiene cuotas. Lo único que necesitas es una cuenta de GitHub.

1. Crea una cuenta en https://github.com (gratis). Te recomiendo usar el correo del club.
   - Elige bien el nombre de usuario: formará parte de la dirección de la web. Si el usuario es `powerliftingcantabria`, la web quedará en `https://powerliftingcantabria.github.io`.
2. Pulsa **New repository** (botón verde «New»).
   - Nombre del repositorio: `TUUSUARIO.github.io` (por ejemplo, `powerliftingcantabria.github.io`). Con ese nombre la web queda en la raíz de la dirección.
   - Marca **Public** y pulsa **Create repository**.
3. En el repositorio vacío, pulsa **uploading an existing file**.
4. Descomprime el ZIP de la web en tu ordenador y arrastra **todo el contenido** de la carpeta (los archivos `index.html`, `atletas.html`… y las carpetas `assets` y `data`) a la ventana del navegador. Pulsa **Commit changes**.
5. Ve a **Settings → Pages**. En «Build and deployment», elige *Source: Deploy from a branch*, rama `main`, carpeta `/ (root)` y pulsa **Save**.
6. En uno o dos minutos la web estará en `https://TUUSUARIO.github.io`. Ese es el enlace público para compartir.

### Alternativa: Cloudflare Pages
También es gratuito. Entra en https://pages.cloudflare.com, crea una cuenta, elige **Upload assets**, sube la carpeta y obtendrás una dirección del tipo `powerlifting-cantabria.pages.dev`.

### Limitaciones de los planes gratuitos (y por qué no habrá cargos)
- **GitHub Pages**: hasta 1 GB por web y unos 100 GB de tráfico al mes. Una web como esta ocupa menos de 1 MB más las fotos. Si se superase, GitHub avisa; no cobra.
- **Cloudflare Pages**: tráfico ilimitado y 500 publicaciones al mes en el plan gratuito. No pide tarjeta.
- **Dirección**: será `…github.io` o `…pages.dev`. Un dominio propio (`powerliftingcantabria.es`) cuesta dinero y por eso no se ha contratado. Si algún día se compra, ambos servicios permiten conectarlo sin coste extra.
- **Formulario de contacto**: por defecto abre el programa de correo de quien escribe con el mensaje ya preparado para enviarlo a `powerliftingcantabria@gmail.com`. No usa ningún servicio externo. Ver el apartado 8 si se prefiere un envío directo.

---

## 2. Cómo editar archivos

Hay dos formas, las dos gratuitas:

- **Desde la web de GitHub** (la más sencilla): entra en el repositorio, abre la carpeta `data`, pulsa el archivo, pulsa el icono del lápiz (**Edit this file**), haz el cambio y pulsa **Commit changes**. En un par de minutos la web se actualiza sola.
- **Con Excel, LibreOffice o Google Sheets**: descarga el CSV, ábrelo, edítalo y guárdalo **como CSV UTF-8 delimitado por comas**. Después súbelo con **Add file → Upload files**, sustituyendo al anterior.

Reglas importantes para los CSV:
- No cambies los títulos de la primera fila.
- Las fechas siempre en formato `AAAA-MM-DD` (por ejemplo, `2027-03-14`).
- Los decimales con **punto**: `142.5`, no `142,5`. La web ya los muestra con coma.
- Si un texto lleva comas, ponlo entre comillas: `"Ganó la categoría, con récord"`. Excel lo hace solo.
- Los identificadores (`id`) van en minúsculas, sin tildes ni espacios, con guiones: `nombre-apellido1-apellido2`.

---

## 3. Añadir una competición

Archivo: `data/competiciones.csv`. Añade una fila:

| Columna | Qué poner | Ejemplo |
|---|---|---|
| id | identificador único | `2027-espana-junior` |
| nombre | nombre oficial | `Campeonato de España Junior` |
| fecha_inicio / fecha_fin | fechas | `2027-05-14` / `2027-05-16` |
| lugar | localidad (provincia) | `Ferrol (A Coruña)` |
| nivel | `AEP-1`, `AEP-2`, `AEP-3` o `EPF` (o `IPF`) | `AEP-1` |
| ambito | `Nacional`, `Regional`, `Iniciación` o `Internacional` | `Nacional` |
| division_evento | `Open`, `Junior`, `Sub-junior`, `Master` | `Junior` |
| enlace_aep | página del campeonato en powerliftingspain.es | `https://powerliftingspain.es/…` |
| enlace_acta | enlace directo al PDF o Excel de resultados | `https://powerliftingspain.es/wp-content/uploads/…` |

Si pones una fecha futura, la competición aparece en **Noticias → Próximas competiciones** como convocatoria.

## 4. Añadir resultados

Archivo: `data/resultados.csv`. Una fila por atleta y competición:

| Columna | Qué poner |
|---|---|
| fecha | fecha de la competición |
| temporada | año (`2027`) |
| competicion_id | el `id` de `competiciones.csv` |
| atleta_id | el `id` de `atletas.csv` |
| sexo | `F` o `M` |
| categoria_peso | `-52`, `-83`, `+84`, `+120`… |
| division | categoría en la que compitió: `Open`, `Junior`, `Sub-junior`, `Master 1`… |
| categoria_edad | categoría por edad ese año (sub-junior hasta 18 años, junior 19–23, open, master 1 desde 40) |
| posicion | puesto (`1`, `2`…). `DQ` si no hizo total; `Inv.` si fue invitado |
| peso_corporal | peso en báscula |
| sentadilla / press_banca / peso_muerto | mejor intento válido de cada movimiento. Déjalo vacío si no se sabe |
| total | total |
| puntos_gl | puntos IPF GL del acta (opcional) |
| fuente_desglose | `Acta AEP` normalmente |
| nota | texto breve opcional que se ve bajo la competición (por ejemplo, «Campeona de España Junior.») |

Los podios, medallas, mejores marcas, gráficas de evolución y contadores del palmarés se calculan solos a partir de esta tabla.

## 5. Añadir un atleta nuevo

Archivo: `data/atletas.csv`:

| Columna | Qué poner |
|---|---|
| id | `nombre-apellido1-apellido2` |
| nombre | nombre completo tal y como queréis que se vea |
| sexo | `F` o `M` |
| foto | ruta a la foto, por ejemplo `assets/img/atletas/nombre.jpg`. Solo con autorización. Si se deja vacío, se muestran las iniciales |
| instagram | usuario sin @ (opcional, solo si el atleta lo autoriza) |
| presentacion | una o dos frases sobre el atleta (opcional) |
| enlace_openpowerlifting | su perfil en openpowerlifting.org (opcional) |
| visible | `si`, o `no` para ocultarlo sin borrar sus datos |

Un atleta aparece en la web cuando tiene al menos un resultado en `resultados.csv`.

**Fotos de atletas**: crea la carpeta `assets/img/atletas/`, súbela con fotos cuadradas de unos 400 × 400 píxeles en JPG (menos de 150 KB) y escribe la ruta en la columna `foto`.

## 6. Añadir fotos a la galería

La galería se rellena sola: muestra todas las fotos que haya en la carpeta `assets/img/galeria` del repositorio. No hace falta tocar ningún CSV.

1. Reduce las fotos a unos 1600 píxeles de lado mayor y guárdalas en JPG (menos de 400 KB). Puedes usar https://squoosh.app, que es gratis y funciona en el navegador y en el móvil.
2. Ponles nombre con este formato: `AAAA-MM-DD_descripcion-con-guiones.jpg`. Por ejemplo, `2026-11-29_podio-elena-absoluto-ferrol.jpg`. La fecha sirve para ordenarlas por temporada y la descripción se convierte en el pie de foto («Podio elena absoluto ferrol»).
3. En GitHub entra en `assets` → `img` → `galeria`, pulsa **Add file → Upload files**, arrastra las fotos y pulsa **Commit changes**. Desde el móvil funciona igual, en el navegador.
4. En uno o dos minutos aparecen en la web.

Opcional: si quieres un pie de foto más cuidado o el nombre del fotógrafo, añade una fila en `data/galeria.csv` con `archivo` (nombre exacto), `titulo`, `fecha`, `competicion_id`, `autor` y `autorizada` = `si`. Para ocultar una foto sin borrarla, ponla con `autorizada` = `no`.

Sube solo fotos para las que tengas permiso del autor y de las personas que aparecen.

**Foto de portada**: sube una foto horizontal de competición con el nombre `portada.jpg` a `assets/img/`. Si no existe, la portada muestra el dibujo de las tres luces de juez.

## 7. Publicar una noticia

Archivo: `data/noticias.csv`: `fecha`, `titulo`, `resumen` (2–3 frases), `enlace` (crónica completa, publicación de Instagram o acta; opcional), `imagen` (opcional). Las tres más recientes salen en la portada.

## 8. Cambiar datos del club, contacto y formulario

Archivo: `data/club.csv` (dos columnas: `clave`, `valor`): nombre, lema, presentación, fundación, presidente, correo, Instagram, ubicación y entidad colaboradora.

**Formulario con envío directo (opcional y gratuito)**: crea una cuenta gratuita en https://formspree.io (50 mensajes al mes, sin tarjeta), crea un formulario y copia su dirección (`https://formspree.io/f/xxxx`) en la clave `formulario_destino` de `club.csv`. Si se deja vacía, el formulario usa el programa de correo de quien escribe.

## 9. Logros colectivos, récords y datos pendientes

Archivo: `data/logros.csv`: `fecha`, `tipo` (`equipo`, `record` o `internacional`), `titulo`, `detalle`, `atleta_id` (vacío si es colectivo), `competicion_id`, `fuente` (enlace al documento) y `verificado` (`si` o `pendiente`). Los marcados como `pendiente` salen en un apartado aparte del palmarés hasta que se añade la fuente y se cambian a `si`.

## 10. Textos fijos y diseño

- Textos de «El equipo» (historia, filosofía, valores): archivo `equipo.html`. Busca el texto y cámbialo; no toques lo que está entre `<` y `>`.
- Colores y tipografías: al principio de `assets/css/estilos.css`, en el bloque `:root`.
- Menú: lista `PAGINAS` al principio de `assets/js/app.js`.
- Dirección de la web para buscadores: cuando tengas el enlace definitivo, sustitúyelo en `robots.txt` y `sitemap.xml`.

## 11. Ver la web en tu ordenador antes de publicar

Al abrir `index.html` con doble clic, el navegador bloquea la lectura de los CSV y la web aparece sin datos. Para probarla en local:
- Con Python instalado: abre una terminal en la carpeta y escribe `python -m http.server`, luego visita `http://localhost:8000`.
- O usa la extensión gratuita «Live Server» de Visual Studio Code.
Lo más sencillo es editar directamente en GitHub y comprobar el resultado en la web publicada.

## 12. Revisión de la temporada (lista rápida)

1. Tras cada campeonato, descarga el acta desde powerliftingspain.es y busca el club (aparece como POWERLIFTING CANTABRIA o con siglas: PCAN, PCANT, PWCANT…).
2. Añade la competición, los resultados y, si procede, una noticia.
3. Revisa el registro de récords de la AEP (powerliftingspain.es/records-aep) y añade los nuevos a `logros.csv`.
4. Comprueba la web en el móvil.

## 13. Escudo del club

El escudo está en `assets/img/` en tres versiones: `logo-640.webp` (portada), `logo-160.webp` (cabecera y pie) e `icono-32.png` / `icono-180.png` (icono de la pestaña y del móvil). `og.jpg` es la imagen que aparece al compartir el enlace en redes. Si se cambia el escudo, sustituye estos archivos manteniendo los mismos nombres.
