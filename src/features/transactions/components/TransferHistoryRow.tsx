import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react";
import { describeTransfer, transferIconType } from "@/features/boxes/lib/box-transfers";
import type { TransferRow } from "@/features/boxes/services/transfers.service";
import { cn, fmt } from "@/lib/utils";

// Fila de un movimiento entre cajas. No tiene botón de eliminar: se deshace con el contrario.
export default function TransferHistoryRow({ transfer }: { transfer: TransferRow }) {
  const isExpense = transferIconType(transfer.direction) === "expense";

  return (
    <div
      data-tx-row
      className="flex shrink-0 flex-col justify-between gap-3 border-b border-fn-line py-3 last:border-b-0 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            isExpense
              ? "bg-linear-to-b from-negative/30 to-negative/15"
              : "bg-linear-to-b from-success/30 to-success/15",
          )}
        >
          {isExpense ? (
            <IconArrowDownRight className="size-5 text-negative" aria-hidden />
          ) : (
            <IconArrowUpRight className="size-5 text-success" aria-hidden />
          )}
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-fn-text">
            {describeTransfer(transfer.direction, transfer.boxName)}
          </span>
          <span className="text-xs text-fn-muted">{transfer.date}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
        <span
          className={cn(
            "whitespace-nowrap font-semibold tabular-nums",
            isExpense ? "text-fn-text" : "text-success",
          )}
        >
          {isExpense ? "-" : "+"}
          {fmt(transfer.amount)}
        </span>
        {/* Mismo ancho que el botón de las demás filas, para que los montos queden alineados. */}
        <span aria-hidden className="size-8" />
      </div>
    </div>
  );
}
