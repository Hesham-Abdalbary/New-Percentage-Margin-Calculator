(function (root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.CalculatorCalc = api;
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_MAGNITUDE = 1e15;

  function failure(code, message, field) {
    const error = { code, message };

    if (field) {
      error.field = field;
    }

    return { ok: false, error };
  }

  function validateInputs(values) {
    for (const [field, value] of Object.entries(values)) {
      if (typeof value !== "number" || Number.isNaN(value)) {
        return failure("NOT_A_NUMBER", "Enter a valid number.", field);
      }

      if (!Number.isFinite(value)) {
        return failure("NOT_FINITE", "Numbers must be finite.", field);
      }

      if (value < 0) {
        return failure("NEGATIVE_NUMBER", "Negative input values are not supported.", field);
      }

      if (Math.abs(value) > MAX_MAGNITUDE) {
        return failure(
          "NUMBER_TOO_LARGE",
          "That number is too large. Use a value up to 1,000,000,000,000,000.",
          field
        );
      }
    }

    return { ok: true };
  }

  function validateResults(values) {
    for (const value of values) {
      if (!Number.isFinite(value) || Math.abs(value) > MAX_MAGNITUDE) {
        return failure(
          "RESULT_OUT_OF_RANGE",
          "These numbers produce a result that is too large to calculate safely."
        );
      }
    }

    return { ok: true };
  }

  function percentOf(values) {
    const inputCheck = validateInputs(values || {});

    if (!inputCheck.ok) {
      return inputCheck;
    }

    const { percentage, number } = values;

    if (percentage === undefined || number === undefined) {
      return failure("MISSING_INPUT", "Enter both a percentage and a number.");
    }

    const result = (percentage / 100) * number;
    const resultCheck = validateResults([result]);

    if (!resultCheck.ok) {
      return resultCheck;
    }

    return {
      ok: true,
      percentage,
      number,
      decimal: percentage / 100,
      result
    };
  }

  function percentageChange(values) {
    const inputCheck = validateInputs(values || {});

    if (!inputCheck.ok) {
      return inputCheck;
    }

    const { from, to } = values;

    if (from === undefined || to === undefined) {
      return failure("MISSING_INPUT", "Enter both the original and new numbers.");
    }

    if (from === 0) {
      return failure(
        "DIVIDE_BY_ZERO",
        "Percentage change cannot start from zero because the formula divides by the original number.",
        "from"
      );
    }

    const difference = to - from;
    const change = (difference / from) * 100;
    const resultCheck = validateResults([difference, change]);

    if (!resultCheck.ok) {
      return resultCheck;
    }

    return {
      ok: true,
      from,
      to,
      difference,
      ratio: difference / from,
      change,
      direction: change > 0 ? "increase" : change < 0 ? "decrease" : "unchanged"
    };
  }

  function marginAndMarkup(values) {
    const inputCheck = validateInputs(values || {});

    if (!inputCheck.ok) {
      return inputCheck;
    }

    const { sellingPrice, cost } = values;

    if (sellingPrice === undefined || cost === undefined) {
      return failure("MISSING_INPUT", "Enter both the selling price and cost.");
    }

    if (sellingPrice === 0) {
      return failure(
        "DIVIDE_BY_ZERO",
        "Selling price must be greater than zero to calculate margin.",
        "sellingPrice"
      );
    }

    if (cost === 0) {
      return failure(
        "DIVIDE_BY_ZERO",
        "Cost must be greater than zero to calculate markup.",
        "cost"
      );
    }

    const profit = sellingPrice - cost;
    const margin = (profit / sellingPrice) * 100;
    const markup = (profit / cost) * 100;
    const costShare = (cost / sellingPrice) * 100;
    const resultCheck = validateResults([profit, margin, markup, costShare]);

    if (!resultCheck.ok) {
      return resultCheck;
    }

    return {
      ok: true,
      sellingPrice,
      cost,
      profit,
      margin,
      markup,
      costShare,
      outcome: profit > 0 ? "profit" : profit < 0 ? "loss" : "break-even"
    };
  }

  return {
    MAX_MAGNITUDE,
    percentOf,
    percentageChange,
    marginAndMarkup
  };
}));
