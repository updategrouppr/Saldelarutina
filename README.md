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

## Robot de precios (rama `automatico`)

`scripts/robot/` revisa precios 4 veces al día con GitHub Actions (`.github/workflows/robot.yml`):

1. Pide a Travelpayouts (API de datos de Aviasales) las tarifas ida y vuelta desde SJU, BQN y PSE para los próximos 6 meses. Son precios de una caché de búsquedas de 2 a 7 días, no en tiempo real.
2. Guarda cada precio en `observaciones` (historial).
3. Publica en `ofertas` la más barata por destino y mes. Marca "bajó" solo con un precio previo del mismo itinerario y "precio bajo" con 15 % bajo la mediana de 30 días (mínimo 10 días observados).
4. Vence lo que el robot deja de ver en 2 días o lo que ya salió.
5. Manda un correo (Resend) a los miembros Premium cuya alerta cumple ("menos de" es estricto), máximo uno por alerta cada 24 h salvo otra bajada de 10 %, sin repetir.

Las ofertas cargadas a mano (`origen_dato = 'manual'`) no las toca el robot.

```bash
npm test                      # reglas del robot y una ejecución con API falsa
MODO=prueba npm run robot     # con TRAVELPAYOUTS_TOKEN: consulta real sin guardar ni mandar correos
```

Base de datos: `supabase/migrations/0001_inicio.sql`. Variables: `.env.example`.

Pendiente de validar: el formato del enlace de afiliado con `marker` (usar el formulario de enlaces de Travelpayouts).

## Dónde va cada llave

| Dónde | Nombre | Qué es |
|---|---|---|
| GitHub → Secrets (Actions) | `TRAVELPAYOUTS_TOKEN` | Token de API de Travelpayouts |
| GitHub → Secrets (Actions) | `TRAVELPAYOUTS_MARKER` | Tu ID de socio de Travelpayouts |
| GitHub → Secrets (Actions) | `SUPABASE_URL` o `SUPABASE_PROJECT_…` | URL o ID del proyecto de Supabase |
| GitHub → Secrets (Actions) | `SUPABASE_SERVICE_ROLE_KEY` o `APIKEY_SUPABASE` | **Secret** key de Supabase (nunca en Vercel) |
| Vercel → Environment Variables | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase |
| Vercel → Environment Variables | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Publishable** key de Supabase |

Después de cambiar variables en Vercel hay que redesplegar. En Supabase, corre `supabase/migrations/0001_inicio.sql` y luego `0002_permisos.sql`.

## Cruceros

- Se cargan a mano: en `/admin` (se guarda en el navegador) o en Supabase → Table Editor → `cruceros` (lo ven todos). Antes, corre `supabase/migrations/0004_cruceros.sql`.
- Cada crucero puede llevar su enlace de afiliado de Expedia. Si no tiene, el botón abre la búsqueda de Expedia ya llena con el puerto (SJU), la naviera y la fecha de salida de ese crucero (sin comisión). Los códigos de naviera están en `src/lib/cruceros.ts`.
