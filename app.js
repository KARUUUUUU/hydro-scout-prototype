/* Hydro-Scout prototype — interactions
   A static, front-end-only prototype: real Mapbox/Firestore are replaced
   with Leaflet + OpenStreetMap and the local sample data in data.js. */

"use strict";

/* ---------------------------------------------------------------- */
/* State                                                            */
/* ---------------------------------------------------------------- */

const state = {
  activeStatus: null,
  selectedId: null,
  markers: new Map(),
  addMode: false,
  baseDark: false,
};

let map;
let baseLayer;

/* ---------------------------------------------------------------- */
/* Map setup                                                        */
/* ---------------------------------------------------------------- */

function initMap() {
  map = L.map("map", { zoomControl: false, attributionControl: true }).setView(
    [DILIMAN_CENTER.lat, DILIMAN_CENTER.lng],
    DEFAULT_ZOOM
  );

  baseLayer = L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    {
      maxZoom: 20,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }
  ).addTo(map);

  // AOR boundary marker — a soft circle around the area of responsibility.
  L.circle([DILIMAN_CENTER.lat, DILIMAN_CENTER.lng], {
    radius: 3200,
    color: "#e0353b",
    weight: 2,
    dashArray: "6 8",
    fill: false,
    opacity: 0.5,
  }).addTo(map);

  renderMarkers();

  // Map click → add-hydrant mode
  map.on("click", (e) => {
    if (state.addMode) dropPin(e.latlng);
  });

  map.whenReady(() => setTimeout(hideSplash, 700));
}

function makePinIcon(status, selected) {
  const color = STATUS_META[status].color;
  return L.divIcon({
    className: "",
    html: `<div class="hydrant-pin ${selected ? "is-selected" : ""}" style="background:${color}"><span>🧯</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26],
  });
}

function renderMarkers() {
  state.markers.forEach((m) => map.removeLayer(m));
  state.markers.clear();

  const list = state.activeStatus
    ? HYDRANTS.filter((h) => h.status === state.activeStatus)
    : HYDRANTS;

  list.forEach((h) => {
    const marker = L.marker([h.lat, h.lng], {
      icon: makePinIcon(h.status, h.id === state.selectedId),
    }).addTo(map);
    marker.on("click", () => selectHydrant(h.id));
    state.markers.set(h.id, marker);
  });
}

/* ---------------------------------------------------------------- */
/* Status counts                                                    */
/* ---------------------------------------------------------------- */

function renderCounts() {
  const counts = { operational: 0, reduced: 0, out: 0 };
  HYDRANTS.forEach((h) => (counts[h.status] += 1));

  const list = document.getElementById("countList");
  list.innerHTML = "";
  ["operational", "reduced", "out"].forEach((status) => {
    const meta = STATUS_META[status];
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="legend">
        <span class="swatch" style="background:${meta.color}"></span>
        <span style="color:${meta.color}">${meta.legend}</span>
      </span>
      <span class="num">${counts[status]}</span>`;
    list.appendChild(li);
  });
}

/* ---------------------------------------------------------------- */
/* Filters                                                          */
/* ---------------------------------------------------------------- */

function initFilters() {
  document.querySelectorAll(".filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      const status = btn.dataset.status;
      state.activeStatus = state.activeStatus === status ? null : status;

      document.querySelectorAll(".filter").forEach((b) => {
        b.classList.toggle(
          "is-active",
          b.dataset.status === state.activeStatus
        );
      });
      renderMarkers();
    });
  });
}

/* ---------------------------------------------------------------- */
/* Hydrant info panel                                               */
/* ---------------------------------------------------------------- */

function selectHydrant(id) {
  const h = HYDRANTS.find((x) => x.id === id);
  if (!h) return;
  state.selectedId = id;
  renderMarkers();
  map.flyTo([h.lat, h.lng], 16, { duration: 0.6 });

  const meta = STATUS_META[h.status];
  document.getElementById("infoPhoto").textContent = "🧯";
  document.getElementById("infoId").textContent = h.id;
  document.getElementById("infoName").textContent = h.name;
  document.getElementById("infoArea").textContent = h.area;

  document.getElementById("infoBadges").innerHTML = `
    <span class="badge" style="background:${meta.color}">${meta.pill}</span>
    <span class="badge badge--soft">Pressure: ${h.pressure}</span>
    <span class="badge badge--soft">Key: ${h.key}</span>`;

  const kv = [
    ["Type", h.type],
    ["Mounting", h.mounting],
    ["Outlets", h.outlets],
    ["Color", h.color],
    ["Concessionaire", h.concessionaire],
    ["Last inspected", h.date],
    ["Inspector", h.inspector],
    ["Landmark", h.landmark],
  ];
  document.getElementById("infoKv").innerHTML = kv
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("");

  show("infoPanel");
}

