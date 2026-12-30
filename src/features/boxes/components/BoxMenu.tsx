import {
  IconArrowDown,
  IconArrowUp,
  IconDots,
  IconEdit,
  IconStar,
  IconTrash,
} from "@tabler/icons-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TransferDirection } from "../lib/box-transfers";

interface BoxMenuProps {
  boxName: string;
  isPrimary: boolean;
  canTransfer: boolean;
  disabled: boolean;
  onTransfer: (direction: TransferDirection) => void;
  onEdit: () => void;
  onSetPrimary: () => void;
  onDelete: () => void;
}

const ITEM = "fn-menu-item gap-3 px-5 py-3";

// Todas las acciones de una caja en un solo botón, para que la cuadrícula muestre solo cifras.
export default function BoxMenu({
  boxName,
  isPrimary,
  canTransfer,
  disabled,
  onTransfer,
  onEdit,
  onSetPrimary,
  onDelete,
}: BoxMenuProps) {
  return (
    // No modal: varias acciones abren un campo en la tarjeta, y un menú modal le quitaría el foco.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`Acciones de ${boxName}`}
        title="Acciones"
        className="fn-icon-button flex size-8 shrink-0 items-center justify-center rounded-full text-fn-muted hover:text-fn-text"
      >
        <IconDots className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="fn-menu w-60 p-0">
        {canTransfer && (
          <>
            <DropdownMenuItem
              disabled={disabled}
              onSelect={() => onTransfer("deposit")}
              className={ITEM}
            >
              <IconArrowDown className="text-success" aria-hidden />
              Agregar
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={disabled}
              onSelect={() => onTransfer("withdrawal")}
              className={ITEM}
            >
              <IconArrowUp className="text-negative" aria-hidden />
              Retirar
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem onSelect={onEdit} className={ITEM}>
          <IconEdit className="text-[color-mix(in_oklab,var(--fn-brand)_65%,white)]" aria-hidden />
          Editar
        </DropdownMenuItem>
        {!isPrimary && (
          <DropdownMenuItem disabled={disabled} onSelect={onSetPrimary} className={ITEM}>
            <IconStar className="text-warning" aria-hidden />
            Marcar como principal
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={onDelete}
          className={`${ITEM} text-negative focus:text-negative`}
        >
          <IconTrash aria-hidden />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
