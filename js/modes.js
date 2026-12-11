(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./calc.js"), require("./format.js"));
  } else {
    root.CalculatorModes = factory(root.CalculatorCalc, root.CalculatorFormat);
  }
}(typeof globalThis !== "undefined" ? globalThis : this, function (Calc, Format) {
  "use strict";

  const modes = [
    {
      id: "percent-of",
      panelSelector: ".panel--of-number",
      fields: [
        { key: "percentage", label: "a percentage" },
        { key: "number", label: "a number" }
      ],
      emptyMessage: "Enter both numbers above to see the answer here.",
      calculate: Calc.percentOf,
      toView: Format.percentOfView
    },
    {
      id: "percentage-change",
      panelSelector: ".panel--change",
      fields: [
        { key: "from", label: "the starting number" },
        { key: "to", label: "the new number" }
      ],
      emptyMessage: "Enter a starting and new number to see the change here.",
      calculate: Calc.percentageChange,
      toView: Format.percentageChangeView
    },
    {
      id: "margin-markup",
      panelSelector: ".panel--margin",
      fields: [
        { key: "sellingPrice", label: "the selling price" },
        { key: "cost", label: "the cost" }
      ],
      emptyMessage: "Enter your selling price and cost to compare margin and markup.",
      calculate: Calc.marginAndMarkup,
      toView: Format.marginAndMarkupView
    }
  ];

  return { modes };
}));
