# Santiago Subrayado

Sitio para catalogar lecturas, recomendar lugares para leer en Santiago y compartir fotos y noticias.

## Verlo ahora

Abre `index.html` con doble clic. El panel está en `panel.html`.
Mientras no conectes la base de datos, el sitio funciona en **modo de prueba**: lo que guardes queda solo en ese navegador.

## Cambiar nombre, frase, correo o Instagram

Edita `js/config.js`. Cambia también el nombre en las etiquetas `<title>` y `og:title` de `index.html`: es lo que muestran Google y WhatsApp.

## Publicarlo

### 1. Base de datos (Supabase)

1. Crea una cuenta y un proyecto en supabase.com.
2. En **SQL Editor**, pega y ejecuta todo `supabase/esquema.sql` y después `supabase/comunidad.sql`.
3. En **Authentication > Users**, crea tu usuario con correo y una contraseña única.
4. En la configuración de Authentication, desactiva los registros nuevos: solo tú necesitas cuenta.
5. En **SQL Editor**, conviértete en administrador con tu correo:

   ```sql
   insert into public.administradores select id from auth.users where email = 'TU-CORREO';
   ```

6. Copia la dirección del proyecto y la clave **pública** ("publishable" o "anon") a `js/config.js`.
   Nunca pongas ahí la clave "secret" ni "service_role": cualquiera podría leerla.

El sitio conectado parte vacío. Lo guardado en modo de prueba no se traslada. En la pestaña Lugares hay un botón para cargar los sugeridos.

### 2. Alojamiento (GitHub Pages)

1. Crea un repositorio público en github.com y sube el contenido de esta carpeta, incluida `.github`.
2. En **Settings > Pages**, elige publicar desde la rama principal.
3. En **Actions**, ejecuta una vez "Actualizar noticias" para comprobar que funciona. Luego corre sola dos veces al día.

## Comunidad

Cualquier persona puede enviar una opinión, librería, café o autor emergente con el botón **Comparte con Santiago**, sin crear cuenta. Cada aporte queda oculto hasta que lo apruebes en la pestaña **Comunidad** del panel.

- Para que un enlace abra directo el formulario, agrega `#comparte` al final de la dirección del sitio. Sirve para el perfil de Instagram.
- Se aceptan hasta 60 aportes sin revisar por hora, como freno a envíos masivos.
- Para ver cambios con datos de muestra sin tocar la base real, abre el sitio en tu computador con `index.html?prueba`. Con `?prueba=no` vuelve a la base real.

## Noticias

Para actualizar los titulares a mano:

```powershell
python herramientas/actualizar_noticias.py
```

Los medios se agregan o quitan en la lista `MEDIOS` de ese archivo. Solo se guardan titular, fecha y enlace, nunca el artículo.

## Instagram

En el panel, la pestaña **Instagram** crea la imagen y el texto a partir de un libro o lugar. Descargas la imagen y la publicas tú.

- **Reseña:** la portada frente a la cordillera, con base ciruela oscura.
- **Cita:** fondo amarillo sol y la ciudad de libros abajo.
- **Lugar:** tu foto arriba y papel claro abajo.
- **Aporte de la comunidad:** la recomendación de un visitante, con su nombre y el color de su tipo.
- **Pregunta a la comunidad:** una pregunta grande sobre la cordillera, para invitar a participar.
- **Invitación a participar**, **Texto libre** (tu mensaje y color) y **Portada de historia destacada**.
- **Foto de perfil:** cordillera y ciudad de libros, en formato cuadrado.

Alternar reseña, cita y lugar en ese orden forma columnas de color en la cuadrícula del perfil.

| Color | Código |
|---|---|
| Papel | `#fff8f1` |
| Cielo | `#f7a58b` |
| Sol | `#ffd98f` |
| Cordillera | `#b0507a` |
| Ciruela | `#75356b` |
| Noche | `#4a1a44` |
| Rojo del trazo | `#d0193a` |
| Petróleo | `#1f5f6b` |

En la portada, los lomos con título son los libros del catálogo: la ciudad crece con cada lectura.

El sello es un **trazo de lápiz rojo** bajo la última palabra del nombre. En las reseñas y lugares de Instagram también subraya el título.

Tipografías, todas gratuitas en Google Fonts: **Alfa Slab One** para carteles, **Sanchez** para tapas y títulos menores, y **Alegreya Sans** para textos.

## Antes de publicar

- Confirma dirección y horario de los lugares sugeridos: provienen de prensa y guías, no de una visita.
- Pide permiso a las personas reconocibles en tus fotos.
- Usa fotos tuyas de los libros en lugar de imágenes de portada descargadas.
