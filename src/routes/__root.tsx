import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  redirect,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { SITE_URL } from "@/lib/site";
import { getCachedSessionUser } from "@/lib/session-cache";
import { setSigningOut, useIsSigningOut } from "@/lib/signing-out";
import AppShell from "@/components/Sidebar";
import { Toaster } from "@/components/ui/sonner";

// El destino de ?redirect= viene de la URL, así que solo se acepta una ruta interna: debe
// empezar con una sola "/" y no llevar "\" ni caracteres de control (los navegadores los
// normalizan y "/\sitio.com" o "/\t/sitio.com" terminarían en otro dominio). Sin destino
// válido se va directo al dashboard, para no pasar por "/" (que solo redirige allí).
function safeInternalPath(destination: string | null): string {
  if (!destination || !destination.startsWith("/") || destination.startsWith("//")) {
    return "/dashboard";
  }
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f]/.test(destination)) return "/dashboard";
  return destination;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página no encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          La página que buscas no existe o se movió.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          No se pudo cargar esta página
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Algo salió mal de nuestro lado. Puedes recargar o volver al inicio.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Reintentar
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Ir al inicio
          </a>
        </div>
      </div>
    </div>
  );
}

function PendingComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="h-6 w-6 rounded-full border-2 border-border border-t-primary animate-spin" />
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // El tipo de retorno se declara explícito: sin él, la validación de "serializable" de
  // TanStack (SSR) lo infiere de forma circular y lo reduce a `never`.
  beforeLoad: async ({
    location,
  }): Promise<{ user: { id: string; email: string | null } | null }> => {
    // La sesión vive en cookies HttpOnly: se valida en el servidor, tanto en SSR
    // como en navegaciones del cliente (server function).
    const user = await getCachedSessionUser();
    const isLoginPage = location.pathname === "/login";
    // /auth/callback debe ser accesible sin sesión (confirmación de correo)
    const isPublicPage = isLoginPage || location.pathname.startsWith("/auth/");

    if (!user && !isPublicPage) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }

    if (user && isLoginPage) {
      const params = new URLSearchParams(location.searchStr);
      throw redirect({ href: safeInternalPath(params.get("redirect")) });
    }

    return { user };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mero" },
      { name: "description", content: "Control de finanzas personales" },
      { name: "author", content: "Mero" },
      { property: "og:title", content: "Mero" },
      { property: "og:description", content: "Control de finanzas personales" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Mero" },
      // Ícono cuadrado de la app: no hay una imagen horizontal, por eso twitter:card es "summary".
      { property: "og:image", content: `${SITE_URL}/icon-512.png` },
      { property: "og:image:width", content: "512" },
      { property: "og:image:height", content: "512" },
      { property: "og:image:alt", content: "Logo de Mero" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#000000" },
      { name: "color-scheme", content: "dark" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=3" },
      {
        rel: "icon",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
        href: "/favicon-black.png?v=3",
      },
      {
        rel: "icon",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
        href: "/favicon-white.png?v=3",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  pendingComponent: PendingComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="dark">
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isSigningOut = useIsSigningOut();

  // Se mira la ruta que el router está dibujando y no la URL: la URL cambia al empezar la
  // navegación, cuando <Outlet /> todavía muestra la pantalla anterior.
  const isLoginPage = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === "/login"),
  });

  // /login ya está en pantalla: terminó el cierre de sesión. Se quita aquí y no en useLogout para
  // que la pantalla privada no reaparezca entre que el router navega y React dibuja /login.
  useEffect(() => {
    if (isLoginPage) setSigningOut(false);
  }, [isLoginPage]);

  return (
    <QueryClientProvider client={queryClient}>
      {isLoginPage ? (
        <Outlet />
      ) : isSigningOut ? (
        // Sin contenido privado mientras se cierra la sesión: solo el indicador de carga.
        <PendingComponent />
      ) : (
        <AppShell>
          <Outlet />
        </AppShell>
      )}
      <Toaster />
    </QueryClientProvider>
  );
}
