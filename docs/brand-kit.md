# Brand kit · Compra Tu Viaje

Identidad visual de la aplicación Compra Tu Viaje (CTV). Es la fuente de verdad para colores, tipografías y uso del logo, tanto en la interfaz como en presentaciones y material externo.

Logo vectorial: [`docs/brand/logo-icono.svg`](brand/logo-icono.svg).

## Colores

| Nombre | Hex | RGB | Rol |
|---|---|---|---|
| Azul Despegue | `#0A2A6B` | 10, 42, 107 | Color principal: títulos, portadas, fondos fuertes |
| Azul Ruta | `#1E63E9` | 30, 99, 233 | Enlaces, gráficos y acentos de datos |
| Naranja Vuelo | `#FF6B2C` | 255, 107, 44 | Acción principal: botones y dato clave |
| Amarillo Sol | `#FFC629` | 255, 198, 41 | Destacados sobre azul, trayectorias |
| Celeste Nube | `#EAF2FF` | 234, 242, 255 | Fondos de tarjetas y secciones |
| Tinta | `#1B2236` | 27, 34, 54 | Texto de cuerpo |
| Verde Confirmación | `#1FA971` | 31, 169, 113 | Estados OK y puntajes |
| Blanco | `#FFFFFF` | 255, 255, 255 | Texto sobre fondos oscuros y superficies |

## Tipografías

- **Montserrat** (títulos, botones, etiquetas): usar Bold.
- **Open Sans** (cuerpo, descripciones, tablas): Regular y Bold.

Jerarquía:

| Uso | Fuente | Tamaño |
|---|---|---|
| Título de portada | Montserrat Bold | 48–60 pt |
| Título de sección o diapositiva | Montserrat Bold | 32 pt |
| Subtítulo o título de tarjeta | Montserrat Bold | 16–20 pt |
| Cuerpo | Open Sans | 14–18 pt |
| Etiqueta de sección | Montserrat Bold, MAYÚSCULAS, espaciado amplio | 12 pt |

## Logo

- **Ícono:** avión de papel blanco sobre cuadrado azul con esquinas redondeadas, con una trayectoria punteada en amarillo y un pliegue naranja.
- **Nombre:** "Compra" en azul y "Tu Viaje" en naranja, en Montserrat Bold. Sobre fondo azul, "Compra" pasa a blanco y "Tu Viaje" a amarillo.
- **Área de respeto:** un cuarto del ancho del logo alrededor.
- **Tamaño mínimo:** el ícono no debe usarse por debajo de 24 px; el logo completo, no por debajo de 120 px de ancho.
- **No hacer:** estirar, rotar, cambiar la tipografía del nombre ni usar colores fuera de la paleta.

## Componentes

- **Botón primario:** fondo Naranja Vuelo, texto blanco en Montserrat Bold 14 pt, bordes totalmente redondeados.
- **Botón secundario:** sin relleno, borde Azul Despegue, texto Azul Despegue.
- **Enlace:** Azul Ruta, Montserrat Bold.
- **Etiquetas:** relleno suave (Celeste Nube con texto azul, o Amarillo Sol con texto Tinta), o Verde Confirmación con texto blanco para estados confirmados.
- **Tarjetas:** fondo Celeste Nube, radio suave y un acento de color de 0,6 in arriba a la izquierda. Sin sombras.

## Reglas de uso

- **Fondos:** portadas, secciones y cierres sobre Azul Despegue. Contenido sobre blanco o Celeste Nube. Un solo fondo fuerte por pantalla.
- **Acentos:** el naranja se reserva para la acción principal o el dato clave. El amarillo va solo sobre azul. El Azul Ruta marca enlaces y datos.
- **Texto:** títulos en Azul Despegue; cuerpo en Tinta. No usar naranja para texto chico: no alcanza el contraste.
- **Contraste:** Blanco sobre Naranja Vuelo tiene 2,84 : 1, por debajo del mínimo AA para texto. Mantener textos de botón cortos y en Montserrat Bold, y revisar cualquier uso nuevo de esa combinación.

## Uso en código

Los valores de esta guía deben reflejarse como tokens del frontend (`packages/ctv-frontend`) y no como colores sueltos en los componentes. Cuando se agregue el tema, esta página se actualiza primero.
