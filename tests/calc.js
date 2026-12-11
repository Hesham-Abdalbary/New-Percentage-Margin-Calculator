"use strict";

const assert = require("node:assert/strict");
const Calc = require("../js/calc.js");

let passed = 0;

function test(name, run) {
  try {
    run();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
}

function approximately(actual, expected, epsilon = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} is not close to ${expected}`);
}

function expectError(result, code, field) {
  assert.equal(result.ok, false);
  assert.equal(result.error.code, code);

  if (field) {
    assert.equal(result.error.field, field);
  }
}

test("percent of calculates a standard result", function () {
  assert.deepEqual(Calc.percentOf({ percentage: 20, number: 80 }), {
    ok: true,
    percentage: 20,
    number: 80,
    decimal: 0.2,
    result: 16
  });
});

test("percent of accepts zero and decimal values", function () {
  assert.equal(Calc.percentOf({ percentage: 0, number: 80 }).result, 0);
  approximately(Calc.percentOf({ percentage: 12.5, number: 64 }).result, 8);
});

test("percent of accepts percentages over 100", function () {
  assert.equal(Calc.percentOf({ percentage: 150, number: 40 }).result, 60);
});

test("percent of rejects negative inputs", function () {
  expectError(Calc.percentOf({ percentage: -1, number: 80 }), "NEGATIVE_NUMBER", "percentage");
  expectError(Calc.percentOf({ percentage: 20, number: -80 }), "NEGATIVE_NUMBER", "number");
});

test("percent of rejects missing and non-numeric inputs", function () {
  expectError(Calc.percentOf({ percentage: 20 }), "MISSING_INPUT");
  expectError(Calc.percentOf({ percentage: NaN, number: 80 }), "NOT_A_NUMBER", "percentage");
  expectError(Calc.percentOf({ percentage: "20", number: 80 }), "NOT_A_NUMBER", "percentage");
});

test("percent of rejects infinite and excessive values", function () {
  expectError(Calc.percentOf({ percentage: Infinity, number: 80 }), "NOT_FINITE", "percentage");
  expectError(Calc.percentOf({ percentage: Calc.MAX_MAGNITUDE + 1, number: 80 }), "NUMBER_TOO_LARGE", "percentage");
  expectError(Calc.percentOf({ percentage: Calc.MAX_MAGNITUDE, number: Calc.MAX_MAGNITUDE }), "RESULT_OUT_OF_RANGE");
});

test("percentage change calculates increases", function () {
  const result = Calc.percentageChange({ from: 80, to: 100 });
  assert.equal(result.ok, true);
  assert.equal(result.difference, 20);
  assert.equal(result.change, 25);
  assert.equal(result.direction, "increase");
});

test("percentage change calculates decreases and unchanged values", function () {
  const decrease = Calc.percentageChange({ from: 100, to: 80 });
  assert.equal(decrease.change, -20);
  assert.equal(decrease.direction, "decrease");

  const unchanged = Calc.percentageChange({ from: 80, to: 80 });
  assert.equal(unchanged.change, 0);
  assert.equal(unchanged.direction, "unchanged");
});

test("percentage change accepts a new value of zero", function () {
  assert.equal(Calc.percentageChange({ from: 80, to: 0 }).change, -100);
});

test("percentage change rejects a zero starting value", function () {
  expectError(Calc.percentageChange({ from: 0, to: 100 }), "DIVIDE_BY_ZERO", "from");
});

test("percentage change rejects negative, invalid, missing, and excessive inputs", function () {
  expectError(Calc.percentageChange({ from: -80, to: 100 }), "NEGATIVE_NUMBER", "from");
  expectError(Calc.percentageChange({ from: 80, to: NaN }), "NOT_A_NUMBER", "to");
  expectError(Calc.percentageChange({ from: 80 }), "MISSING_INPUT");
  expectError(Calc.percentageChange({ from: 80, to: Calc.MAX_MAGNITUDE + 1 }), "NUMBER_TOO_LARGE", "to");
});

test("percentage change rejects an out-of-range result", function () {
  expectError(Calc.percentageChange({ from: Number.MIN_VALUE, to: 1 }), "RESULT_OUT_OF_RANGE");
});

test("margin and markup calculate profit correctly", function () {
  const result = Calc.marginAndMarkup({ sellingPrice: 80, cost: 50 });
  assert.equal(result.ok, true);
  assert.equal(result.profit, 30);
  assert.equal(result.margin, 37.5);
  assert.equal(result.markup, 60);
  assert.equal(result.costShare, 62.5);
  assert.equal(result.outcome, "profit");
});

test("margin and markup calculate loss and break-even cases", function () {
  const loss = Calc.marginAndMarkup({ sellingPrice: 50, cost: 80 });
  assert.equal(loss.profit, -30);
  assert.equal(loss.margin, -60);
  assert.equal(loss.markup, -37.5);
  assert.equal(loss.outcome, "loss");

  const even = Calc.marginAndMarkup({ sellingPrice: 50, cost: 50 });
  assert.equal(even.profit, 0);
  assert.equal(even.margin, 0);
  assert.equal(even.markup, 0);
  assert.equal(even.outcome, "break-even");
});

test("margin and markup reject zero denominators", function () {
  expectError(Calc.marginAndMarkup({ sellingPrice: 0, cost: 50 }), "DIVIDE_BY_ZERO", "sellingPrice");
  expectError(Calc.marginAndMarkup({ sellingPrice: 80, cost: 0 }), "DIVIDE_BY_ZERO", "cost");
});

test("margin and markup reject negative, invalid, and missing inputs", function () {
  expectError(Calc.marginAndMarkup({ sellingPrice: -80, cost: 50 }), "NEGATIVE_NUMBER", "sellingPrice");
  expectError(Calc.marginAndMarkup({ sellingPrice: 80, cost: -50 }), "NEGATIVE_NUMBER", "cost");
  expectError(Calc.marginAndMarkup({ sellingPrice: 80, cost: Infinity }), "NOT_FINITE", "cost");
  expectError(Calc.marginAndMarkup({ sellingPrice: 80 }), "MISSING_INPUT");
});

test("margin and markup reject excessive inputs and results", function () {
  expectError(
    Calc.marginAndMarkup({ sellingPrice: Calc.MAX_MAGNITUDE + 1, cost: 50 }),
    "NUMBER_TOO_LARGE",
    "sellingPrice"
  );
  expectError(Calc.marginAndMarkup({ sellingPrice: Number.MIN_VALUE, cost: 1 }), "RESULT_OUT_OF_RANGE");
});

console.log(`\n${passed} calculation tests passed.`);
