import type { TransferRow } from "@/features/boxes/services/transfers.service";
import type { TransactionRow } from "../services/transactions.service";

export type HistoryItem =
  | { kind: "transaction"; transaction: TransactionRow }
  | { kind: "transfer"; transfer: TransferRow };

const sortKey = (item: HistoryItem) => {
  const row = item.kind === "transaction" ? item.transaction : item.transfer;
  // Sin hora de creación es una fila recién registrada: va primero dentro de su día.
  return { date: row.date, createdAt: row.createdAt ?? "9999" };
};

// Une movimientos y movimientos entre cajas, del más reciente al más antiguo.
export function buildHistory(
  transactions: readonly TransactionRow[],
  transfers: readonly TransferRow[],
): HistoryItem[] {
  const items: HistoryItem[] = [
    ...transactions.map((transaction) => ({ kind: "transaction" as const, transaction })),
    ...transfers.map((transfer) => ({ kind: "transfer" as const, transfer })),
  ];
  return items.sort((a, b) => {
    const [first, second] = [sortKey(a), sortKey(b)];
    return second.date.localeCompare(first.date) || second.createdAt.localeCompare(first.createdAt);
  });
}
