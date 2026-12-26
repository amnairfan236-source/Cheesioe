const catalog = [
  {
    id: 1,
    name: "Cheeseio Double Melt",
    cat: "pizza",
    desc: "Sample signature pizza with extra mozzarella pull.",
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    sizes: { Small: 620, Medium: 1120, Large: 1590 }
  },
  {
    id: 2,
    name: "Smoky Tikka Crust",
    cat: "pizza",
    desc: "Spiced chicken chunks, onions, and oregano finish.",
    img: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80",
    sizes: { Small: 580, Medium: 1050, Large: 1490 }
  },
  {
    id: 3,
    name: "Crunch Zinger Burger",
    cat: "burgers",
    desc: "Crispy thigh fillet, iceberg lettuce, and house mayo.",
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    price: 450
  },
  {
    id: 4,
    name: "Smoked Beef Melt",
    cat: "burgers",
    desc: "Seared patty, cheddar slice, and caramelized glaze.",
    img: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    price: 590
  },
  {
    id: 5,
    name: "Loaded Masala Fries",
    cat: "sides",
    desc: "Golden fries tossed in chaat spice & cheese sauce.",
    img: "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80",
    price: 390
  },
  {
    id: 6,
    name: "Creamy Baked Pasta",
    cat: "sides",
    desc: "Penne in herb cheese sauce with toasted crumb top.",
    img: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80",
    price: 680
  }
];

const bag = [];
const selectedSize = {};
let activeCat = "all";
let mode = "Delivery";

catalog.forEach(item => {
  if (item.sizes) selectedSize[item.id] = Object.keys(item.sizes)[0];
});

const menuGrid = document.getElementById("menuGrid");
const menuSearch = document.getElementById("menuSearch");
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("backdrop");

function renderMenu() {
  const q = menuSearch.value.trim().toLowerCase();
  menuGrid.innerHTML = "";

  const rows = catalog.filter(item => {
    const catMatch = activeCat === "all" || item.cat === activeCat;
    const textMatch = item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  if (!rows.length) {
    menuGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:24px 0;">No matching item.</p>`;
    return;
  }

  rows.forEach(item => {
    const hasSizes = Boolean(item.sizes);
    const sz = hasSizes ? selectedSize[item.id] : null;
    const price = hasSizes ? item.sizes[sz] : item.price;

    const sizeHtml = hasSizes
      ? `<div class="sizes">${Object.keys(item.sizes).map(k =>
          `<button type="button" class="sz ${k === sz ? "active" : ""}" onclick="setSize(${item.id}, '${k}')">${k}</button>`
        ).join("")}</div>`
      : "";

    const el = document.createElement("article");
    el.className = "m-card";
    el.innerHTML = `
      <img src="${item.img}" alt="${item.name}" loading="lazy" />
      <div class="m-body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        ${sizeHtml}
        <div class="m-foot">
          <strong>Rs. ${price.toLocaleString()}</strong>
          <button type="button" class="add-btn" onclick="addCatalog(${item.id})"><i class="fa-solid fa-plus"></i> Add</button>
        </div>
      </div>
    `;
    menuGrid.appendChild(el);
  });
}

function setSize(id, sz) {
  selectedSize[id] = sz;
  renderMenu();
}

function addCatalog(id) {
  const item = catalog.find(x => x.id === id);
  if (item.sizes) {
    const sz = selectedSize[id];
    quickAdd(`${item.name} (${sz})`, item.sizes[sz]);
  } else {
    quickAdd(item.name, item.price);
  }
}

function quickAdd(title, price) {
  const existing = bag.find(x => x.title === title);
  if (existing) existing.qty += 1;
  else bag.push({ title, price, qty: 1 });
  renderBag();
  notify(`${title} added to bag`);
}

function notify(msg) {
  const el = document.getElementById("toast");
  document.getElementById("toastMsg").textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2000);
}

function renderBag() {
  const list = document.getElementById("bagList");
  list.innerHTML = "";
  let total = 0;
  let count = 0;

  if (!bag.length) {
    list.innerHTML = `<p class="empty">Your bag is empty.</p>`;
  } else {
    bag.forEach((row, idx) => {
      total += row.price * row.qty;
      count += row.qty;
      const div = document.createElement("div");
      div.className = "bag-item";
      div.innerHTML = `
        <div><strong>${row.title}</strong><br/><span>Rs. ${(row.price * row.qty).toLocaleString()}</span></div>
        <div class="qty">
          <button type="button" onclick="stepQty(${idx}, -1)">-</button>
          <span>${row.qty}</span>
          <button type="button" onclick="stepQty(${idx}, 1)">+</button>
        </div>
      `;
      list.appendChild(div);
    });
  }

  document.getElementById("bagCount").textContent = count;
  document.getElementById("bagTotal").textContent = `Rs. ${total.toLocaleString()}`;
}

function stepQty(idx, delta) {
  bag[idx].qty += delta;
  if (bag[idx].qty <= 0) bag.splice(idx, 1);
  renderBag();
}

/* Box Studio */
function setupChips(containerId, cb) {
  const wrap = document.getElementById(containerId);
  wrap.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => {
      wrap.querySelectorAll(".chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      cb();
    });
  });
}

