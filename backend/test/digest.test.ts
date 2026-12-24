import { describe, expect, it } from "vitest";
import { artifactDigest, canonicalJson } from "../src/publication/digest.ts";

describe("canonicalJson", () => {
  it("matches the example in RFC 8785, section 3.2", () => {
    const input = JSON.parse(String.raw`{
      "numbers": [333333333.33333329, 1E30, 4.50, 2e-3, 0.000000000000000000000000001],
      "string": "\u20ac$\u000F\u000aA'\u0042\u0022\u005c\\\"\/",
      "literals": [null, true, false]
    }`) as unknown;
    expect(canonicalJson(input)).toBe(
      String.raw`{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\u000f\nA'B\"\\\\\"/"}`,
    );
  });

  it("sorts keys at every level, by UTF-16 code unit", () => {
    expect(canonicalJson({ b: { z: 1, a: [{ d: 1, c: 2 }] }, a: 0, B: 0, ö: 0, "10": 0, "9": 0 })).toBe(
      '{"10":0,"9":0,"B":0,"a":0,"b":{"a":[{"c":2,"d":1}],"z":1},"ö":0}',
    );
  });

  it("drops undefined members and refuses values JSON cannot hold", () => {
    expect(canonicalJson({ a: undefined, b: -0 })).toBe('{"b":0}');
    for (const bad of [NaN, Infinity, undefined, () => 0]) expect(() => canonicalJson([bad])).toThrow(TypeError);
  });
});

describe("artifactDigest", () => {
  it("ignores formatting and key order but not content", () => {
    // echo -n '{"a":1.5,"b":"x"}' | sha256sum
    const expected = "65fd242cae36459932b524820d2925d23153aa1a19e15f7b9c418cfecfe86674";
    expect(artifactDigest({ b: "x", a: 1.5 })).toBe(expected);
    expect(artifactDigest(JSON.parse('{ "a": 1.50, "b": "x" }'))).toBe(expected);
    expect(artifactDigest({ b: "y", a: 1.5 })).not.toBe(expected);
  });
});
