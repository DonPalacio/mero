/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import type { Box } from "../services/boxes.service";
import {
  applyTransfer,
  canTransfer,
  checkTransfer,
  describeTransfer,
  transferFailureMessage,
  transferIconType,
} from "./box-transfers";

const makeBox = (id: string, balance: number, isPrimary = false): Box => ({
  id,
  name: id,
  balance,
  color: null,
  icon: null,
  ea_rate: null,
  yield_from: null,
  is_primary: isPrimary,
});

const primary = makeBox("principal", 100_000, true);
const travel = makeBox("viajes", 50_000);
const car = makeBox("carro", 10);
const boxes = Object.freeze([primary, travel, car].map((box) => Object.freeze(box)));
const balances = (list: readonly Box[]) => list.map((box) => box.balance);

const check = (amountText: string, direction: "deposit" | "withdrawal", box = travel) =>
  checkTransfer({ amountText, direction, box, boxes });

describe("checkTransfer", () => {
  test("acepta un monto en formato es-CO hasta el saldo de origen", () => {
    expect(check("100.000", "deposit")).toEqual({ ok: true, amount: 100_000 });
    expect(check("50.000", "withdrawal")).toEqual({ ok: true, amount: 50_000 });
    expect(check("1,505", "deposit")).toEqual({ ok: true, amount: 1.505 });
  });

  test.each(["", "0", "-5", "abc", "1,0001"])("rechaza el monto %p", (amountText) => {
    expect(check(amountText, "deposit").ok).toBe(false);
  });

  test("rechaza un monto mayor al saldo de la caja de origen", () => {
    expect(check("100.001", "deposit").ok).toBe(false);
    expect(check("50.001", "withdrawal").ok).toBe(false);
  });

  test("exige una principal y una caja distinta de ella", () => {
    expect(check("1", "deposit", primary).ok).toBe(false);
    expect(
      checkTransfer({ amountText: "1", direction: "deposit", box: travel, boxes: [travel] }).ok,
    ).toBe(false);
  });
});

describe("applyTransfer", () => {
  test("agregar pasa dinero de la principal a la caja", () => {
    expect(balances(applyTransfer(boxes, "viajes", "deposit", 30_000))).toEqual([
      70_000, 80_000, 10,
    ]);
  });

  test("retirar lo devuelve a la principal sin cambiar el total", () => {
    expect(balances(applyTransfer(boxes, "viajes", "withdrawal", 50_000))).toEqual([
      150_000, 0, 10,
    ]);
  });

  test("no deja restos de coma flotante", () => {
    const small = [makeBox("p", 0.3, true), makeBox("a", 0.1)];
    expect(balances(applyTransfer(small, "a", "deposit", 0.1))).toEqual([0.2, 0.2]);
  });

  test("no modifica la lista ni las cajas originales", () => {
    const result = applyTransfer(boxes, "viajes", "deposit", 1);
    expect(result).not.toBe(boxes);
    expect(balances(boxes)).toEqual([100_000, 50_000, 10]);
  });

  test("con una caja inexistente o la principal no cambia nada", () => {
    expect(balances(applyTransfer(boxes, "otra", "deposit", 1))).toEqual(balances(boxes));
    expect(balances(applyTransfer(boxes, "principal", "deposit", 1))).toEqual(balances(boxes));
  });
});

test("canTransfer oculta los botones en la principal y cuando no hay ninguna", () => {
  expect(canTransfer(travel, boxes)).toBe(true);
  expect(canTransfer(primary, boxes)).toBe(false);
  expect(canTransfer(travel, [travel])).toBe(false);
});

test("describe el movimiento y su ícono", () => {
  expect(describeTransfer("deposit", "Viajes")).toBe("Agregaste dinero a tu Viajes");
  expect(describeTransfer("withdrawal", null)).toBe("Retiraste dinero de tu Caja eliminada");
  expect(transferIconType("deposit")).toBe("expense");
  expect(transferIconType("withdrawal")).toBe("income");
});

test("el aviso de fallo dice el motivo cuando se conoce", () => {
  expect(transferFailureMessage(false, "INSUFFICIENT_FUNDS")).toBe(
    "No se pudo mover el dinero porque el saldo disponible ya no alcanza para ese monto",
  );
  expect(transferFailureMessage(true)).toBe(
    "No se pudo mover el dinero porque no hay conexión a internet",
  );
  expect(transferFailureMessage(false, "OTRO")).toBe("No se pudo mover el dinero");
});
