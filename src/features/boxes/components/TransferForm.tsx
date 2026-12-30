import { IconCheck, IconX } from "@tabler/icons-react";
import { cn, fmt } from "@/lib/utils";
import type { TransferDirection } from "../lib/box-transfers";

interface TransferFormProps {
  boxId: string;
  boxName: string;
  direction: TransferDirection;
  // Caja de donde sale el dinero.
  sourceName: string;
  sourceBalance: number;
  amount: string;
  message: string;
  onAmountChange: (text: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

// "Agregar" o "Retirar" dentro de la misma tarjeta, sin ventana emergente.
export default function TransferForm({
  boxId,
  boxName,
  direction,
  sourceName,
  sourceBalance,
  amount,
  message,
  onAmountChange,
  onConfirm,
  onCancel,
}: TransferFormProps) {
  const title = direction === "deposit" ? `Agregar a ${boxName}` : `Retirar de ${boxName}`;

  return (
    <div className="flex h-full w-full flex-col justify-center gap-2">
      <span className="truncate text-sm font-medium text-fn-text">{title}</span>
      <div className="flex items-center gap-2">
        <input
          id={`transfer-${boxId}`}
          name={`transfer-${boxId}`}
          type="text"
          inputMode="decimal"
          placeholder="Monto"
          aria-label="Monto"
          className="fn-input h-9 min-w-0 flex-1"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onConfirm();
            if (e.key === "Escape") onCancel();
          }}
          autoComplete="off"
          autoFocus
        />
        <button
          onClick={onConfirm}
          aria-label="Confirmar"
          title="Confirmar"
          className="fn-button size-9 shrink-0"
        >
          <IconCheck className="h-4 w-4" />
        </button>
        <button
          onClick={onCancel}
          aria-label="Cancelar"
          title="Cancelar"
          className="fn-icon-button flex size-9 shrink-0 items-center justify-center rounded-full text-fn-muted"
        >
          <IconX className="h-4 w-4" />
        </button>
      </div>
      <p aria-live="polite" className={cn("text-xs", message ? "text-negative" : "text-fn-muted")}>
        {message || `Tienes disponible ${fmt(sourceBalance)} en ${sourceName}`}
      </p>
    </div>
  );
}
