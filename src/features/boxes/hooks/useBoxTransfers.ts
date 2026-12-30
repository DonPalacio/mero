import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  primaryBoxSettled,
  setPrimaryBoxOptimistic,
  transferConfirmed,
  transferOptimistic,
} from "@/lib/queries";
import { formatTypedAmount, generateUuid, localISODate } from "@/lib/utils";
import {
  checkTransfer,
  findPrimaryBox,
  transferFailureMessage,
  type TransferDirection,
} from "../lib/box-transfers";
import type { Box } from "../services/boxes.service";
import { transfersService } from "../services/transfers.service";

interface ActiveTransfer {
  boxId: string;
  direction: TransferDirection;
}

const FAILED = { ok: false, reason: "error" } as const;

// Caja principal y "Agregar" / "Retirar". `waitForCreation` espera el alta de una caja recién
// creada: sin eso la BD todavía no la conocería.
export function useBoxTransfers(
  boxes: readonly Box[],
  waitForCreation: (id: string) => Promise<boolean>,
) {
  const queryClient = useQueryClient();
  const [activeTransfer, setActiveTransfer] = useState<ActiveTransfer | null>(null);
  const [transferAmount, setTransferAmount] = useState("");
  const [transferMessage, setTransferMessage] = useState("");
  // Mientras se guarda la principal no se mueve dinero: la BD aún tendría la anterior.
  const [savingPrimary, setSavingPrimary] = useState(false);

  function startTransfer(boxId: string, direction: TransferDirection) {
    setActiveTransfer({ boxId, direction });
    setTransferAmount("");
    setTransferMessage("");
  }

  function cancelTransfer() {
    setActiveTransfer(null);
  }

  function changeTransferAmount(text: string) {
    setTransferAmount((previous) => formatTypedAmount(text, previous));
    setTransferMessage("");
  }

  async function confirmTransfer() {
    const box = boxes.find((item) => item.id === activeTransfer?.boxId);
    if (!activeTransfer || !box) return;
    const { direction } = activeTransfer;

    const check = checkTransfer({ amountText: transferAmount, direction, box, boxes });
    if (!check.ok) {
      setTransferMessage(check.message);
      return;
    }
    // Se cierra de inmediato: un doble clic no puede enviar dos veces.
    setActiveTransfer(null);
    if (!(await waitForCreation(box.id))) return;

    const id = generateUuid();
    const revert = await transferOptimistic(queryClient, {
      boxId: box.id,
      direction,
      row: {
        id,
        direction,
        amount: check.amount,
        date: localISODate(),
        createdAt: new Date().toISOString(),
        boxName: box.name,
      },
    });

    const result = await transfersService
      .transferBetweenBoxes({ id, boxId: box.id, direction, amount: check.amount })
      .catch(() => FAILED);

    if (result.ok) {
      await transferConfirmed(queryClient);
      return;
    }

    await revert();
    toast.error(
      transferFailureMessage(
        result.reason === "offline",
        "code" in result ? result.code : undefined,
      ),
    );
  }

  async function markAsPrimary(boxId: string) {
    setSavingPrimary(true);
    setActiveTransfer(null);
    if (await waitForCreation(boxId)) {
      await setPrimaryBoxOptimistic(queryClient, boxId);
      const result = await transfersService.setPrimaryBox(boxId).catch(() => FAILED);
      await primaryBoxSettled(queryClient);
      if (!result.ok) toast.error("No se pudo marcar la caja como principal");
    }
    setSavingPrimary(false);
  }

  return {
    primaryBox: findPrimaryBox(boxes),
    activeTransfer,
    transferAmount,
    transferMessage,
    savingPrimary,
    startTransfer,
    cancelTransfer,
    changeTransferAmount,
    confirmTransfer,
    markAsPrimary,
  };
}
