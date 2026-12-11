(function (root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.CalculatorFormat = api;
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const numberFormatter = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
    useGrouping: true
  });

  function parseFailure(code, message, field) {
    return { ok: false, error: { code, message, field } };
  }

  function parseNumber(value, field, label) {
    if (typeof value === "number") {
      return { ok: true, value };
    }

    if (typeof value !== "string" || value.trim() === "") {
      return parseFailure("EMPTY", `Enter ${label}.`, field);
    }

    const normalized = value.trim();
    const numberPattern = /^[+-]?(?:(?:\d{1,3}(?:,\d{3})+)|\d+|\d*\.\d+)(?:\.\d+)?$/;

    if (!numberPattern.test(normalized)) {
      return parseFailure("INVALID_FORMAT", `Enter ${label} as a valid number.`, field);
    }

    const parsed = Number(normalized.replace(/,/g, ""));

    if (Number.isNaN(parsed)) {
      return parseFailure("INVALID_FORMAT", `Enter ${label} as a valid number.`, field);
    }

    return { ok: true, value: parsed };
  }

  function parseInputs(rawValues, fields) {
    const values = {};

    for (const field of fields) {
      const parsed = parseNumber(rawValues[field.key], field.key, field.label);

      if (!parsed.ok) {
        return parsed;
      }

      values[field.key] = parsed.value;
    }

    return { ok: true, values };
  }

  function normalizeZero(value) {
    return Object.is(value, -0) || Math.abs(value) < 1e-12 ? 0 : value;
  }

  function formatNumber(value) {
    return numberFormatter.format(normalizeZero(value));
  }

  function formatPercent(value) {
    return `${formatNumber(value)}%`;
  }

  function formatMoney(value) {
    const normalized = normalizeZero(value);
    const sign = normalized < 0 ? "−" : "";
    return `${sign}$${formatNumber(Math.abs(normalized))}`;
  }

  function clampPercentage(value) {
    return Math.min(100, Math.max(0, value));
  }

  function percentOfView(result) {
    const percentage = formatNumber(result.percentage);
    const number = formatNumber(result.number);
    const answer = formatNumber(result.result);
    const decimal = formatNumber(result.decimal);
    const sentence = `${percentage}% of ${number} is ${answer}.`;

    return {
      sentence,
      copyText: sentence,
      proportion: clampPercentage(result.percentage),
      steps: [
        `Convert the percentage to a decimal: ${percentage} ÷ 100 = ${decimal}.`,
        `Multiply the decimal by the number: ${decimal} × ${number} = ${answer}.`
      ]
    };
  }

  function percentageChangeView(result) {
    const from = formatNumber(result.from);
    const to = formatNumber(result.to);
    const difference = formatNumber(result.difference);
    const ratio = formatNumber(result.ratio);
    const absoluteChange = formatPercent(Math.abs(result.change));
    let sentence;

    if (result.direction === "unchanged") {
      sentence = `There is no percentage change from ${from} to ${to}.`;
    } else {
      const article = result.direction === "increase" ? "an" : "a";
      sentence = `Going from ${from} to ${to} is ${article} ${result.direction} of ${absoluteChange}.`;
    }

    return {
      sentence,
      copyText: sentence,
      steps: [
        `Find the difference: ${to} − ${from} = ${difference}.`,
        `Divide by the original number: ${difference} ÷ ${from} = ${ratio}.`,
        `Convert to a percentage: ${ratio} × 100 = ${formatPercent(result.change)}.`
      ]
    };
  }

  function marginAndMarkupView(result) {
    const sellingPrice = formatMoney(result.sellingPrice);
    const cost = formatMoney(result.cost);
    const profit = formatMoney(result.profit);
    const absoluteProfit = formatMoney(Math.abs(result.profit));
    const margin = formatPercent(result.margin);
    const markup = formatPercent(result.markup);
    let sentence;

    if (result.outcome === "profit") {
      sentence = `Your profit is ${profit}. That is a ${margin} margin and a ${markup} markup.`;
    } else if (result.outcome === "loss") {
      sentence = `Your loss is ${absoluteProfit}. That is a ${margin} margin and a ${markup} markup.`;
    } else {
      sentence = `You break even. Both margin and markup are 0%.`;
    }

    return {
      sentence,
      copyText: sentence,
      proportion: clampPercentage(result.costShare),
      comparison: { margin, markup },
      steps: [
        `Find profit: ${sellingPrice} − ${cost} = ${profit}.`,
        `Margin uses the selling price: ${profit} ÷ ${sellingPrice} × 100 = ${margin}.`,
        `Markup uses the cost: ${profit} ÷ ${cost} × 100 = ${markup}.`
      ]
    };
  }

  function errorMessage(error) {
    return error && error.message ? error.message : "The result could not be calculated.";
  }

  return {
    parseNumber,
    parseInputs,
    formatNumber,
    formatPercent,
    formatMoney,
    percentOfView,
    percentageChangeView,
    marginAndMarkupView,
    errorMessage
  };
}));
