# Sal de la Rutina · Portal web (V1)

**Viaja más. Paga menos.** Club de ofertas de vuelos desde San Juan (SJU), Aguadilla (BQN) y Ponce (PSE).

Esta es la **primera versión navegable**: ofertas curadas por el equipo desde un panel interno y alertas por preferencia.
Todo funciona en el navegador con **datos de prueba** marcados como "Ejemplo". Todavía no hay cuentas, cobros ni base de datos.

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # compilación de producción
```

Requiere Node 20 o más reciente.

## Pantallas

| Ruta | Qué hace |
| --- | --- |
| `/` | Inicio: "¿Adónde sale barato volar hoy?", buscador, precios más bajos y bajadas de precio desde tu aeropuerto |
| `/explorar` | Ofertas con filtros (origen, región, mes, presupuesto, directos, orden). Los filtros viven en la URL |
| `/ofertas/[id]` | Ficha tipo pase de abordar: fechas con año, aerolínea, equipaje, quién vende, hora de revisión. Guardar, Avísame si baja y salida a Google Flights con aviso previo |
| `/alertas` | Crear, revisar, activar, pausar y borrar alertas. Muestra qué ofertas publicadas cumplen ("menos de" es estricto) |
| `/guardados` | Favoritos, con estado vigente o vencida |
| `/perfil` | Aeropuerto, frecuencia de avisos, membresía y cancelación de la renovación |
| `/membresia` | Gratis vs Premium US$2.50 al mes, resumen antes de cobrar y preguntas frecuentes |
| `/admin` | Panel interno: cargar ofertas y moverlas de borrador → revisada → publicada → vencida |

## Estructura

- `app/` páginas (Next.js App Router), `globals.css` con la marca y la fuente Montserrat (`Mont.ttf`, licencia OFL).
- `public/` logos del kit: `claro.svg` (sobre marfil), `oscuro.svg` (sobre negro), `simbolo.svg` (icono).
- `src/lib/data.ts` ofertas de ejemplo y precio de Premium.
- `src/lib/store.tsx` estado de prueba en `localStorage` (guardados, alertas, perfil, ofertas cargadas).
- `src/lib/format.ts` dinero, fechas, cálculo de ahorro y enlace a Google Flights.

## Marca

Negro `#101114`, amarillo `#FFE000` (acción), cian `#00B8E6` (selección), marfil `#F8F7F2` (fondo).
Montserrat 900 títulos, 700 precios y botones, 500 texto. Controles de 44 px o más, foco visible, móvil desde 320 px.

## Pendiente para V2

- Cuentas reales y base de datos (Supabase), con roles de editor y miembro, y panel con segundo factor.
- Cobro con Stripe Checkout y Customer Portal (US$2.50/mes, webhooks verificados).
- Envío de alertas por correo con tareas programadas en el servidor y sin duplicados.
- Fuente de tarifas con licencia (por ejemplo Duffel) y chatbot de búsqueda.
- **Validar el enlace de Google Flights**: usa el parámetro `q`, que no está documentado oficialmente. Si deja de funcionar, usar `https://www.google.com/travel/flights` y ofrecer copiar ruta y fechas.
- Páginas legales: términos, privacidad y cookies, cancelación y reembolsos, divulgación de afiliados.
- Confirmar impuestos, país y procesador de pagos.
