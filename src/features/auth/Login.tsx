import { useAuth } from "./hooks/useAuth";
import { cn } from "@/lib/utils";
import { IconMail, IconLock } from "@tabler/icons-react";

export default function Login() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    mode,
    setMode,
    msg,
    setMsg,
    loading,
    handleSubmit,
  } = useAuth();

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <form
        onSubmit={handleSubmit}
        className="dash-enter [--i:0] fn-card flex w-full max-w-sm flex-col gap-6 p-6 text-fn-text md:p-8"
      >
        {/* Logo / Título */}
        <div className="flex flex-col items-center mb-2">
          <img
            src="/favicon-white.svg"
            alt="Mero Logo"
            className="mb-4 size-9 shrink-0 brightness-0 invert"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-fn-text">
            {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
          </h1>
          <p className="mt-1 text-center text-sm text-fn-muted">
            {mode === "login" ? "Bienvenido a Mero" : "Comienza a controlar tus finanzas"}
          </p>
        </div>

        {/* Campos de entrada */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="px-1 text-xs text-fn-muted">
              Email
            </label>
            <div className="relative">
              <IconMail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fn-muted" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="tu@correo.com"
                className="fn-input h-11 w-full pl-11"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="px-1 text-xs text-fn-muted">
              Contraseña
            </label>
            <div className="relative">
              <IconLock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fn-muted" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                className="fn-input h-11 w-full pl-11"
              />
            </div>
          </div>
        </div>

        {/* Mensaje de estado */}
        {msg && (
          <div
            className={cn(
              "rounded-2xl p-3 text-center text-sm font-medium",
              mode === "signup" && !msg.toLowerCase().includes("error")
                ? "bg-success/20 text-success"
                : "bg-negative/20 text-negative",
            )}
          >
            {msg}
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex flex-col gap-3 mt-2">
          <button
            type="submit"
            disabled={loading}
            className="fn-button h-11 w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Un momento..." : mode === "login" ? "Entrar" : "Registrarme"}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMsg("");
            }}
            className="w-full py-2 text-sm font-medium text-fn-muted transition-colors hover:text-fn-text"
          >
            {mode === "login"
              ? "¿No tienes cuenta? Crea una aquí"
              : "¿Ya tienes cuenta? Inicia sesión"}
          </button>
        </div>
      </form>
    </div>
  );
}