function getStudioSelection() {
  const base = document.querySelector("#baseChips .chip.active");
  const spice = document.querySelector("#spiceChips .chip.active");
  const drink = document.querySelector("#drinkChips .chip.active");
  const total = Number(base.dataset.price) + Number(spice.dataset.price) + Number(drink.dataset.price);
  return {
    label: `Custom Box: ${base.dataset.label} + ${spice.dataset.label} + ${drink.dataset.label}`,
    total
  };
}

function updateStudioTotal() {
  document.getElementById("studioTotal").textContent = `Rs. ${getStudioSelection().total.toLocaleString()}`;
}

setupChips("baseChips", updateStudioTotal);
setupChips("spiceChips", updateStudioTotal);
setupChips("drinkChips", updateStudioTotal);
updateStudioTotal();

document.getElementById("addStudioBoxBtn").addEventListener("click", () => {
  const sel = getStudioSelection();
  quickAdd(sel.label, sel.total);
});

/* Tabs & Search */
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeCat = btn.dataset.cat;
    renderMenu();
  });
});
menuSearch.addEventListener("input", renderMenu);

/* Modes & Drawer */
document.querySelectorAll(".mode").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    mode = btn.dataset.mode;
    document.getElementById("buyerArea").style.display = mode === "Delivery" ? "block" : "none";
  });
});

function toggleDrawer(open) {
  drawer.classList.toggle("open", open);
  backdrop.classList.toggle("open", open);
}
document.getElementById("openBagBtn").addEventListener("click", () => toggleDrawer(true));
document.getElementById("closeBagBtn").addEventListener("click", () => toggleDrawer(false));
backdrop.addEventListener("click", () => toggleDrawer(false));
document.getElementById("burgerBtn").addEventListener("click", () => document.getElementById("navLinks").classList.toggle("open"));

document.getElementById("checkoutWaBtn").addEventListener("click", () => {
  if (!bag.length) return notify("Bag is empty");
  const name = document.getElementById("buyerName").value.trim() || "Guest";
  const area = document.getElementById("buyerArea").value.trim() || "Water Works Road, Jaranwala";
  let sum = 0;
  let text = `*CHEESEIO JARANWALA (DEMO ORDER)*\nName: ${name}\nMode: ${mode}\n`;
  if (mode === "Delivery") text += `Area: ${area}\n`;
  bag.forEach((r, i) => {
    const line = r.price * r.qty;
    sum += line;
    text += `${i + 1}. ${r.title} x${r.qty} = Rs. ${line}\n`;
  });
  text += `Total: Rs. ${sum.toLocaleString()}`;
  window.open(`https://wa.me/923034031111?text=${encodeURIComponent(text)}`, "_blank");
});

renderMenu();
renderBag();