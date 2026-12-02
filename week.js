// ==========================================================
// Week Page Logic (week.html)
// This file is independent from script.js — it has its own data and logic.
// ==========================================================

// Master Data for the Week page
const bool = {
  monTue: {
    firstMT: {
      monday: [7, 54],
      tuesday: [55, 10, 70],
    },
    secondMT: {
      monday: [89, 57, 61],
      tuesday: [16, 75, 96],
    },
    thirdMT: {
      monday: [43, 39, 72],
      tuesday: [34, 93, 27],
    },
  },
  tueWed: {
    firstTW: {
      tuesday: [88, 8, 46],
      wednesday: [44, 92],
    },
    secondTW: {
      tuesday: [42, 38, 68],
      wednesday: [24, 83, 86],
    },
    thirdTW: {
      tuesday: [53, 94],
      wednesday: [49, 35],
    },
  },
  wedThu: {
    firstWT: {
      wednesday: [30, 9, 64],
      thursday: [33, 3, 98],
    },
    secondWT: {
      wednesday: [62, 58, 91],
      thursday: [26, 1, 85],
    },
  },
  thuFri: {
    firstTF: {
      thursday: [31, 28],
      friday: [13, 80],
    },
    secondTF: {
      thursday: [56, 78],
      friday: [22, 0, 87],
    },
    thirdTF: {
      thursday: [63, 2, 95],
      friday: [59, 20, 36],
    },
  },
  friSat: {
    firstFS: {
      friday: [79, 47, 51],
      saturday: [15, 74, 97],
    },
    secondFS: {
      friday: [65, 67, 77],
      saturday: [76, 19, 11],
    },
  },
  satSun: {
    firstSS: {
      saturday: [50, 29, 21],
      sunday: [12, 5, 82],
    },
    secondSS: {
      saturday: [71, 69, 32],
      sunday: [23, 17, 90],
    },
    thirdSS: {
      saturday: [66, 60, 99],
      sunday: [4, 45],
    },
  },
  sunMon: {
    firstSM: {
      sunday: [40, 37, 41],
      monday: [14, 4, 73],
    },
    secondSM: {
      sunday: [52, 48, 81],
      monday: [25, 18, 84],
    },
  },
};

// Expose globally for browser debugging
window.bool = bool;

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

/**
 * Formats a number to 2 digits (e.g., 8 -> "08")
 */
function formatTwoDigits(n) {
  return String(n).padStart(2, "0");
}

/**
 * Reverse of a two-digit number: 04 -> 40, 35 -> 53, 10 -> 01
 */
