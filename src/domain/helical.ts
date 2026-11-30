/** External, unshifted normal-system gears; angle measured from the work axis. */
const positive = (n: number) => {
  if (!Number.isFinite(n) || n <= 0) throw new Error("positive");
};
export function helixGeometry(diameter: number, angle: number) {
  positive(diameter);
  if (!Number.isFinite(angle) || angle <= 0 || angle >= 90)
    throw new Error("angle");
  const lead = (Math.PI * diameter) / Math.tan((angle * Math.PI) / 180);
  if (!Number.isFinite(lead) || lead <= 0) throw new Error("range");
  return { diameter, lead };
}
export function helicalGear(module: number, teeth: number, angle: number) {
  positive(module);
  if (!Number.isInteger(teeth) || teeth < 12) throw new Error("teeth");
  const beta = (angle * Math.PI) / 180;
  const geometry = helixGeometry((module * teeth) / Math.cos(beta), angle);
  return {
    ...geometry,
    outside: geometry.diameter + 2 * module,
    virtualTeeth: teeth / Math.pow(Math.cos(beta), 3),
  };
}
export function parseGears(text: string): number[] {
  if (!text.trim()) throw new Error("gears");
  const tokens = text.trim().split(/[\s,;]+/);
  const gears = tokens.map(Number);
  if (
    gears.length > 32 ||
    tokens.some((t) => !/^\d+$/.test(t)) ||
    gears.some((n) => !Number.isSafeInteger(n) || n < 10 || n > 200)
  )
    throw new Error("gears");
  if (gears.length < 2) throw new Error("gears");
  return gears;
}
export type GearTrain = {
  gears: number[];
  ratio: number;
  lead: number;
  angle: number;
  error: number;
};
/** A drives B; B and C share a stud; C drives D. Physical wheels cannot be reused. */
export function findGearTrains(
  gears: number[],
  screwLead: number,
  headRatio: number,
  diameter: number,
  angle: number,
): GearTrain[] {
  positive(screwLead);
  positive(headRatio);
  parseGears(gears.join(" "));
  const target = helixGeometry(diameter, angle).lead;
  const machineLead = screwLead * headRatio;
  positive(machineLead);
  const best: GearTrain[] = [];
  const seen = new Set<string>();
  const add = (wheels: number[], ratio: number) => {
    const lead = machineLead / ratio;
    const actualAngle =
      (Math.atan((Math.PI * diameter) / lead) * 180) / Math.PI;
    const error = actualAngle - angle;
    if (!Number.isFinite(lead) || !Number.isFinite(actualAngle)) return;
    if (best.length === 5 && Math.abs(error) >= Math.abs(best[4].error)) return;
    const key = wheels.join("/");
    if (seen.has(key)) return;
    seen.add(key);
    best.push({ gears: wheels, ratio, lead, angle: actualAngle, error });
    best.sort(
      (a, b) =>
        Math.abs(a.error) - Math.abs(b.error) ||
        a.gears.length - b.gears.length,
    );
    best.splice(5);
  };
  for (let a = 0; a < gears.length; a++)
    for (let b = 0; b < gears.length; b++) {
      if (a === b) continue;
      add([gears[a], gears[b]], gears[a] / gears[b]);
      for (let c = 0; c < gears.length; c++)
        for (let d = 0; d < gears.length; d++) {
          if (a === c || a === d || b === c || b === d || c === d) continue;
          add(
            [gears[a], gears[b], gears[c], gears[d]],
            (gears[a] * gears[c]) / (gears[b] * gears[d]),
          );
        }
    }
  // target is validated above; candidates are ranked by actual angular error, not rounded ratio.
  if (!Number.isFinite(target)) throw new Error("range");
  return best;
}
