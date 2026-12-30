import type { Box } from "../services/boxes.service";

// Las mismas reglas que el trigger handle_box_deletion, revisadas antes de tocar la pantalla:
// así una caja que la BD va a rechazar nunca llega a desaparecer. Devuelve el motivo, o null
// si se puede eliminar.
export function boxDeletionBlock(box: Box, boxes: readonly Box[]): string | null {
  const balance = Number(box.balance);
  if (balance === 0) return null;
  if (balance < 0) return "tiene saldo negativo y primero debes dejarla en cero";
  if (box.is_primary) return "es tu caja principal y primero debes marcar otra como principal";
  if (!boxes.some((other) => other.is_primary)) {
    return "debes marcar una caja como principal primero";
  }
  return null;
}
