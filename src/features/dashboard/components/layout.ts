// Clases de la distribución del Dashboard: las comparten la pantalla y su esqueleto, para que al
// cargar los datos nada cambie de sitio.

// El mes y tres cifras arriba, cuatro tarjetas en medio y dos abajo.
export const GRID =
  "grid grid-cols-1 gap-4 lg:gap-5 lg:grid-cols-[1.5fr_0.65fr_1.35fr_1.2fr] lg:auto-rows-min";
export const STATS =
  "max-lg:fn-card max-lg:p-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:col-span-3 lg:grid-cols-3 lg:gap-5 lg:self-end";
// El PieChart y el BarChart comparten ancho (primera columna) y alto en escritorio; los
// presupuestos, al lado del BarChart, usan ese mismo alto.
export const SAME_SIZE = "lg:h-[26rem]";
// Móvil: "Queda" centrada y grande arriba; debajo, Ingresos y Gastos en dos columnas separadas por
// líneas finas. El bloque que las agrupa solo tiene fondo por debajo de `lg` (ver STATS).
export const MOBILE_REMAINING =
  "max-sm:order-first max-sm:col-span-2 max-sm:border-b max-sm:border-fn-line max-sm:pb-5 max-sm:pt-3";
export const MOBILE_INCOME = "max-sm:pr-2 max-sm:pt-1";
export const MOBILE_EXPENSES = "max-sm:border-l max-sm:border-fn-line max-sm:pl-2 max-sm:pt-1";