/* ---------------------------------------------------------------- */
/* Reports panel                                                    */
/* ---------------------------------------------------------------- */

function renderReports() {
  const wrap = document.getElementById("reportsList");
  wrap.innerHTML = "";
  REPORTS.forEach((r) => {
    const s = REPORT_STATUS[r.status];
    const el = document.createElement("div");
    el.className = "report";
    el.style.borderLeftColor = s.border;
    el.innerHTML = `
      <div class="report__top">
        <span class="report__title">${r.title}</span>
        <span class="report__status" style="background:${s.badge};color:${s.text}">${s.label}</span>
      </div>
      <div class="report__meta">
        <div>📍 ${r.location}</div>
        <div>🔖 ${r.id} · ${r.hydrantId}</div>
        <div>👤 ${r.reporter} (${r.role})</div>
        <div>🕑 ${r.date} · ${r.time}</div>
      </div>`;
    el.addEventListener("click", () => {
      hide("reportsPanel");
      selectHydrant(r.hydrantId);
    });
    wrap.appendChild(el);
  });

  const pending = REPORTS.filter((r) => r.status === "pending").length;
  const badge = document.getElementById("reportsBadge");
  if (pending > 0) {
    badge.textContent = pending;
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

/* ---------------------------------------------------------------- */
/* Operations dashboard                                             */
/* ---------------------------------------------------------------- */

function renderDashboard() {
  const counts = { operational: 0, reduced: 0, out: 0 };
  HYDRANTS.forEach((h) => (counts[h.status] += 1));
  const total = HYDRANTS.length;
  const pending = REPORTS.filter((r) => r.status === "pending").length;

  document.getElementById("dashStats").innerHTML = [
    ["Total Hydrants", total, "var(--text)"],
    ["Operational", counts.operational, "var(--status-operational)"],
    ["Reduced", counts.reduced, "var(--status-reduced)"],
    ["Out of Service", counts.out, "var(--status-out)"],
  ]
    .map(
      ([label, num, color]) => `
      <div class="stat">
        <div class="stat__num" style="color:${color}">${num}</div>
        <div class="stat__label">${label}</div>
      </div>`
    )
    .join("");

  document.getElementById("dashBars").innerHTML = ["operational", "reduced", "out"]
    .map((status) => {
      const meta = STATUS_META[status];
      const pct = Math.round((counts[status] / total) * 100);
      return `
        <div class="bar">
          <div class="bar__top"><span>${meta.legend}</span><span>${pct}%</span></div>
          <div class="bar__track"><div class="bar__fill" style="width:${pct}%;background:${meta.color}"></div></div>
        </div>`;
    })
    .join("");

  const activity = [
    { c: "#f5a623", t: `${pending} report(s) awaiting review`, d: "Just now" },
    { c: "#2fbf4f", t: "HYD-012 marked Operational", d: "Today · 09:12" },
    { c: "#e0353b", t: "HYD-008 flagged Out of Service", d: "Yesterday" },
    { c: "#2fbf4f", t: "HYD-005 re-inspected", d: "Jun 12" },
  ];
  document.getElementById("dashActivity").innerHTML = activity
    .map(
      (a) => `
      <li>
        <span class="adot" style="background:${a.c}"></span>
        <div>${a.t}<time>${a.d}</time></div>
      </li>`
    )
    .join("");
}

/* ---------------------------------------------------------------- */
/* Generic show/hide + toast                                        */
/* ---------------------------------------------------------------- */

function show(id) {
  document.getElementById(id).hidden = false;
}
function hide(id) {
  document.getElementById(id).hidden = true;
}

let toastTimer;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

function hideSplash() {
  const splash = document.getElementById("splash");
  splash.classList.add("is-hidden");
  setTimeout(() => (splash.hidden = true), 500);
}

/* ---------------------------------------------------------------- */
/* Add hydrant mode                                                 */
/* ---------------------------------------------------------------- */

function toggleAddMode() {
  state.addMode = !state.addMode;
  document.getElementById("addBtn").classList.toggle("is-active", state.addMode);
  document.getElementById("addPlus").textContent = state.addMode ? "✕" : "+";
  document.getElementById("addHint").hidden = !state.addMode;
  map.getContainer().style.cursor = state.addMode ? "crosshair" : "";
}

function dropPin(latlng) {
  L.marker(latlng, {
    icon: L.divIcon({
      className: "",
      html: `<div class="hydrant-pin" style="background:var(--brand-red)"><span>📍</span></div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 26],
    }),
  }).addTo(map);
  toast(`New hydrant location pinned at ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`);
  toggleAddMode();
}

/* ---------------------------------------------------------------- */
/* Theme + base map                                                 */
/* ---------------------------------------------------------------- */

function toggleTheme() {
  const root = document.documentElement;
  const dark = root.getAttribute("data-theme") === "dark";
  root.setAttribute("data-theme", dark ? "light" : "dark");
  document.getElementById("themeIcon").innerHTML = dark
    ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
    : '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="5" y1="5" x2="6.5" y2="6.5"/><line x1="17.5" y1="17.5" x2="19" y2="19"/><line x1="5" y1="19" x2="6.5" y2="17.5"/><line x1="17.5" y1="6.5" x2="19" y2="5"/>';
}

function toggleBaseMap() {
  state.baseDark = !state.baseDark;
  const url = state.baseDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  baseLayer.setUrl(url);
  document.getElementById("layersBtn").classList.toggle("is-active", state.baseDark);
  toast(state.baseDark ? "Base map: Dark" : "Base map: Voyager");
}

/* ---------------------------------------------------------------- */
/* Search (geocode via Nominatim, like the real app)               */
/* ---------------------------------------------------------------- */

function initSearch() {
  const input = document.getElementById("searchInput");
  let timer;
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const q = input.value.trim();
    if (!q) return;
    fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=ph`,
      { headers: { "Accept-Language": "en" } }
    )
      .then((r) => r.json())
      .then((d) => {
        if (d && d[0]) {
          map.flyTo([parseFloat(d[0].lat), parseFloat(d[0].lon)], 16, { duration: 0.8 });
          toast(`Showing: ${d[0].display_name.split(",")[0]}`);
        } else {
          toast("No results found");
        }
      })
      .catch(() => toast("Search unavailable"));
  });
}

/* ---------------------------------------------------------------- */
/* GPS                                                              */
/* ---------------------------------------------------------------- */

function locateMe() {
  if (!navigator.geolocation) {
    toast("Geolocation not supported");
    return;
  }
  toast("Locating…");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      map.flyTo([latitude, longitude], 17, { duration: 0.8 });
      L.circleMarker([latitude, longitude], {
        radius: 8,
        color: "#fff",
        weight: 3,
        fillColor: "#1d6cff",
        fillOpacity: 1,
      }).addTo(map);
    },
    () => toast("Could not get your location"),
    { enableHighAccuracy: true, timeout: 12000 }
  );
}

/* ---------------------------------------------------------------- */
/* Wiring                                                           */
/* ---------------------------------------------------------------- */

function initEvents() {
  document.getElementById("zoomIn").onclick = () => map.zoomIn();
  document.getElementById("zoomOut").onclick = () => map.zoomOut();
  document.getElementById("layersBtn").onclick = toggleBaseMap;
  document.getElementById("gpsBtn").onclick = locateMe;
  document.getElementById("themeBtn").onclick = toggleTheme;
  document.getElementById("addBtn").onclick = toggleAddMode;

  document.getElementById("reportsBtn").onclick = () => {
    const p = document.getElementById("reportsPanel");
    p.hidden ? show("reportsPanel") : hide("reportsPanel");
  };
  document.getElementById("dashboardBtn").onclick = () => {
    renderDashboard();
    show("dashboardModal");
  };
  document.getElementById("accountBtn").onclick = () => show("accountModal");
  document.getElementById("aorBtn").onclick = () =>
    map.flyTo([DILIMAN_CENTER.lat, DILIMAN_CENTER.lng], DEFAULT_ZOOM, { duration: 0.8 });

  // Info-panel actions
  document.getElementById("routeBtn").onclick = () => toast("Route preview — en-route mode (demo)");
  document.getElementById("detailsBtn").onclick = () => toast("Full details view (demo)");
  document.getElementById("reportBtn").onclick = () => toast("Damage report form (demo)");

  // Close buttons + modal backdrops
  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = el.getAttribute("data-close");
      hide(target);
      if (target === "infoPanel") {
        state.selectedId = null;
        renderMarkers();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ["infoPanel", "reportsPanel", "dashboardModal", "accountModal"].forEach(hide);
      state.selectedId = null;
      renderMarkers();
    }
  });
}

/* ---------------------------------------------------------------- */
/* Boot                                                             */
/* ---------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  initMap();
  renderCounts();
  renderReports();
  initFilters();
  initSearch();
  initEvents();
});
