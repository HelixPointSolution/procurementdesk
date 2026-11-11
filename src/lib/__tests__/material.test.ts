import { describe, it, expect } from "vitest";
import { materialMatch } from "../material";
import { analyseQuotes, perItemPicks, type InquiryItem, type QuoteItemInput } from "../compare";

describe("materialMatch — same grade, however it is written", () => {
  it.each([
    ["MIC 6", "MIC 6"],
    ["MIC 6", "MIC-6 cast plate"],
    ["718 6 SIDE MILL", "718"],          // machining words are not the grade
    ["718", "718H"],
    ["MS", "MS/S275JR"],
    ["MS", "Mild Steel"],
    ["SUS 304", "SS304"],                // SS and SUS are the same family
    ["SS 304", "Stainless Steel 304"],
    ["ALU 6061", "6061-T651"],           // family prefix and temper ignored
    ["6061", "AL6061 plate"],
    ["STAVAX", "STAVAX ESR"],
    ["NAK80", "NAK 80"],
    ["SKD11", "SKD-11"],
    ["P20", "P20 flat bar"],
  ])("%s ✓ %s", (asked, quoted) => {
    expect(materialMatch(asked, quoted)).toBe("exact");
  });

  it.each([
    ["MIC 6", "ALP Alcoplus 5080"],      // the client's own example
    ["718 6 SIDE MILL", "P20"],
    ["718 6 SIDE MILL", "1.2738"],       // an equivalent, not the same name: the purchaser decides
    ["STAVAX", "SUS420J2"],
    ["NYLON 6", "NYLON 66"],
    ["S50C", "S45C"],
    ["ALU 6061", "7075"],
    ["SUS 304", "SUS 316"],
    ["MS", "SS400"],                     // SS400 is not stainless
  ])("%s ✗ %s", (asked, quoted) => {
    expect(materialMatch(asked, quoted)).toBe("different");
  });

  it("cannot judge when either side names no material", () => {
    expect(materialMatch("MIC 6", "")).toBe("unknown");
    expect(materialMatch("", "MIC 6")).toBe("unknown");
    expect(materialMatch("PLATE", "MIC 6")).toBe("unknown");
  });
});

const inq = (id: string): InquiryItem => ({
  id, materialType: "MIC 6", thicknessRaw: "(10.00)", heightRaw: "(480.00)", lengthRaw: "(480.00)", qty: 1, itemRef: "",
});
const line = (price: number, materialRaw: string, t = "10.00"): QuoteItemInput => ({
  rfqItemId: "a", materialRaw, thicknessRaw: t, heightRaw: "480.00", lengthRaw: "480.00", qty: 1, price, notes: "",
});

describe("comparison — a different material is off-spec (client, 22 Oct)", () => {
  const r = analyseQuotes([inq("a")], [
    { supplierName: "WRONG GRADE", notes: "", items: [line(240, "ALP Alcoplus 5080")] },
    { supplierName: "RIGHT GRADE", notes: "", items: [line(300, "MIC 6")] },
    { supplierName: "NOT STATED", notes: "", items: [line(290, "", "12.7")] },
  ]);

  it("flags the line and the supplier", () => {
    const wrong = r.suppliers[0];
    expect(wrong.items[0].material).toBe("different");
    expect(wrong.items[0].specOk).toBe(false);
    expect(wrong.fullSpec).toBe(false);
    expect(wrong.materialIssues).toEqual(["Item 1: quoted ALP Alcoplus 5080 — asked MIC 6"]);
    expect(r.suppliers[1].items[0]).toMatchObject({ material: "exact", specOk: true });
  });

  it("no longer recommends the cheaper wrong material", () => {
    expect(r.recommended?.supplierName).toBe("RIGHT GRADE");
    expect(r.reasoning).toMatch(/Different material quoted by: WRONG GRADE/);
  });

  it("puts a wrong material last in the per-item pick, and shows each supplier's material", () => {
    const [p] = perItemPicks(r, [inq("a")], true);
    expect(p.offers.map((o) => o.supplierName)).toEqual(["RIGHT GRADE", "NOT STATED", "WRONG GRADE"]);
    expect(p.offers.map((o) => o.material)).toEqual(["exact", "unknown", "different"]);
    // Cheapest and closest size still report the facts, whatever the material.
    expect(p.cheapest?.supplierName).toBe("WRONG GRADE");
    expect(p.closest?.supplierName).toBe("WRONG GRADE");
  });
});
