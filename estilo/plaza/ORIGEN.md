# Plaza de Cervantes: paisaje de tinta verde

Paisaje de **www.espora.net**, mantenido en este repositorio. Se incorporó
originalmente desde Regalo; desde el 30/11/2026 la aplicación tiene identidad
oliva propia y ya no carga el paisaje ni simula el día o la noche.
No consulta la casa, no pide geolocalización y no envía datos del visitante.

## Grabado

La referencia es la [vista panorámica sur de Raimundo Pastor, 8/11/2014](https://commons.wikimedia.org/wiki/File:Alcal%C3%A1_de_Henares_(RPS_08-11-2014)_Plaza_de_Cervantes.png),
con la versión aclarada por MarioLP24 en 2019. Licencia
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Cambios: interpretación como grabado, edición asistida por IA en tinta verde,
retirada de aves y follaje del maestro y adición de capas procedurales animadas.
El maestro, los carteles estáticos y la ilustración resultante se comparten bajo
**CC BY-SA 4.0**, con atribución a la fotografía de Raimundo Pastor. El código
propio del paisaje conserva la [licencia MIT](LICENSE.txt) de Regalo.

## Monumento a Cervantes

El 30/11/2026 se corrigió solo el monumento central; el resto del maestro es
idéntico píxel a píxel (7393 píxeles cambiados, todos en la caja 713–769 × 510–717
del maestro de 1619×972). La figura antigua aparecía de espaldas y con levita.
Ahora sigue la estatua de bronce de Carlo Nicoli (1879): Cervantes de pie y de
frente, con gorguera, jubón, gregüescos y calzas, pluma en la mano derecha,
papeles en la izquierda, espada envainada a la izquierda y capa a la espalda,
sobre una base de bronce de molduras curvas. El panel frontal del pedestal lleva
la silueta de hierro de José Noja (1994): el aspa del molino con don Quijote
enganchado, Rocinante a la derecha y la franja de suelo con figuras.

Referencias: foto ampliada del monumento aportada por el propietario de la web,
[Alcalá Turismo y Más](https://alcalaturismoymas.com/la-estatua-de-miguel-de-cervantes-de-alcala-de-henares/)
y [Cuadernos Manchegos](https://www.cuadernosmanchegos.com/detalle-noticia.php?id_noticia=35278).
La figura y el fondo despejado de la glorieta se generaron con IA a partir de un
recorte del maestro y de esa foto. La silueta del relieve se trazó sobre la foto.
Todo se compuso con una máscara limitada al monumento y la paleta medida en el
propio grabado. Después se regeneró la capa transparente. En el cartel solo se
injertó la zona del monumento, para no cambiar las aves ni el follaje capturados.

## Nidos

Los tres nidos se contrastaron con la fotografía, no con las agujas inventadas
del grabado anterior:

| Edificio | Apoyo representado |
| --- | --- |
| Capilla del Oidor | Lado derecho de la cubierta de la pequeña linterna, junto al chapitel |
| Torre antigua de Santa María, en la plaza | Plataforma a la derecha de la cubierta principal, por debajo del chapitel |
| Ayuntamiento | Plataforma/cubierta lateral derecha del cuerpo del chapitel, por encima del reloj |

La [ruta de las cigüeñas de Alcalá](https://www.turinea.com/es/cu/4-357/2-ruta-de-las-ciguenas-por-alcala-de-henares.html)
sirve de contexto. No se confunde la torre de la plaza con la iglesia de Santa
María de la calle Libreros. Es una interpretación de esa referencia histórica,
**no un censo actual**: seis aves ilustradas, como máximo una en el aire.

El primer plano tiene transparencia real en el cielo: la luz, las estrellas y
los vuelos lejanos se dibujan detrás de las fachadas, no encima de ellas.
La arquitectura no se deforma ni se desplaza.

## Astronomía y orientación

Se reutilizan el motor y las funciones de cielo de Inicio, sin sus configuraciones
domésticas. Solo se incluye la ubicación pública de la plaza:
**40.482594°, −3.364294°, 588.1 m**. Referencia:
[Plaza de Cervantes](https://es.wikipedia.org/wiki/Plaza_de_Cervantes_(Alcal%C3%A1_de_Henares)).

`calcularCielo(fecha, ubicacion, catalogo)` calcula posiciones topocéntricas,
refracción media para Sol y Luna, fase y orientación lunar, libración y estrellas
J2000 con movimiento propio y aberración anual. Usa el instante UTC del reloj del
navegador; un reloj incorrecto dará una hora incorrecta. El calendario vegetal
usa **Europe/Madrid**, independientemente del huso del visitante.

La ventana azimutal es **90–270°**: este a la izquierda, sur en el centro y oeste
a la derecha. No se comprime un panorama de 360° ni se pegan al borde los astros
que están al norte. En el lienzo de 1536 × 922:

```text
x = 768 + (azimut - 180) × 1536 / 180
y = 620 - altura × 580 / 90
```

Es una **proyección angular ilustrada**, no la calibración óptica de la fotografía.
El Sol (55,2 unidades de diámetro) y la Luna (48) se amplían para ser legibles:
son las proporciones de Inicio, 92/2560 y 80/2560 del ancho, respectivamente.
Las efemérides se actualizan cada 30 segundos y las posiciones se interpolan
entre muestras. Los objetos bajo el horizonte o fuera de campo no aparecen;
la máscara oculta los que quedan detrás de los edificios. La fase de la Luna
no se sustituye por una foto de luna llena.

`astros.js` reproduce las capas de Inicio: fase de tinta marfil, luz cenicienta,
halo y velo suave. La textura LRO se superpone al 8% de día y al 30% de noche,
no como una fotografía opaca. Se conservan polo, libración y orientación
topocéntrica de la fase. La opacidad aumenta de 0,28 a 1 con la oscuridad y se
atenúa cerca del horizonte; una fracción iluminada ≤0,005 no se dibuja. La
aparición del borde usa la altura refractada y un semidiámetro físico de 0,27°.
El Sol conserva también el disco y halo de Inicio, más cálidos cerca del ocaso.

| Recurso incluido | Procedencia y licencia |
| --- | --- |
| Astronomy Engine 2.1.19 | [cosinekitty/astronomy](https://github.com/cosinekitty/astronomy), Don Cross, MIT; `vendor/astronomy-engine-2.1.19/LICENSE.txt` |
| 2072 estrellas hasta magnitud V 5.2 | HYG 4.1, David Nash, [astronexus/HYG-Database](https://github.com/astronexus/HYG-Database), CC BY-SA 4.0; metadatos en `catalogo-estrellas.json`, licencia en `vendor/hyg-4.1/` |
| Albedo lunar 1024 × 512 | LRO/LROC y LOLA, NASA/GSFC/ASU; [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), visualización de Ernie Wright; dominio público salvo excepción. Fuente, condiciones y huellas en `vendor/luna-lro/ORIGEN.txt` |

La contaminación lumínica y el brillo lunar limitan el número de estrellas
dibujadas. Las trece farolas se midieron sobre el maestro normalizado: la luz
se recorta dentro de sus vidrios, no sobre postes, árboles o arcos. Se recupera
el dibujo original con un matiz cálido para conservar los hierros. La esfera
del reloj del Ayuntamiento, centrada en (1443; 415,3), recibe una luz más tenue,
recortada como elipse de radios 10,3 y 11,4; no se borran cifras ni agujas.
El reloj sigue siendo parte del grabado, no un reloj funcional.
La luz es artística; no se consulta meteorología,
alumbrado real ni sensores. No se simulan eclipses ni sombras del relieve lunar.

## Cigüeñas y estaciones

Las aves tienen cuello extendido, pico largo, patas retrasadas y primarias negras
individuales. Hombros y muñecas se articulan en tres dimensiones, con perspectiva,
alabeo, fases de aleteo diferentes, planeo y separación entre aves. Los despegues
y aterrizajes recorren curvas continuas. Al bajar el Sol de −1° regresan; solo
después de posarse recogen la cabeza y descansan sobre una pata. Al abrir la web
de noche ya están dormidas, sin vuelos nocturnos de arranque.

También de día arrancan todas en sus nidos. Los vuelos son ocasionales y se
alternan entre aves: **2–4 minutos de descanso colectivo** antes del primer
despegue y entre un aterrizaje y el siguiente despegue. El tiempo de descanso
solo avanza mientras el paisaje está animándose y es de día. En el nido miran,
se acicalan las plumas, estiran cuello/ala y cambian suavemente el peso sin
desplazar sus apoyos; esos gestos cesan al dormir.

Los árboles de las hileras son **plátanos de paseo, Platanus × hispanica**,
según [Manuel Peinado, botánico y profesor emérito de la UAH](https://www.alcalahoy.es/2026/07/14/quien-ha-espolvoreado-la-plaza-de-cervantes-por-manuel-peinado/).
No se han modelado como *Acer pseudoplatanus*. La cita identifica la especie;
la ilustración no representa una enfermedad del arbolado.

El calendario interpola brotes en marzo–abril, copas verdes en verano, ocres y
caída en octubre–noviembre y ramas desnudas en invierno. Las hojas tienen lóbulos
y nervios. Hay hojarasca, cambios de tono del césped, hojas en los rosales y
floración principal de primavera/verano con rebrote otoñal. Las fechas son una
aproximación fenológica, no observaciones de los árboles ni predicciones de lluvia.
La estación del rótulo sí cambia en el equinoccio o solsticio astronómico.

## Accesibilidad, rendimiento y reproducción

El módulo ligero `plaza.js` carga la escena solo al acercarse al pie. Tiene
**Pausar/Animar paisaje** y explicación ES/EN. `prefers-reduced-motion` muestra un fotograma sin
movimiento; el visitante puede activarlo expresamente. Se suspende al ocultar
la pestaña o salir de pantalla. Volver a mostrarla sincroniza el cielo con el
instante actual, sin saltos de posición de las aves.

La línea **Hora de Alcalá / Alcalá time** recorre de 00:00 a 23:59 el día actual
en `Europe/Madrid`, aunque el visitante esté en otro huso. La hora elegida queda
fija y **Ahora / Now** vuelve al reloj real. Flechas: cinco minutos; Re Pág/Av Pág:
una hora; Inicio/Fin: los extremos del día. En el salto de primavera, una hora
inexistente avanza el hueco (02:30 → 03:30); en otoño se toma la primera ocurrencia
de una hora repetida. La lectura muestra la hora realmente representada.

El cambio afecta al paisaje y a la paleta de esta página: no sustituye `Date`,
ni afecta a ninguna aplicación o API. No se guarda al recargar y funciona
en pausa o con movimiento reducido, repintando
solo el instante elegido. Un salto manual sitúa las aves de nuevo en los nidos
para mostrar su reposo correcto; el anochecer natural mantiene el regreso continuo.

`tema.js` aplica el modo oscuro al bajar el Sol de −6°, sin estilos en línea
ni almacenamiento. Es un script local, anterior al cuerpo, con el cálculo solar
ligero de Inicio adaptado exclusivamente a la plaza. Funciona sin cargar el
motor del paisaje y sigue el reloj real aunque el pie esté fuera de pantalla.
Cuando hay escena, el evento `plaza:reloj` aporta la altura exacta y la selección
horaria; «Ahora» o un error de la escena liberan esa selección. La impresión
conserva la paleta clara. Sin JavaScript se mantiene el diseño claro estático.

Objetivo de 30 fps; simulación con paso de 1/60 s, DPR máximo 2 y lienzo limitado a
2400 píxeles de ancho. La arquitectura, el jardín y las copas se almacenan en
capas, no se vuelven a generar todas las hojas en cada fotograma. No hay CDN,
dependencias de la API de Regalo ni estilos/scripts en línea. Si falla un recurso,
se muestra el error y queda el grabado estático; sin JavaScript queda el grabado neutro.

El grabado `plaza-cervantes-reserva-{640,1024,1536}` es una **reserva neutra**:
la misma arquitectura del lienzo como AVIF/WebP transparentes, sobre el color del papel
(`--papel`) mediante el fondo de `.pie-grabado`. No contiene sol, luna, aves ni
nidos; también se adapta al tema oscuro porque el cielo transparente muestra el
papel actual. Las variantes PNG son el respaldo transparente para navegadores sin
AVIF/WebP. Los nombres nuevos evitan que la caché sirva el respaldo anterior; todas
las rutas de imagen antiguas se conservan sin cambios. Así, al recargar con el pie a la vista
no aparece un sol o una estación que no corresponden mientras se descargan la capa,
el mapa lunar y el catálogo de estrellas. La escena entra con un fundido de 0,6 s
(sin fundido con `prefers-reduced-motion`). El cartel con sol y cigüeñas fijos solo
se publica como `plaza-cervantes-cartel.jpg` para `og:image`.

En el repositorio de Regalo, `arte/plaza-verde-maestro.png` es la base sin aves ni
hojas y `arte/plaza-poster.png` el cartel para redes. Con Pillow de
`arte/requirements.txt`, `python arte/preparar-plaza.py` genera reservas AVIF, WebP
y PNG transparente de 640/1024/1536, el cartel social y el primer plano transparente.
**El cartel no se usa para extraer la máscara ni para la reserva**, para no dejar
aves, astros o follaje inmóviles.

En la raíz de este repositorio, `npm test` comprueba proyección, fase, estaciones, cambios
de hora y media hora de vuelos esporádicos con sus transiciones y gestos en el nido.
Incluye también el arranque nocturno, la selección de hora y la reactivación de pestañas.
`pruebas/plaza-browser.mjs` usa el Playwright declarado aquí,
captura las estaciones, comprueba movimiento/pausa/hora simulada/fallback y compara
el mismo instante desde husos distintos. `POSTER=1` guarda un nuevo cartel de verano
en su directorio de resultados. Verifica además las seis páginas antes de cargar
el paisaje, las proporciones y capas lunares y la impresión clara.
Las órdenes completas están en el README de esta web.
