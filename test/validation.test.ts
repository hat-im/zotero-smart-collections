import { assert } from "chai";
import { selfReferenceError } from "../src/modules/validation";

describe("rule validation", function () {
  const rule = (condition: string, value = "") => ({
    condition,
    operator: "is",
    value,
  });

  it("should reject rules about the collection's own contents", function () {
    assert.equal(
      selfReferenceError([rule("collection", "ABC")], "ABC"),
      "smartcollections-error-self",
    );
    assert.equal(
      selfReferenceError([rule("unfiled")]),
      "smartcollections-error-unfiled",
    );
  });

  it("should accept a rule about another collection", function () {
    assert.isNull(selfReferenceError([rule("collection", "XYZ")], "ABC"));
  });
});
