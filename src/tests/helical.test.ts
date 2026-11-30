import {
  findGearTrains,
  helicalGear,
  helixGeometry,
  parseGears,
} from "../domain/helical";
describe("helical milling", () => {
  test("30° normal-module gear uses pitch diameter, not outside diameter", () => {
    const r = helicalGear(2, 30, 30);
    expect(r.diameter).toBeCloseTo(69.2820323);
    expect(r.outside).toBeCloseTo(73.2820323);
    expect(r.lead).toBeCloseTo(376.9911184);
    expect(r.virtualTeeth).toBeCloseTo(46.1880215);
  });
  test("equal wheels reproduce machine lead of 40 × 5 = 200 mm", () => {
    const beta = (Math.atan((Math.PI * 60) / 200) * 180) / Math.PI;
    const [r] = findGearTrains([40, 40], 5, 40, 60, beta);
    expect(r.gears).toEqual([40, 40]);
    expect(r.lead).toBeCloseTo(200);
    expect(r.error).toBeCloseTo(0);
  });
  test("driver/driven orientation gives half the machine lead for a 2:1 train", () => {
    const beta = (Math.atan((Math.PI * 50) / 100) * 180) / Math.PI;
    const [r] = findGearTrains([80, 40], 5, 40, 50, beta);
    expect(r.gears).toEqual([80, 40]);
    expect(r.lead).toBeCloseTo(100);
    expect(r.angle).toBeCloseTo(beta);
  });
  test("compound train uses only physically available wheels", () => {
    const inventory = [24, 32, 40, 48];
    for (const r of findGearTrains(inventory, 5, 40, 60, 35)) {
      expect(new Set(r.gears).size).toBe(r.gears.length);
      expect(r.lead * r.ratio).toBeCloseTo(200);
      expect(helixGeometry(60, r.angle).lead).toBeCloseTo(r.lead);
    }
  });
  test("does not invent duplicate wheels and ranks actual angular error", () => {
    const r = findGearTrains([20, 30, 40, 60], 6.35, 40, 60, 27);
    for (let i = 1; i < r.length; i++)
      expect(Math.abs(r[i].error)).toBeGreaterThanOrEqual(
        Math.abs(r[i - 1].error),
      );
    expect(r.every((t) => new Set(t.gears).size === t.gears.length)).toBe(true);
  });
  test("rejects invalid geometry and wheel inventories", () => {
    for (const beta of [0, 90, -1, NaN])
      expect(() => helixGeometry(50, beta)).toThrow();
    expect(() => helicalGear(2, 12.5, 30)).toThrow();
    for (const s of [
      "",
      "40.5 20",
      "8 20",
      "20 foo",
      Array(33).fill("40").join(" "),
    ])
      expect(() => parseGears(s)).toThrow();
    expect(parseGears("40 40; 60,80")).toEqual([40, 40, 60, 80]);
  });
});