function getReverseNumber(num) {
  const revStr = formatTwoDigits(num).split("").reverse().join("");
  return parseInt(revStr, 10);
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Finds every array for `day` that contains `num` (direct) or its reverse.
 * Returns [{ group, set, array, direct: bool, reverse: bool }, ...]
 */
function findDayMatches(day, num) {
  const rev = getReverseNumber(num);
  const matches = [];

  Object.entries(bool).forEach(([group, sets]) => {
    Object.entries(sets).forEach(([setName, days]) => {
      const array = days[day];
      if (!array) return;
      const direct = array.includes(num);
      const reverse = rev !== num && array.includes(rev);
      if (direct || reverse) {
        matches.push({ group, set: setName, array, direct, reverse });
      }
    });
  });

  return matches;
}

/**
 * Finds every array on a day OTHER than `day` that contains `target`.
 * Returns [{ group, set, day, array }, ...]
 */
function findOnOtherDays(day, target) {
  const matches = [];

  Object.entries(bool).forEach(([group, sets]) => {
    Object.entries(sets).forEach(([setName, days]) => {
      Object.entries(days).forEach(([otherDay, array]) => {
        if (otherDay !== day && array.includes(target)) {
          matches.push({ group, set: setName, day: otherDay, array });
        }
      });
    });
  });

  return matches;
}

/**
 * Renders one array found on another day.
 * kind: "number" (the input number itself) or "reverse"
 */
function renderOtherDayGroup(m, day, num, rev, kind) {
  const target = kind === "number" ? num : rev;
  const ballCls = kind === "number" ? "ball highlight" : "ball highlight-rev";
  const balls = m.array
    .map((n) => `<div class="${n === target ? ballCls : "ball"}">${formatTwoDigits(n)}</div>`)
    .join("");

  const note =
    kind === "number"
      ? `${formatTwoDigits(num)} is not on ${capitalize(day)} — found on <strong>${capitalize(m.day)}</strong>`
      : `Reverse of ${formatTwoDigits(num)} is ${formatTwoDigits(rev)} — found on <strong>${capitalize(m.day)}</strong>, not on ${capitalize(day)}`;

  const tag =
    kind === "number"
      ? `<span class="match-tag tag-other-number">Number · Other day</span>`
      : `<span class="match-tag tag-other">Reverse · Other day</span>`;

  return `
    <div class="array-group other-day${kind === "number" ? " other-day-number" : ""}">
      <div class="other-day-note">${note}</div>
      <div class="match-meta">
        <span class="match-source">${m.group} › ${m.set} › ${capitalize(m.day)}</span>
        ${tag}
      </div>
      <div class="sub-array-row">${balls}</div>
      <div class="array-text">[${m.array.map(formatTwoDigits).join(", ")}]</div>
    </div>`;
}

/**
 * Renders the result box for one input on the selected day.
 */
function renderInputResult(day, label, num) {
  const rev = getReverseNumber(num);
  const matches = findDayMatches(day, num);

  let body;
  if (matches.length === 0) {
    body = `<div class="week-empty">${formatTwoDigits(num)} and its reverse are not on ${capitalize(day)}</div>`;
  } else {
    body = matches
      .map((m) => {
        const balls = m.array
          .map((n) => {
            let cls = "ball";
            if (n === num) cls += " highlight";
            else if (n === rev && rev !== num) cls += " highlight-rev";
            return `<div class="${cls}">${formatTwoDigits(n)}</div>`;
          })
          .join("");

        const tags = [];
        if (m.direct) tags.push(`<span class="match-tag tag-direct">Direct ${formatTwoDigits(num)}</span>`);
        if (m.reverse) tags.push(`<span class="match-tag tag-reverse">Reverse ${formatTwoDigits(rev)}</span>`);

        return `
          <div class="array-group">
            <div class="match-meta">
              <span class="match-source">${m.group} › ${m.set} › ${capitalize(day)}</span>
              ${tags.join("")}
            </div>
            <div class="sub-array-row">${balls}</div>
            <div class="array-text">[${m.array.map(formatTwoDigits).join(", ")}]</div>
          </div>`;
      })
      .join("");
  }

  // Number itself on other days — only when it is not on the selected day
  const foundDirectOnDay = matches.some((m) => m.direct);
  if (!foundDirectOnDay) {
    body += findOnOtherDays(day, num)
      .map((m) => renderOtherDayGroup(m, day, num, rev, "number"))
      .join("");
  }

  // Reverse found on other days (not the selected day)
  if (rev !== num) {
    body += findOnOtherDays(day, rev)
      .map((m) => renderOtherDayGroup(m, day, num, rev, "reverse"))
      .join("");
  }

  return `
    <div class="result-box">
      <div class="box-header">
        <span class="box-input-tag">
          <span class="box-badge">${label}</span>
          <span class="box-number">${formatTwoDigits(num)}</span>
        </span>
        <span class="box-rev">Reverse: ${formatTwoDigits(rev)}</span>
      </div>
      <div class="box-content">${body}</div>
    </div>`;
}

/**
 * Main logic for a selected day.
 *
 * @param {string} day     - one of DAYS (e.g. "monday")
 * @param {Array}  values  - [{ label: "M1", num: 12 }, ...] for every filled input
 * @returns {string} HTML to render in the results section
 */
function runDayLogic(day, values) {
  if (values.length === 0) {
    return `<div class="notice-box">Enter at least one 2-digit number, then pick a day.</div>`;
  }

  const boxes = values.map((v) => renderInputResult(day, v.label, v.num)).join("");
  return `
    <h2 class="week-day-title">${capitalize(day)}</h2>
    <div class="results-grid">${boxes}</div>`;
}

/**
 * Selected Results: every number from the arrays found on the selected day
 * (other-day arrays are excluded), de-duplicated, in order of appearance.
 *
 * @returns {string} HTML for the Selected Results card
 */
function runSelectedResults(day, values) {
  const inputNums = new Set(values.map((v) => v.num));
  const inputRevs = new Set(values.map((v) => getReverseNumber(v.num)));
  const seen = new Set();
  const numbers = [];

  values.forEach((v) => {
    findDayMatches(day, v.num).forEach((m) => {
      m.array.forEach((n) => {
        if (!seen.has(n)) {
          seen.add(n);
          numbers.push(n);
        }
      });
    });
  });

  const header = `
    <div class="sr-header">
      <h3 class="sr-title">Selected Results</h3>
      <p class="sr-subtitle">All numbers from the ${capitalize(day)} results (${numbers.length})</p>
    </div>`;

  if (numbers.length === 0) {
    return `<div class="sr-card">${header}
      <div class="week-empty">No results on ${capitalize(day)} for these numbers.</div></div>`;
  }

  const balls = numbers
    .map((n) => {
      let cls = "ball";
      if (inputNums.has(n)) cls += " highlight";
      else if (inputRevs.has(n)) cls += " highlight-rev";
      return `<div class="${cls}">${formatTwoDigits(n)}</div>`;
    })
    .join("");

  return `
    <div class="sr-card">
      ${header}
      <div class="sub-array-row selected-results-row">${balls}</div>
      <div class="array-text">${numbers.map(formatTwoDigits).join(", ")}</div>
    </div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const inputConfigs = [
    { id: "m1", label: "M1" },
    { id: "m2", label: "M2" },
    { id: "m3", label: "M3" },
    { id: "s1", label: "S1" },
    { id: "s2", label: "S2" },
    { id: "s3", label: "S3" },
    { id: "j1", label: "J1" },
    { id: "j2", label: "J2" },
    { id: "j3", label: "J3" },
  ];

  const inputs = inputConfigs
    .map((cfg) => ({ ...cfg, el: document.getElementById(cfg.id) }))
    .filter((item) => item.el !== null);

  const dayButtons = Array.from(document.querySelectorAll(".day-btn"));
  const clearBtn = document.getElementById("clearBtn");
  const resultsContainer = document.getElementById("weekResults");
  const selectedResultsWrapper = document.getElementById("selectedResultsWrapper");
  const selectedResultsBtn = document.getElementById("selectedResultsBtn");
  const selectedResults = document.getElementById("selectedResults");

  let selectedDay = null;

  function hideSelectedResults() {
    if (selectedResults) {
      selectedResults.innerHTML = "";
      selectedResults.style.display = "none";
    }
  }

  if (selectedResultsBtn) {
    selectedResultsBtn.addEventListener("click", () => {
      blurActive();
      const values = getValues();
      if (!selectedDay || values.length === 0) return;
      selectedResults.innerHTML = runSelectedResults(selectedDay, values);
      selectedResults.style.display = "flex";
      selectedResults.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function blurActive() {
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
  }

  function getValues() {
    return inputs
      .filter((item) => item.el.value.trim() !== "")
      .map((item) => ({ label: item.label, num: parseInt(item.el.value, 10) }));
  }

  function selectDay(day) {
    if (!DAYS.includes(day)) return;
    selectedDay = day;
    dayButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.day === day));
    const values = getValues();
    resultsContainer.innerHTML = runDayLogic(day, values);
    hideSelectedResults();
    if (selectedResultsWrapper) {
      selectedResultsWrapper.style.display = values.length > 0 ? "flex" : "none";
    }
  }

  // Input behavior: digits only, auto-advance, backspace navigation
  inputs.forEach((item, index) => {
    const input = item.el;

    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "");
      if (input.value.length >= 2 && index < inputs.length - 1) {
        inputs[index + 1].el.focus();
        inputs[index + 1].el.select();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && input.value.length === 0 && index > 0) {
        inputs[index - 1].el.focus();
      } else if (e.key === "Enter" && selectedDay) {
        blurActive();
        selectDay(selectedDay);
      }
    });

    input.addEventListener("focus", () => input.select());
  });

  // 7 day buttons
  dayButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      blurActive();
      selectDay(btn.dataset.day);
    });
  });

  // Clear button
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      blurActive();
      inputs.forEach((item) => (item.el.value = ""));
      resultsContainer.innerHTML = "";
      hideSelectedResults();
      if (selectedResultsWrapper) selectedResultsWrapper.style.display = "none";
      selectedDay = null;
      dayButtons.forEach((btn) => btn.classList.remove("active"));
      if (inputs[0]) inputs[0].el.focus();
    });
  }
});
