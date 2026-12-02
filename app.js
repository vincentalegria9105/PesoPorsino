const STORAGE_KEY = "pesoporcino_records_v1";

const form = document.getElementById("weight-form");
const resultBox = document.getElementById("result");
const errorBox = document.getElementById("form-error");
const saveButton = document.getElementById("save-record");
const historyList = document.getElementById("history-list");
const countLabel = document.getElementById("record-count");
const clearButton = document.getElementById("clear-history");

let currentCalculation = null;

function readRecords() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function formatNumber(value, decimals = 1) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorBox.textContent = "";
  const pigId = document.getElementById("pig-id").value.trim();
  const girth = Number(document.getElementById("girth").value);
  const length = Number(document.getElementById("length").value);

  if (!pigId) {
    errorBox.textContent = "Escribe la identificación del cerdo.";
    return;
  }
  if (!Number.isFinite(girth) || !Number.isFinite(length) ||
      girth <= 0 || length <= 0 || girth > 300 || length > 400) {
    errorBox.textContent = "Revisa las medidas. Introduce valores válidos en centímetros.";
    return;
  }

  // Fórmula orientativa: (circunferencia en cm² × largo en cm) / 14450.
  const kg = (girth * girth * length) / 14450;
  const lbs = kg * 2.2046226218;

  currentCalculation = {
    pigId,
    girth,
    length,
    kg,
    lbs
  };

  document.getElementById("result-kg").textContent = formatNumber(kg);
  document.getElementById("result-lbs").textContent = `${formatNumber(lbs)} lb`;
  resultBox.hidden = false;
  saveButton.disabled = false;
  resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

saveButton.addEventListener("click", () => {
  if (!currentCalculation) return;

  const records = readRecords();
  records.unshift({
    ...currentCalculation,
    id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
    date: new Date().toISOString()
  });

  try {
    writeRecords(records);
    renderHistory();
    saveButton.textContent = "¡Guardado!";
    saveButton.disabled = true;
  } catch {
    errorBox.textContent = "No se pudo guardar. Revisa el espacio disponible en tu teléfono.";
  }
});

function renderHistory() {
  const records = readRecords();
  countLabel.textContent = records.length;
  clearButton.hidden = records.length === 0;

  if (records.length === 0) {
    historyList.innerHTML = `
      <div class="empty">
        <span>📋</span>
        <strong>Aún no hay pesajes</strong>
        <p>Cuando guardes un cálculo, aparecerá aquí.</p>
      </div>`;
    return;
  }

  historyList.innerHTML = "";
  records.forEach((record) => {
    const item = document.createElement("article");
    item.className = "record";

    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "record-name";
    name.textContent = record.pigId;

    const meta = document.createElement("div");
    meta.className = "record-meta";
    const date = new Date(record.date);
    meta.textContent = `${date.toLocaleDateString("es-ES")} · Pecho: ${formatNumber(record.girth)} cm · Largo: ${formatNumber(record.length)} cm`;

    const remove = document.createElement("button");
    remove.className = "delete-one";
    remove.type = "button";
    remove.textContent = "Eliminar";
    remove.setAttribute("aria-label", `Eliminar registro de ${record.pigId}`);
    remove.addEventListener("click", () => {
      writeRecords(readRecords().filter((entry) => entry.id !== record.id));
      renderHistory();
    });

    info.append(name, meta, remove);

    const weight = document.createElement("div");
    weight.className = "record-weight";
    weight.textContent = `${formatNumber(record.kg)} kg`;
    const pounds = document.createElement("small");
    pounds.textContent = `${formatNumber(record.lbs)} lb`;
    weight.appendChild(pounds);

    item.append(info, weight);
    historyList.appendChild(item);
  });
}

clearButton.addEventListener("click", () => {
  if (!confirm("¿Seguro que quieres eliminar todo el historial? Esta acción no se puede deshacer.")) return;
  writeRecords([]);
  renderHistory();
});

document.getElementById("year").textContent = new Date().getFullYear();
renderHistory();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("No se pudo registrar el modo sin conexión:", error);
    });
  });
}
