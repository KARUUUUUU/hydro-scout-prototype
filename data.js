/* Hydro-Scout prototype — sample data
   Mirrors the real Firestore view-model (see app/src/data/hydrants.ts).
   Coordinates are around the Diliman, Quezon City AOR. */

const DILIMAN_CENTER = { lat: 14.653, lng: 121.068 };
const DEFAULT_ZOOM = 15;

const STATUS_META = {
  operational: { color: "#2fbf4f", legend: "Operational", pill: "Operational" },
  reduced: { color: "#f5a623", legend: "Reduced Pressure", pill: "Low Pressure" },
  out: { color: "#9aa0a6", legend: "Out of Service", pill: "Out of Service" },
};

const HYDRANTS = [
  {
    id: "HYD-001", name: "40 Forestry", area: "Diliman, QC",
    lat: 14.66139, lng: 121.04466, status: "operational",
    pressure: "Strong", key: "Required", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Yellow",
    concessionaire: "Maynilad", landmark: "UP Forestry compound gate",
    inspector: "Richard Paredes", date: "2026-06-11",
  },
  {
    id: "HYD-002", name: "19 Central Ave", area: "Diliman, QC",
    lat: 14.6618, lng: 121.04586, status: "reduced",
    pressure: "Moderate", key: "Required", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Yellow",
    concessionaire: "Maynilad", landmark: "Near Central Ave barangay hall",
    inspector: "Richard Paredes", date: "2026-06-11",
  },
  {
    id: "HYD-003", name: "Katipunan Ave", area: "Loyola Heights, QC",
    lat: 14.6402, lng: 121.0735, status: "operational",
    pressure: "Strong", key: "None", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 3, color: "Red",
    concessionaire: "Manila Water", landmark: "Across Ateneo Gate 3",
    inspector: "Maria Santos", date: "2026-06-09",
  },
  {
    id: "HYD-004", name: "Maginhawa St", area: "Sikatuna Village, QC",
    lat: 14.6452, lng: 121.0588, status: "out",
    pressure: "None", key: "Required", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Yellow",
    concessionaire: "Manila Water", landmark: "Maginhawa food strip",
    inspector: "Jose Cruz", date: "2026-06-05",
  },
  {
    id: "HYD-005", name: "Quezon Ave", area: "Diliman, QC",
    lat: 14.6395, lng: 121.0402, status: "operational",
    pressure: "Strong", key: "None", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Red",
    concessionaire: "Maynilad", landmark: "Near Centris station",
    inspector: "Maria Santos", date: "2026-06-12",
  },
  {
    id: "HYD-006", name: "Tomas Morato", area: "South Triangle, QC",
    lat: 14.6328, lng: 121.0356, status: "reduced",
    pressure: "Moderate", key: "Required", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Yellow",
    concessionaire: "Maynilad", landmark: "Tomas Morato cor. Sct. Borromeo",
    inspector: "Jose Cruz", date: "2026-06-10",
  },
  {
    id: "HYD-007", name: "Anonas St", area: "Project 3, QC",
    lat: 14.6201, lng: 121.0658, status: "operational",
    pressure: "Strong", key: "None", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 3, color: "Red",
    concessionaire: "Manila Water", landmark: "Anonas LRT station",
    inspector: "Richard Paredes", date: "2026-06-08",
  },
  {
    id: "HYD-008", name: "Aurora Blvd", area: "Cubao, QC",
    lat: 14.6219, lng: 121.0531, status: "out",
    pressure: "None", key: "Required", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Yellow",
    concessionaire: "Manila Water", landmark: "Near Gateway Mall",
    inspector: "Maria Santos", date: "2026-06-03",
  },
  {
    id: "HYD-009", name: "Kalayaan Ave", area: "Diliman, QC",
    lat: 14.6498, lng: 121.0626, status: "operational",
    pressure: "Strong", key: "None", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Red",
    concessionaire: "Maynilad", landmark: "Kalayaan residence hall",
    inspector: "Jose Cruz", date: "2026-06-12",
  },
  {
    id: "HYD-010", name: "C.P. Garcia Ave", area: "UP Campus, QC",
    lat: 14.6555, lng: 121.0731, status: "operational",
    pressure: "Strong", key: "None", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 3, color: "Red",
    concessionaire: "UP Diliman", landmark: "Near NIP building",
    inspector: "Richard Paredes", date: "2026-06-11",
  },
  {
    id: "HYD-011", name: "E. Rodriguez Sr.", area: "New Manila, QC",
    lat: 14.6175, lng: 121.0345, status: "reduced",
    pressure: "Moderate", key: "Required", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 2, color: "Yellow",
    concessionaire: "Maynilad", landmark: "Near St. Luke's Medical Center",
    inspector: "Maria Santos", date: "2026-06-07",
  },
  {
    id: "HYD-012", name: "Commonwealth Ave", area: "Diliman, QC",
    lat: 14.6592, lng: 121.0689, status: "operational",
    pressure: "Strong", key: "None", type: "Fire Hydrant",
    mounting: "Above ground", outlets: 3, color: "Red",
    concessionaire: "Maynilad", landmark: "Near Sandiganbayan",
    inspector: "Jose Cruz", date: "2026-06-12",
  },
];

const REPORTS = [
  {
    id: "RPT-1043", hydrantId: "HYD-004", title: "No water flow on test",
    location: "Maginhawa St, Sikatuna Village", reporter: "Jose Cruz",
    role: "Authorized User", date: "2026-06-14", time: "09:24", status: "pending",
  },
  {
    id: "RPT-1042", hydrantId: "HYD-008", title: "Cap missing, outlet exposed",
    location: "Aurora Blvd, Cubao", reporter: "Maria Santos",
    role: "Authorized User", date: "2026-06-13", time: "16:05", status: "pending",
  },
  {
    id: "RPT-1041", hydrantId: "HYD-002", title: "Pressure lower than rated",
    location: "19 Central Ave, Diliman", reporter: "Richard Paredes",
    role: "Head Inspector", date: "2026-06-12", time: "11:48", status: "resolved",
  },
  {
    id: "RPT-1040", hydrantId: "HYD-006", title: "Obstructed by parked vehicle",
    location: "Tomas Morato, South Triangle", reporter: "Jose Cruz",
    role: "Authorized User", date: "2026-06-11", time: "14:20", status: "denied",
  },
];

const REPORT_STATUS = {
  pending: { border: "#f5a623", badge: "#fff4e0", text: "#c97a00", label: "Pending" },
  resolved: { border: "#2fbf4f", badge: "#e6f9ec", text: "#1e8a39", label: "Resolved" },
  denied: { border: "#e0353b", badge: "#fce8e9", text: "#e0353b", label: "Denied" },
};
