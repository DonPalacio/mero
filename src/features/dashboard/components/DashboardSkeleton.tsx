import Bone from "@/components/Bone";
import { cn } from "@/lib/utils";
import { GRID, MOBILE_EXPENSES, MOBILE_INCOME, MOBILE_REMAINING, SAME_SIZE, STATS } from "./layout";

const CARD = "fn-card flex flex-col gap-5 p-5 sm:p-6";
const BAR_HEIGHTS = ["h-2/5", "h-3/5", "h-1/2", "h-4/5", "h-2/3", "h-full"];

export default function DashboardSkeleton() {
  return (
    <div className={GRID}>
      {/* Selector de mes: píldora en móvil; flechas y nombre sueltos en escritorio */}
      <div className="lg:self-end">
        <Bone className="mx-auto h-11 w-[17.5rem] sm:hidden" />
        <div className="hidden items-center gap-3 sm:flex">
          <Bone className="size-8" />
          <Bone className="size-8" />
          <Bone className="h-8 w-40" />
        </div>
      </div>

      <div className={STATS}>
        {[MOBILE_INCOME, MOBILE_EXPENSES, MOBILE_REMAINING].map((mobile) => (
          <div key={mobile} className={cn("flex flex-col gap-2 max-sm:items-center", mobile)}>
            <Bone className="h-3 w-24" />
            <Bone className="h-8 w-32 max-w-full" />
          </div>
        ))}
      </div>

      {/* Gastos por categoría: total, medidor de media luna y leyenda */}
      <div className={cn(CARD, "lg:col-start-1", SAME_SIZE)}>
        <Bone className="h-4 w-40" />
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Bone className="h-3 w-28" />
            <Bone className="h-8 w-32" />
          </div>
          <div className="mx-auto aspect-[2/1] w-full max-w-[240px] rounded-t-full border-[1.5rem] border-b-0 border-fn-chip" />
        </div>
        <div className="flex flex-wrap gap-2">
          {["w-28", "w-24", "w-32", "w-24"].map((width, i) => (
            <Bone key={i} className={cn("h-7", width)} />
          ))}
        </div>
      </div>

      {/* Saldo total: título arriba y cifra abajo a la derecha */}
      <div className={cn(CARD, "min-h-40 justify-between", SAME_SIZE)}>
        <Bone className="h-4 w-20" />
        <div className="flex flex-col items-end gap-2">
          <Bone className="h-8 w-32 max-w-full" />
          <Bone className="h-3 w-20" />
        </div>
      </div>

      {/* Saldo por medio */}
      <div className={cn(CARD, "lg:col-span-2", SAME_SIZE)}>
        <Bone className="h-4 w-32" />
        <div className="flex flex-col divide-y divide-fn-line">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 py-2.5">
              <Bone className="size-9 shrink-0" />
              <Bone className="h-3.5 w-24" />
              <Bone className="ml-auto h-3.5 w-20" />
            </div>
          ))}
        </div>
      </div>

      {/* Gastos de los últimos 6 meses */}
      <div className={cn(CARD, "min-h-72 lg:col-start-1", SAME_SIZE)}>
        <Bone className="h-4 w-44" />
        <div className="flex min-h-48 flex-1 items-end gap-3 pl-8">
          {BAR_HEIGHTS.map((height) => (
            <Bone key={height} className={cn("flex-1 rounded-md", height)} />
          ))}
        </div>
      </div>

      {/* Presupuestos */}
      <div className={cn(CARD, "lg:col-span-3 lg:col-start-2", SAME_SIZE)}>
        <Bone className="h-4 w-28" />
        <div className="grid grid-cols-1 gap-3 pt-2 lg:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-xl border border-fn-line p-3">
              <div className="flex h-8 items-center justify-between gap-3">
                <Bone className="h-3.5 w-20" />
                <Bone className="h-8 w-28" />
              </div>
              <Bone className="h-1.5 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
