const MAX_BOX_SIZE = 5;
const TAX_RATE = 0.087;

const CRYSTALS = [
  { id: "celestite", name: "Celestite Cluster", price: 45 },
  { id: "rose-quartz", name: "Madagascar Rose Quartz", price: 20 },
  { id: "ocean-jasper", name: "Ocean Jasper Palm Stone", price: 35 },
  { id: "labradorite", name: "Labradorite Freeform", price: 40 },
  { id: "polychrome-jasper", name: "Polychrome Jasper Tower", price: 50 },
  { id: "smoky-quartz", name: "Smoky Quartz Point", price: 30 },
  { id: "citrine", name: "Citrine Cluster", price: 55 },
  { id: "amethyst", name: "Amethyst Cathedral Piece", price: 65 },
  { id: "black-tourmaline", name: "Raw Black Tourmaline", price: 25 },
  { id: "selenite", name: "Selenite Charging Plate", price: 38 },
];

let selectedBox = []; // Array of crystal objects, max length 5

const boxCounter = document.getElementById("boxCounter");
const boxSlots = document.getElementById("boxSlots");
const crystalGrid = document.getElementById("crystalGrid");
const invoiceStatus = document.getElementById("invoiceStatus");
const invoiceItems = document.getElementById("invoiceItems");
const subtotalVal = document.getElementById("subtotalVal");
const taxVal = document.getElementById("taxVal");
const totalVal = document.getElementById("totalVal");
const buyBtn = document.getElementById("buyBtn");
const clearBtn = document.getElementById("clearBtn");
const orderConfirmation = document.getElementById("orderConfirmation");

const formatUSD = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

function toggleCrystal(crystalId) {
  orderConfirmation.textContent = "";
  const existingIndex = selectedBox.findIndex((c) => c.id === crystalId);

  if (existingIndex !== -1) {
    selectedBox.splice(existingIndex, 1);
  } else if (selectedBox.length < MAX_BOX_SIZE) {
    const crystal = CRYSTALS.find((c) => c.id === crystalId);
    if (crystal) selectedBox.push(crystal);
  }
  renderAll();
}

function removeAtSlot(index) {
  orderConfirmation.textContent = "";
  selectedBox.splice(index, 1);
  renderAll();
}

function renderSlots() {
  boxCounter.textContent = `${selectedBox.length} / ${MAX_BOX_SIZE} selected`;
  boxSlots.innerHTML = "";

  for (let i = 0; i < MAX_BOX_SIZE; i++) {
    const li = document.createElement("li");
    const crystal = selectedBox[i];

    if (crystal) {
      li.className = "box-slot filled";
      li.innerHTML = `
        <div>
          <div class="slot-label">Slot ${i + 1}</div>
          <div>${crystal.name}</div>
        </div>
        <button type="button" class="slot-remove" data-slot="${i}">Remove</button>
      `;
    } else {
      li.className = "box-slot";
      li.innerHTML = `
        <div class="slot-label">Slot ${i + 1}</div>
        <div style="color: var(--text-muted);">Empty</div>
      `;
    }
    boxSlots.appendChild(li);
  }
}

function renderCatalog() {
  const isFull = selectedBox.length >= MAX_BOX_SIZE;
  crystalGrid.innerHTML = "";

  CRYSTALS.forEach((crystal) => {
    const isSelected = selectedBox.some((c) => c.id === crystal.id);
    const card = document.createElement("div");
    card.className = `crystal-card${isSelected ? " selected" : ""}`;
    card.innerHTML = `
      <div class="crystal-meta">
        <span class="crystal-name">${crystal.name}</span>
        <span class="crystal-price">${formatUSD(crystal.price)}</span>
      </div>
      <button
        type="button"
        class="btn-select"
        data-id="${crystal.id}"
        ${!isSelected && isFull ? "disabled" : ""}
      >
        ${isSelected ? "In Box" : "Add"}
      </button>
    `;
    crystalGrid.appendChild(card);
  });
}

function renderInvoice() {
  invoiceItems.innerHTML = "";

  if (selectedBox.length === 0) {
    invoiceItems.innerHTML = `<li class="invoice-empty">No crystals added yet.</li>`;
  } else {
    selectedBox.forEach((crystal, idx) => {
      const li = document.createElement("li");
      li.className = "invoice-item";
      li.innerHTML = `
        <span>${idx + 1}. ${crystal.name}</span>
        <span>${formatUSD(crystal.price)}</span>
      `;
      invoiceItems.appendChild(li);
    });
  }

  const subtotal = selectedBox.reduce((sum, c) => sum + c.price, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  subtotalVal.textContent = formatUSD(subtotal);
  taxVal.textContent = formatUSD(tax);
  totalVal.textContent = formatUSD(total);

  const readyToBuy = selectedBox.length === MAX_BOX_SIZE;
  buyBtn.disabled = !readyToBuy;
  invoiceStatus.textContent = readyToBuy
    ? "Box complete — ready to checkout"
    : `Select ${MAX_BOX_SIZE - selectedBox.length} more to unlock Buy`;
}

function renderAll() {
  renderSlots();
  renderCatalog();
  renderInvoice();
}

boxSlots.addEventListener("click", (e) => {
  const btn = e.target.closest(".slot-remove");
  if (btn) removeAtSlot(Number(btn.dataset.slot));
});

crystalGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-select");
  if (btn && !btn.disabled) toggleCrystal(btn.dataset.id);
});

clearBtn.addEventListener("click", () => {
  selectedBox = [];
  orderConfirmation.textContent = "";
  renderAll();
});

buyBtn.addEventListener("click", () => {
  if (selectedBox.length !== MAX_BOX_SIZE) return;
  const total = totalVal.textContent;
  const names = selectedBox.map((c) => c.name).join(", ");
  orderConfirmation.textContent = `Invoice ready for ${total}: ${names}. Connect Square Checkout or SMS/email dispatch next to collect payment.`;
});

renderAll();