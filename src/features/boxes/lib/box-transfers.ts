import { parseAmount } from "@/lib/utils";
import type { Box } from "../services/boxes.service";

// "deposit" = Agregar (de la principal a la caja); "withdrawal" = Retirar (al revés).
export type TransferDirection = "deposit" | "withdrawal";

export type TransferCheck = { ok: true; amount: number } | { ok: false; message: string };

interface TransferRequest {
  amountText: string;
  direction: TransferDirection;
  box: Box;
  boxes: readonly Box[];
}

// La BD guarda hasta 3 decimales: se redondea para que la coma flotante no deje restos.
const roundAmount = (amount: number) => Math.round(amount * 1000) / 1000;

export const findPrimaryBox = (boxes: readonly Box[]) => boxes.find((box) => box.is_primary);

export const canTransfer = (box: Box, boxes: readonly Box[]) =>
  !box.is_primary && findPrimaryBox(boxes) !== undefined;

// Las mismas reglas que transfer_between_boxes, para avisar antes de llamar a la BD.
export function checkTransfer({
  amountText,
  direction,
  box,
  boxes,
}: TransferRequest): TransferCheck {
  const primary = findPrimaryBox(boxes);
  if (!primary) return { ok: false, message: "Primero marca una caja como principal" };
  if (box.id === primary.id) {
    return { ok: false, message: "Elige una caja distinta de la principal" };
  }

  const amount = parseAmount(amountText);
  if (amount === undefined || amount <= 0) {
    return { ok: false, message: "Ingresa un monto mayor a 0 (hasta 3 decimales)" };
  }

  const source = direction === "deposit" ? primary : box;
  if (amount > roundAmount(Number(source.balance))) {
    return { ok: false, message: "El monto supera el saldo disponible" };
  }
  return { ok: true, amount };
}

// Saldos que se muestran mientras la BD confirma. Devuelve una lista nueva sin tocar la original.
export function applyTransfer(
  boxes: readonly Box[],
  boxId: string,
  direction: TransferDirection,
  amount: number,
): Box[] {
  const primary = findPrimaryBox(boxes);
  if (!primary || primary.id === boxId || !boxes.some((box) => box.id === boxId)) {
    return [...boxes];
  }

  const signedAmount = direction === "deposit" ? amount : -amount;
  return boxes.map((box) => {
    if (box.id === boxId) {
      return { ...box, balance: roundAmount(Number(box.balance) + signedAmount) };
    }
    if (box.id === primary.id) {
      return { ...box, balance: roundAmount(Number(box.balance) - signedAmount) };
    }
    return box;
  });
}

// Frase que se ve en Transacciones. `boxName` es null cuando la caja ya se eliminó.
export function describeTransfer(direction: TransferDirection, boxName: string | null): string {
  const name = boxName ?? "Caja eliminada";
  return direction === "deposit"
    ? `Agregaste dinero a tu ${name}`
    : `Retiraste dinero de tu ${name}`;
}

// El ícono cuenta lo que le pasa a la principal: al agregar sale dinero y al retirar entra.
export const transferIconType = (direction: TransferDirection) =>
  direction === "deposit" ? ("expense" as const) : ("income" as const);

// Un motivo por cada código que lanza transfer_between_boxes, redactado para seguir a "porque".
const FAILURE_REASONS: Readonly<Record<string, string>> = {
  INSUFFICIENT_FUNDS: "el saldo disponible ya no alcanza para ese monto",
  PRIMARY_REQUIRED: "debes marcar una caja como principal primero",
  PRIMARY_CHANGED: "la caja principal cambió, inténtalo de nuevo",
  SAME_BOX: "debes elegir una caja distinta de la principal",
  BOX_NOT_FOUND: "la caja ya no existe",
  INVALID_AMOUNT: "el monto no es válido",
};

export function transferFailureMessage(offline: boolean, code?: string): string {
  const reason = offline ? "no hay conexión a internet" : FAILURE_REASONS[code ?? ""];
  return reason ? `No se pudo mover el dinero porque ${reason}` : "No se pudo mover el dinero";
}
