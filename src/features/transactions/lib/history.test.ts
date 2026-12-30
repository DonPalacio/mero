/// <reference types="bun" />
import { expect, test } from "bun:test";
import type { TransferRow } from "@/features/boxes/services/transfers.service";
import type { TransactionRow } from "../services/transactions.service";
import { buildHistory } from "./history";

const transaction = (id: string, date: string, createdAt?: string): TransactionRow => ({
  id,
  type: "expense",
  amount: 1,
  category: "",
  box: "Caja",
  date,
  note: "",
  ...(createdAt ? { createdAt } : {}),
});

const transfer = (id: string, date: string, createdAt: string): TransferRow => ({
  id,
  direction: "deposit",
  amount: 1,
  date,
  createdAt,
  boxName: "Viajes",
});

test("intercala por fecha y hora, con lo recién registrado primero", () => {
  const history = buildHistory(
    [
      transaction("nuevo", "2026-12-30"),
      transaction("medio", "2026-12-30", "2026-12-30T10:00:00"),
      transaction("viejo", "2026-12-01", "2026-12-01T10:00:00"),
    ],
    [transfer("traspaso", "2026-12-30", "2026-12-30T11:00:00")],
  );

  expect(
    history.map((item) => (item.kind === "transaction" ? item.transaction.id : item.transfer.id)),
  ).toEqual(["nuevo", "traspaso", "medio", "viejo"]);
});
