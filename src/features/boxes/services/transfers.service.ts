import { supabase } from "@/lib/supabase";
import { failureReason, type OperationResult } from "@/lib/supabase-errors";
import type { TransferDirection } from "../lib/box-transfers";

export interface TransferRow {
  id: string;
  direction: TransferDirection;
  amount: number;
  date: string;
  createdAt: string;
  // La caja distinta de la principal; null si ya se eliminó.
  boxName: string | null;
}

interface TransferListRow {
  id: string;
  direction: TransferDirection;
  amount: number | string;
  date: string;
  created_at: string;
  from_box: { name: string } | null;
  to_box: { name: string } | null;
}

type TransferResult = OperationResult & { code?: string };

const TRANSFER_COLUMNS =
  "id, direction, amount, date, created_at, " +
  "from_box:boxes!transfers_from_box_id_fkey(name), to_box:boxes!transfers_to_box_id_fkey(name)";

export const transfersService = {
  // Movimientos entre cajas de un mes ("YYYY-MM").
  async getTransfers(month: string): Promise<TransferRow[]> {
    const [yearNumber = 0, monthNumber = 1] = month.split("-").map(Number);
    const nextMonthStart =
      monthNumber === 12
        ? `${yearNumber + 1}-01-01`
        : `${yearNumber}-${String(monthNumber + 1).padStart(2, "0")}-01`;

    const { data, error } = await supabase
      .from("transfers")
      .select(TRANSFER_COLUMNS)
      .gte("date", `${month}-01`)
      .lt("date", nextMonthStart)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    // Se lanza el error para que React Query no cachee un [] como si fuera válido.
    if (error) {
      console.error("Error obteniendo los movimientos entre cajas:", error);
      throw new Error(error.message);
    }

    return ((data ?? []) as unknown as TransferListRow[]).map((row) => ({
      id: row.id,
      direction: row.direction,
      amount: Number(row.amount),
      date: row.date,
      createdAt: row.created_at,
      boxName: (row.direction === "deposit" ? row.to_box : row.from_box)?.name ?? null,
    }));
  },

  // El id lo genera el cliente: repetir el envío no mueve el dinero dos veces.
  async transferBetweenBoxes(params: {
    id: string;
    boxId: string;
    direction: TransferDirection;
    amount: number;
  }): Promise<TransferResult> {
    const { error } = await supabase.rpc("transfer_between_boxes", {
      p_id: params.id,
      p_box: params.boxId,
      p_direction: params.direction,
      p_amount: params.amount,
    });
    if (error) {
      console.error("Error moviendo dinero entre cajas:", error);
      // La función manda en `details` el código del rechazo.
      return { ok: false, reason: failureReason(error), code: error.details };
    }
    return { ok: true };
  },

  async setPrimaryBox(boxId: string): Promise<OperationResult> {
    const { error } = await supabase.rpc("set_primary_box", { p_box: boxId });
    if (error) {
      console.error("Error marcando la caja principal:", error);
      return { ok: false, reason: failureReason(error) };
    }
    return { ok: true };
  },
};
