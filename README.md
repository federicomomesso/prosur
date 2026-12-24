# Prosur

Propuesta de diseño de web para Propiedades Prosur, inmobiliaria familiar en Aldo Bonzi (La Matanza, Buenos Aires).

**Sitio:** https://prosur.fastudio.com.ar

![Portada de la web de Prosur](docs/portada.jpg)

Cada casa se recorre por ambientes, con las fotos grandes: frente, living, cocina, dormitorios, patio.

## Qué tiene

- 20 propiedades en venta y alquiler, cada una con todas sus fotos por ambiente y visor a pantalla completa.
- Buscador por barrio, calle o código, filtros por tipo, dormitorios y precio, y orden.
- Mapa de la zona con el precio de cada propiedad, sin servicios externos.
- Favoritas que se consultan todas juntas en un solo mensaje.
- Consulta por WhatsApp desde cada propiedad, pedido de tasación y formulario de contacto.
- Funciona en celular, con teclado y con movimiento reducido.

## Tecnología

HTML, CSS y JavaScript sin frameworks. [Leaflet](https://leafletjs.com) para el mapa, con calles de © OpenStreetMap.
Publicado en Cloudflare Workers, plan gratuito.

## Ver en local

```powershell
python -m http.server 4173
```

Abrí http://localhost:4173

---

Hecho por [FAstudio](https://fastudio.com.ar)
