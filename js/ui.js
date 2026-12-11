(function (root, factory) {
  root.CalculatorUI = factory();
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.select();

    try {
      const copied = document.execCommand("copy");
      return copied ? Promise.resolve() : Promise.reject(new Error("Copy failed"));
    } finally {
      textArea.remove();
    }
  }

  function createController(mode, Format) {
    const panel = document.querySelector(mode.panelSelector);

    if (!panel) {
      throw new Error(`Panel not found for mode: ${mode.id}`);
    }

    const inputs = Object.fromEntries(mode.fields.map((field) => [
      field.key,
      panel.querySelector(`[data-field="${field.key}"]`)
    ]));
    const resultCard = panel.querySelector(".result-card");
    const sentence = panel.querySelector("[data-result-sentence]");
    const proportionFill = panel.querySelector("[data-proportion-fill]");
    const marginValue = panel.querySelector("[data-result-margin]");
    const markupValue = panel.querySelector("[data-result-markup]");
    const steps = panel.querySelector("[data-steps]");
    const stepsList = panel.querySelector("[data-steps-list]");
    const resetButton = panel.querySelector('[data-action="reset"]');
    const copyButton = panel.querySelector('[data-action="copy"]');
    const stepsButton = panel.querySelector('[data-action="steps"]');
    let currentView = null;
    let copyFeedbackTimer = null;

    function setActionLabel(button, label) {
      const labelElement = button.querySelector("[data-button-label]");
      labelElement.textContent = label;
    }

    function clearFieldErrors() {
      Object.values(inputs).forEach((input) => input.removeAttribute("aria-invalid"));
    }

    function closeSteps() {
      steps.hidden = true;
      stepsButton.setAttribute("aria-expanded", "false");
      setActionLabel(stepsButton, "Show steps");
    }

    function clearResultDetails() {
      if (proportionFill) {
        proportionFill.style.width = "0%";
      }

      if (marginValue) {
        marginValue.textContent = "—";
      }

      if (markupValue) {
        markupValue.textContent = "—";
      }

      stepsList.replaceChildren();
      closeSteps();
      copyButton.disabled = true;
      stepsButton.disabled = true;
      currentView = null;
    }

    function renderEmpty() {
      clearFieldErrors();
      resultCard.classList.remove("result-card--error");
      sentence.textContent = mode.emptyMessage;
      clearResultDetails();
    }

    function renderError(error) {
      clearFieldErrors();
      resultCard.classList.add("result-card--error");
      sentence.textContent = Format.errorMessage(error);

      if (error && error.field && inputs[error.field]) {
        inputs[error.field].setAttribute("aria-invalid", "true");
      }

      clearResultDetails();
    }

    function renderSuccess(view) {
      clearFieldErrors();
      resultCard.classList.remove("result-card--error");
      sentence.textContent = view.sentence;

      if (proportionFill) {
        proportionFill.style.width = `${view.proportion || 0}%`;
      }

      if (marginValue && view.comparison) {
        marginValue.textContent = view.comparison.margin;
      }

      if (markupValue && view.comparison) {
        markupValue.textContent = view.comparison.markup;
      }

      stepsList.replaceChildren(...view.steps.map((step) => {
        const item = document.createElement("li");
        item.textContent = step;
        return item;
      }));
      copyButton.disabled = false;
      stepsButton.disabled = false;
      currentView = view;
    }

    function update() {
      const rawValues = Object.fromEntries(mode.fields.map((field) => [
        field.key,
        inputs[field.key].value
      ]));
      const hasEmptyField = Object.values(rawValues).some((value) => value.trim() === "");

      if (hasEmptyField) {
        renderEmpty();
        return;
      }

      const parsed = Format.parseInputs(rawValues, mode.fields);

      if (!parsed.ok) {
        renderError(parsed.error);
        return;
      }

      const calculated = mode.calculate(parsed.values);

      if (!calculated.ok) {
        renderError(calculated.error);
        return;
      }

      renderSuccess(mode.toView(calculated));
    }

    Object.values(inputs).forEach((input) => input.addEventListener("input", update));

    resetButton.addEventListener("click", function () {
      Object.values(inputs).forEach((input) => {
        input.value = "";
      });
      renderEmpty();
      Object.values(inputs)[0].focus();
    });

    copyButton.addEventListener("click", function () {
      if (!currentView) {
        return;
      }

      window.clearTimeout(copyFeedbackTimer);
      copyText(currentView.copyText).then(function () {
        setActionLabel(copyButton, "Copied");
      }).catch(function () {
        setActionLabel(copyButton, "Copy failed");
      }).finally(function () {
        copyFeedbackTimer = window.setTimeout(function () {
          setActionLabel(copyButton, "Copy result");
        }, 1600);
      });
    });

    stepsButton.addEventListener("click", function () {
      if (!currentView) {
        return;
      }

      const willOpen = steps.hidden;
      steps.hidden = !willOpen;
      stepsButton.setAttribute("aria-expanded", String(willOpen));
      setActionLabel(stepsButton, willOpen ? "Hide steps" : "Show steps");
    });

    renderEmpty();
  }

  function start(modes, Format) {
    modes.forEach((mode) => createController(mode, Format));
  }

  return { start };
}));
