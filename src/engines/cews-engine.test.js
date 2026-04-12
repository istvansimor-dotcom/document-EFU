// Unit tests for CEWS engine — classifyCews
import { describe, it, expect } from "vitest";
import { classifyCews } from "./cews-engine.js";

// ---------------------------------------------------------------------------
// classifyCews
// ---------------------------------------------------------------------------
describe("classifyCews", () => {
  it("returns 'critical' when called with no arguments (defaults mroi=0, flr=1)", () => {
    expect(classifyCews()).toBe("critical");
  });

  it("returns 'critical' when called with empty object (defaults mroi=0, flr=1)", () => {
    expect(classifyCews({})).toBe("critical");
  });

  it("returns 'critical' when mroi < 1 regardless of flr", () => {
    expect(classifyCews({ mroi: 0, flr: 0 })).toBe("critical");
    expect(classifyCews({ mroi: 0.5, flr: 0.1 })).toBe("critical");
    expect(classifyCews({ mroi: 0.99, flr: 0.0 })).toBe("critical");
  });

  it("returns 'critical' when flr > 0.5 regardless of mroi", () => {
    expect(classifyCews({ mroi: 5, flr: 0.51 })).toBe("critical");
    expect(classifyCews({ mroi: 10, flr: 1.0 })).toBe("critical");
  });

  it("returns 'critical' when both mroi < 1 and flr > 0.5", () => {
    expect(classifyCews({ mroi: 0.5, flr: 0.6 })).toBe("critical");
  });

  it("returns 'watch' when mroi is in [1, 3) and flr ≤ 0.5", () => {
    expect(classifyCews({ mroi: 1.0, flr: 0.3 })).toBe("watch");
    expect(classifyCews({ mroi: 2.0, flr: 0.2 })).toBe("watch");
    expect(classifyCews({ mroi: 2.99, flr: 0.1 })).toBe("watch");
  });

  it("returns 'watch' when flr is in (0.3, 0.5] and mroi ≥ 1", () => {
    expect(classifyCews({ mroi: 1.5, flr: 0.4 })).toBe("watch");
    expect(classifyCews({ mroi: 4, flr: 0.31 })).toBe("watch");
    expect(classifyCews({ mroi: 3, flr: 0.5 })).toBe("watch");
  });

  it("returns 'watch' at the exact mroi=1 boundary with low flr", () => {
    // mroi=1 is NOT < 1 so first critical check fails; mroi=1 IS < 3 → watch
    expect(classifyCews({ mroi: 1, flr: 0.1 })).toBe("watch");
  });

  it("returns 'stable' when mroi ≥ 3 and flr ≤ 0.3", () => {
    expect(classifyCews({ mroi: 3, flr: 0.3 })).toBe("stable");
    expect(classifyCews({ mroi: 5, flr: 0.0 })).toBe("stable");
    expect(classifyCews({ mroi: 10, flr: 0.1 })).toBe("stable");
  });

  it("returns 'stable' at exact mroi=3 boundary with flr=0.3", () => {
    // mroi=3: NOT < 1, NOT < 3 → second check fails; flr=0.3: NOT > 0.3 → stable
    expect(classifyCews({ mroi: 3, flr: 0.3 })).toBe("stable");
  });

  it("returns 'stable' for very high mroi and zero flr", () => {
    expect(classifyCews({ mroi: 100, flr: 0 })).toBe("stable");
  });

  it("handles mroi and flr at exact watch/stable boundary correctly", () => {
    // mroi=3 flr=0.30 → stable; flr=0.31 → watch
    expect(classifyCews({ mroi: 3, flr: 0.30 })).toBe("stable");
    expect(classifyCews({ mroi: 3, flr: 0.31 })).toBe("watch");
  });
});
