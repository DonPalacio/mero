"use client";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { prefetchScreen } from "@/lib/queries";

export interface DockItem {
  label: string;
  icon: ReactNode;
  // Sin `href` el ítem es un botón (p. ej. cerrar sesión) y no se marca como activo.
  href?: string;
  onClick?: () => void;
}

// Dock flotante solo para móvil (< md). Siempre visible: sin menú desplegable ni hover.
export function FloatingDock({ items }: { items: DockItem[] }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();

  return (
    <>
      {/* Franja difuminada detrás del dock: deja entrever el contenido que sigue al hacer scroll
          y se desvanece hacia arriba para no marcar un corte. No captura toques. */}
      <div
        aria-hidden
        className="md:hidden pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[calc(7rem+env(safe-area-inset-bottom))] bg-background/10 backdrop-blur-sm [mask-image:linear-gradient(to_top,black_30%,transparent)]"
      />
      {/* layoutRoot: al ser fijo, el recorrido de la píldora se mide respecto al propio dock. */}
      <motion.nav
        layoutRoot
        aria-label="Navegación principal"
        className="md:hidden fixed inset-x-0 bottom-3 z-50 mx-auto w-fit max-w-[calc(100vw-1rem)] pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="flex items-start gap-1 rounded-3xl border border-fn-line bg-sidebar p-1.5 shadow-lg">
          {items.map((item) => {
            const isActive = item.href !== undefined && pathname === item.href;
            const content = (
              <>
                {/* Una sola píldora compartida: al cambiar de vista se desliza hasta el ítem tocado. */}
                {isActive && (
                  <motion.span
                    aria-hidden
                    layoutId="dock-pill"
                    className="absolute inset-0 bg-[#f2f2f4]"
                    // El radio va en style para que no se deforme mientras la píldora cambia de ancho.
                    style={{ borderRadius: 16 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", duration: 0.45, bounce: 0.2 }
                    }
                  />
                )}
                <span className="relative z-10 flex h-7 items-center justify-center">
                  {item.icon}
                </span>
                <span className="relative z-10 whitespace-nowrap text-[10px] font-medium leading-none">
                  {item.label}
                </span>
              </>
            );
            // Como en el menú de escritorio: la sección activa va sobre claro (la píldora).
            const itemClass = cn(
              "relative flex min-w-14 flex-col items-center gap-0.5 px-1.5 py-2 transition-[transform,color] duration-200 active:scale-95 motion-reduce:transition-none",
              isActive ? "text-[#18181b]" : "text-white",
            );

            return (
              <li key={item.label}>
                {item.href ? (
                  <Link
                    to={item.href}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    // Los datos de la pantalla se piden antes del clic, igual que en la sidebar.
                    onTouchStart={() => prefetchScreen(queryClient, item.href as string)}
                    className={itemClass}
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-label={item.label}
                    onClick={item.onClick}
                    className={itemClass}
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </motion.nav>
    </>
  );
}
