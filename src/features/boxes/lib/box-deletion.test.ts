/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import type { Box } from "../services/boxes.service";
import { boxDeletionBlock } from "./box-deletion";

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

const primary = makeBox("principal", 500, true);

describe("boxDeletionBlock", () => {
  test("permite eliminar una caja en cero, aunque sea la principal", () => {
    expect(boxDeletionBlock(makeBox("a", 0), [])).toBeNull();
    expect(boxDeletionBlock(makeBox("p", 0, true), [])).toBeNull();
  });

  test("con dinero solo se elimina si otra principal puede recibirlo", () => {
    const box = makeBox("a", 100);
    expect(boxDeletionBlock(box, [box, primary])).toBeNull();
    expect(boxDeletionBlock(box, [box])).toContain("principal");
  });

  test("bloquea la principal con dinero y las cajas en negativo", () => {
    expect(boxDeletionBlock(primary, [primary])).toContain("es tu caja principal");
    expect(boxDeletionBlock(makeBox("a", -1), [primary])).toContain("negativo");
  });
});
