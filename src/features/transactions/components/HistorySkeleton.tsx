import Bone from "@/components/Bone";

// Filas del historial mientras cargan: ícono, dos líneas, monto y botón, separadas como las reales.
export default function HistorySkeleton() {
  return (
    <div aria-hidden className="skeleton-pulse flex shrink-0 flex-col gap-1">
      {Array.from({ length: 7 }, (_, i) => (
        <div
          key={i}
          className="flex flex-col justify-between gap-3 border-b border-fn-line py-3 last:border-b-0 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <Bone className="size-10 shrink-0" />
            <div className="flex flex-col gap-2">
              <Bone className="h-3.5 w-28" />
              <Bone className="h-3 w-40" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <Bone className="h-4 w-20" />
            <Bone className="size-8" />
          </div>
        </div>
      ))}
    </div>
  );
}
