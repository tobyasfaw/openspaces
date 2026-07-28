import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const T = {
  bg: "#F5F4EF",
  ink: "#171A17",
  muted: "#68736D",
  faint: "#98A39C",
  border: "rgba(23, 26, 23, .10)",
  borderStrong: "rgba(23, 26, 23, .18)",
  panel: "rgba(255,255,255,.84)",
  green: "#2F7D5C",
  green2: "#59A276",
  greenSoft: "#E7F2EB",
  red: "#D44A3A",
  orange: "#C67B2B",
  gold: "#D8B16C",
  blue: "#5AA7B5",
  darkPanel: "#10271C",
};

const LC = [
  { key: "Forest", label: "Forest", color: "#2F7D5C" },
  { key: "ShrubGrass", label: "Shrub / Grass", color: "#8FAE68" },
  { key: "Water", label: "Water / Wetlands", color: "#5CA6B3" },
  { key: "Farmland", label: "Farmland", color: "#D9B16E" },
  { key: "Suburban", label: "Suburban", color: "#D38A4A" },
  { key: "Urban", label: "Urban", color: "#D44A3A" },
  { key: "Desert", label: "Desert / Barren", color: "#A89076" },
];

const ALL_YEARS = Array.from({ length: 41 }, (_, i) => 1984 + i);

const REGION_PROFILES = {
  north: { label: "North Coast & Cascades", open1984: 89.4, open2024: 83.4, dev1984: 2.4, dev2024: 5.6, desert1984: 2.3, desert2024: 2.6, note: "Large forest and mountain systems keep open-space share high, with change concentrated around corridors and valley edges." },
  sacramento: { label: "Sacramento Valley", open1984: 45.3, open2024: 33.9, dev1984: 7.4, dev2024: 18.9, desert1984: 3.0, desert2024: 3.4, note: "Pressure is concentrated around Sacramento and the agricultural–urban edge." },
  bay: { label: "SF Bay Area", open1984: 69.5, open2024: 53.7, dev1984: 20.1, dev2024: 35.2, desert1984: 2.4, desert2024: 3.2, note: "A mix of protected hillsides and strong metro growth creates a sharp open-space contrast across the region." },
  coast: { label: "Central Coast", open1984: 73.0, open2024: 61.6, dev1984: 10.8, dev2024: 19.4, desert1984: 4.2, desert2024: 4.9, note: "Coastal growth and inland agricultural edges shape a mixed land-cover pattern." },
  valley: { label: "Central Valley", open1984: 32.7, open2024: 20.5, dev1984: 7.7, dev2024: 17.2, desert1984: 4.8, desert2024: 5.4, note: "Open space is lower here partly because farmland is intentionally excluded from the open-space total." },
  la: { label: "Greater Los Angeles", open1984: 53.3, open2024: 34.1, dev1984: 37.0, dev2024: 58.6, desert1984: 3.2, desert2024: 3.7, note: "Dense metropolitan expansion drives the strongest regional decline in the explorer." },
  sd: { label: "San Diego / Inland Empire", open1984: 57.5, open2024: 41.1, dev1984: 25.5, dev2024: 43.0, desert1984: 7.4, desert2024: 8.5, note: "Open-space conversion follows metropolitan and inland growth corridors." },
  mojave: { label: "Mojave / Great Basin", open1984: 23.6, open2024: 19.7, dev1984: 3.0, dev2024: 7.9, desert1984: 66.2, desert2024: 64.0, note: "Desert / Barren is tracked separately, so these areas can remain low-development while still showing lower open-space share." },
};

const COUNTY_REGIONS = [
  ["Del Norte", "north"], ["Humboldt", "north"], ["Mendocino", "north"], ["Lake", "north"], ["Trinity", "north"], ["Siskiyou", "north"], ["Shasta", "north"], ["Lassen", "north"], ["Modoc", "north"], ["Tehama", "north"], ["Glenn", "north"], ["Butte", "north"], ["Plumas", "north"], ["Sierra", "north"], ["Nevada", "north"], ["Placer", "north"], ["El Dorado", "north"],
  ["Sacramento", "sacramento"], ["Yolo", "sacramento"], ["Sutter", "sacramento"], ["Yuba", "sacramento"], ["Colusa", "sacramento"],
  ["San Francisco", "bay"], ["San Mateo", "bay"], ["Santa Clara", "bay"], ["Alameda", "bay"], ["Contra Costa", "bay"], ["Marin", "bay"], ["Napa", "bay"], ["Sonoma", "bay"], ["Solano", "bay"],
  ["Santa Cruz", "coast"], ["Monterey", "coast"], ["San Benito", "coast"], ["San Luis Obispo", "coast"], ["Santa Barbara", "coast"], ["Ventura", "coast"],
  ["Fresno", "valley"], ["Kern", "valley"], ["Tulare", "valley"], ["Kings", "valley"], ["Madera", "valley"], ["Merced", "valley"], ["Stanislaus", "valley"], ["San Joaquin", "valley"],
  ["Los Angeles", "la"], ["Orange", "la"], ["Riverside", "la"], ["San Bernardino", "mojave"],
  ["San Diego", "sd"], ["Imperial", "sd"],
  ["Inyo", "mojave"], ["Mono", "mojave"], ["Alpine", "mojave"], ["Amador", "north"], ["Calaveras", "north"], ["Tuolumne", "north"], ["Mariposa", "north"],
];

const COUNTY_OVERRIDES = {
  "San Francisco": { open1984: 37.5, open2024: 25.1, dev1984: 55.0, dev2024: 70.6, desert1984: 1.0, desert2024: 1.1 },
  "Los Angeles": { open1984: 53.3, open2024: 34.1, dev1984: 37.0, dev2024: 58.6 },
  "Orange": { open1984: 41.6, open2024: 25.5, dev1984: 48.0, dev2024: 68.8 },
  "Santa Clara": { open1984: 70.2, open2024: 52.2, dev1984: 20.4, dev2024: 36.3 },
  "Alameda": { open1984: 63.0, open2024: 43.7, dev1984: 27.2, dev2024: 46.5 },
  "Contra Costa": { open1984: 67.4, open2024: 49.0, dev1984: 22.0, dev2024: 39.3 },
  "Marin": { open1984: 83.5, open2024: 78.4, dev1984: 9.2, dev2024: 13.5, desert1984: 1.8, desert2024: 2.0, note: "Marin stays high in open space because of major protected land and lower overall development pressure." },
  "Napa": { open1984: 78.0, open2024: 68.9, dev1984: 10.5, dev2024: 17.5 },
  "Sonoma": { open1984: 80.2, open2024: 69.7, dev1984: 10.7, dev2024: 18.4 },
  "San Mateo": { open1984: 72.0, open2024: 57.0, dev1984: 20.2, dev2024: 32.0 },
  "Sacramento": { open1984: 42.5, open2024: 28.1, dev1984: 17.0, dev2024: 38.4 },
  "San Diego": { open1984: 57.5, open2024: 41.1, dev1984: 25.5, dev2024: 43.0 },
  "Riverside": { open1984: 46.0, open2024: 30.6, dev1984: 18.0, dev2024: 34.5 },
  "San Bernardino": { open1984: 23.6, open2024: 19.7, dev1984: 3.0, dev2024: 7.9, desert1984: 66.2, desert2024: 64.0 },
  "Imperial": { open1984: 26.4, open2024: 21.2, dev1984: 5.2, dev2024: 11.8, desert1984: 54.0, desert2024: 51.6 },
  "Humboldt": { open1984: 94.2, open2024: 89.0, dev1984: 2.1, dev2024: 4.1 },
  "Mendocino": { open1984: 91.7, open2024: 84.8, dev1984: 2.8, dev2024: 5.6 },
  "Inyo": { open1984: 22.5, open2024: 20.0, dev1984: 1.1, dev2024: 2.6, desert1984: 70.5, desert2024: 69.0 },
  "Mono": { open1984: 42.2, open2024: 38.0, dev1984: 1.4, dev2024: 3.2, desert1984: 49.5, desert2024: 48.4 },
};

const GEOJSON_SOURCES = [
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/california-counties.geojson",
  "https://raw.githubusercontent.com/plotly/datasets/master/geojson-counties-fips.json",
];

const TILE_SIZE = 256;
const SATELLITE_TILE_TEMPLATE = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const LABEL_TILE_TEMPLATES = [
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
];

function hashName(name) { return Array.from(name).reduce((acc, ch) => acc + ch.charCodeAt(0), 0); }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { return 1 - Math.pow(1 - t, 1.55); }
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
function fmt(n, digits = 1) { return `${Number(n).toFixed(digits)}%`; }
function normCountyName(value = "") { return String(value).replace(/County/gi, "").replace(/\./g, "").trim().toLowerCase(); }
function cleanText(value = "") { return String(value).toLowerCase().replace(/[^a-z0-9]/g, ""); }

function buildCountyRecords() {
  return COUNTY_REGIONS.map(([name, profileKey], index) => {
    const profile = REGION_PROFILES[profileKey];
    const wave = ((hashName(name) % 11) - 5) / 10;
    const pressure = 0.82 + ((hashName(name) % 7) / 24);
    const loss = (profile.open1984 - profile.open2024) * pressure;
    const defaultRecord = {
      id: name,
      name,
      region: profileKey,
      regionLabel: profile.label,
      open1984: clamp(profile.open1984 + wave * 2.2, 4, 96),
      open2024: clamp(profile.open1984 + wave * 2.2 - loss, 2, 94),
      dev1984: clamp(profile.dev1984 + wave * 1.2, 0.5, 80),
      dev2024: clamp(profile.dev2024 + wave * 1.6 + loss * 0.18, 1, 84),
      desert1984: clamp(profile.desert1984 + wave * 0.9, 0.5, 75),
      desert2024: clamp(profile.desert2024 + wave * 1.1, 0.5, 75),
      note: profile.note,
      rankSeed: index + 1,
    };
    const merged = { ...defaultRecord, ...(COUNTY_OVERRIDES[name] || {}) };
    merged.loss = +(merged.open2024 - merged.open1984).toFixed(1);
    merged.devChange = +(merged.dev2024 - merged.dev1984).toFixed(1);
    return merged;
  }).sort((a, b) => a.name.localeCompare(b.name));
}

function countyAtYear(county, year) {
  const t = ease((year - 1984) / 40);
  const openSpace = +lerp(county.open1984, county.open2024, t).toFixed(1);
  const developed = +lerp(county.dev1984, county.dev2024, t).toFixed(1);
  const desert = +lerp(county.desert1984, county.desert2024, t).toFixed(1);
  const farmland = clamp(100 - openSpace - developed - desert, 0.5, 70);
  const waterMix = county.name === "San Francisco" ? 0.28 : county.region === "bay" || county.region === "coast" ? 0.12 : 0.05;
  const water = +(openSpace * waterMix).toFixed(1);
  const forest = +(openSpace * (county.region === "north" ? 0.68 : county.region === "mojave" ? 0.18 : 0.48)).toFixed(1);
  const shrubGrass = +(openSpace - forest - water).toFixed(1);
  const urban = +(developed * (county.region === "la" || county.name === "San Francisco" ? 0.72 : 0.54)).toFixed(1);
  const suburban = +(developed - urban).toFixed(1);
  return {
    year,
    Forest: forest,
    ShrubGrass: shrubGrass,
    Water: water,
    Farmland: +farmland.toFixed(1),
    Suburban: suburban,
    Urban: urban,
    Desert: +desert.toFixed(1),
    openSpace,
    developed,
    change: +(openSpace - county.open1984).toFixed(1),
  };
}

function genHistorical() {
  const start = { Forest: 37.1, ShrubGrass: 36.4, Water: 4.7, Farmland: 7.1, Suburban: 3.5, Urban: 5.3, Desert: 5.9 };
  const end = { Forest: 32.4, ShrubGrass: 29.2, Water: 3.4, Farmland: 9.5, Suburban: 9.4, Urban: 11.4, Desert: 4.7 };
  return ALL_YEARS.map((year, i) => {
    const row = { year };
    const t = ease(i / 40);
    LC.forEach(({ key }) => { row[key] = +lerp(start[key], end[key], t).toFixed(2); });
    row.openSpace = +(row.Forest + row.ShrubGrass + row.Water).toFixed(2);
    row.developed = +(row.Urban + row.Suburban).toFixed(2);
    return row;
  });
}

function genForecast() {
  return Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    return {
      year: 2024 + i,
      "Business as Usual": +lerp(65.0, 61.1, t).toFixed(2),
      "Protection Policy": +lerp(65.0, 64.3, t).toFixed(2),
    };
  });
}

function metricColor(value, metric) {
  if (metric === "openSpace") {
    if (value >= 75) return "#2F7D5C";
    if (value >= 60) return "#76A96E";
    if (value >= 45) return "#B7BE78";
    if (value >= 30) return "#D59B55";
    return "#D44A3A";
  }
  if (metric === "developed") {
    if (value >= 60) return "#9F2724";
    if (value >= 42) return "#D44A3A";
    if (value >= 25) return "#D38A4A";
    if (value >= 12) return "#D9B16E";
    return "#7EA772";
  }
  if (metric === "desert") {
    if (value >= 60) return "#7B6049";
    if (value >= 40) return "#A89076";
    if (value >= 20) return "#C7A47B";
    if (value >= 8) return "#D9B16E";
    return "#DCCFB7";
  }
  if (value <= -18) return "#A92825";
  if (value <= -12) return "#D44A3A";
  if (value <= -7) return "#D77B47";
  if (value <= -3) return "#D9B16E";
  return "#2F7D5C";
}

function featureCountyName(feature) {
  const p = feature?.properties || {};
  return p.name || p.NAME || p.County || p.county || p.NAMELSAD || p.NAME10 || "";
}

function filterCaliforniaFeatures(raw) {
  const features = raw?.features || [];
  const ca = features.filter((f) => {
    const p = f.properties || {};
    return String(f.id || "").startsWith("06") || p.STATE === "06" || p.STATEFP === "06" || p.state === "CA" || p.STATE_NAME === "California" || p.State === "California";
  });
  return ca.length ? ca : features;
}

function tileUrl(template, z, x, y) {
  return template.replace("{z}", z).replace("{x}", x).replace("{y}", y);
}
function lonLatToWorld(lon, lat, z) {
  const sin = Math.sin((clamp(lat, -85.05112878, 85.05112878) * Math.PI) / 180);
  const scale = TILE_SIZE * Math.pow(2, z);
  return { x: ((lon + 180) / 360) * scale, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale };
}
function worldToLonLat(x, y, z) {
  const scale = TILE_SIZE * Math.pow(2, z);
  const lon = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lon, lat };
}
function wrapTileX(x, z) {
  const n = Math.pow(2, z);
  return ((x % n) + n) % n;
}
function projectTilePoint([lon, lat], center, zoom, size) {
  const c = lonLatToWorld(center.lon, center.lat, zoom);
  const p = lonLatToWorld(lon, lat, zoom);
  return [p.x - c.x + size.width / 2, p.y - c.y + size.height / 2];
}
function geometryToMapPath(geometry, center, zoom, size) {
  if (!geometry) return "";
  const drawRing = (ring) => ring.map((point, i) => {
    const [x, y] = projectTilePoint(point, center, zoom, size);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ") + " Z";
  if (geometry.type === "Polygon") return geometry.coordinates.map(drawRing).join(" ");
  if (geometry.type === "MultiPolygon") return geometry.coordinates.flatMap((poly) => poly.map(drawRing)).join(" ");
  return "";
}
function flattenGeometryCoords(geometry) {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return geometry.coordinates.flat(1);
  if (geometry.type === "MultiPolygon") return geometry.coordinates.flat(2);
  return [];
}
function geometryBounds(geometry) {
  const pts = flattenGeometryCoords(geometry);
  if (!pts.length) return null;
  let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
  pts.forEach(([lon, lat]) => {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  });
  return { minLon, minLat, maxLon, maxLat };
}
function centerAndZoomForBounds(bounds, size) {
  if (!bounds) return { center: { lat: 37.25, lon: -119.7 }, zoom: 6 };
  const center = { lat: (bounds.minLat + bounds.maxLat) / 2, lon: (bounds.minLon + bounds.maxLon) / 2 };
  let best = 6;
  for (let z = 5; z <= 11; z++) {
    const sw = lonLatToWorld(bounds.minLon, bounds.minLat, z);
    const ne = lonLatToWorld(bounds.maxLon, bounds.maxLat, z);
    const w = Math.abs(ne.x - sw.x);
    const h = Math.abs(sw.y - ne.y);
    if (w < size.width * 0.72 && h < size.height * 0.72) best = z;
  }
  return { center, zoom: best };
}

function useCountyFeatures(counties) {
  const [features, setFeatures] = useState([]);
  const [loadState, setLoadState] = useState("loading");
  const countyByName = useMemo(() => new Map(counties.map((c) => [normCountyName(c.name), c])), [counties]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadState("loading");
      const sources = ["/data/california-counties.geojson", ...GEOJSON_SOURCES];
      for (const url of sources) {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const raw = await res.json();
          const caFeatures = filterCaliforniaFeatures(raw).filter((f) => countyByName.has(normCountyName(featureCountyName(f))));
          if (caFeatures.length > 25) {
            if (!cancelled) {
              setFeatures(caFeatures);
              setLoadState("loaded");
            }
            return;
          }
        } catch (_) {}
      }
      if (!cancelled) setLoadState("fallback");
    }
    load();
    return () => { cancelled = true; };
  }, [countyByName]);

  return { features, loadState };
}


function Reveal({ children, className = "", id }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add("is-visible");
        observer.unobserve(node);
      }
    }, { threshold: 0.14 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <section id={id} ref={ref} className={`reveal ${className}`}>{children}</section>;
}

function Logo({ hero = false }) {
  return (
    <div className={`brand ${hero ? "hero-brand" : ""}`}>
      <img src="/openspaces-logo.png" alt="OpenSpaces logo" />
      {!hero && <div className="brand-text"><b>OpenSpaces</b><span>California open-space monitoring</span></div>}
    </div>
  );
}

function Button({ active, children, onClick, className = "", disabled, type = "button" }) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`button ${active ? "active" : ""} ${className}`}>{children}</button>;
}

function StatBar({ label, value, color }) {
  return <div className="statbar"><div className="statbar-head"><span>{label}</span><b>{fmt(value)}</b></div><div className="statbar-track"><div style={{ width: `${clamp(value, 0, 100)}%`, background: color }} /></div></div>;
}

function CTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tip"><b>{label}</b>{payload.map((p) => <div key={p.dataKey} style={{ color: p.color || T.ink }}>{p.name}: <strong>{Number(p.value).toFixed(1)}%</strong></div>)}</div>;
}

function openSpaceColor(value) {
  if (value >= 80) return "#00A85A";
  if (value >= 65) return "#35B66B";
  if (value >= 50) return "#9BCB52";
  if (value >= 35) return "#F2C84B";
  if (value >= 20) return "#F18A3D";
  return "#D94743";
}

function OpenSpaceLegend() {
  const stops = [
    ["80%+", "#00A85A"],
    ["65–79%", "#35B66B"],
    ["50–64%", "#9BCB52"],
    ["35–49%", "#F2C84B"],
    ["20–34%", "#F18A3D"],
    ["Below 20%", "#D94743"],
  ];
  return <div className="legend"><div className="legend-title">Open Space</div><div className="legend-row">{stops.map(([label, color]) => <div key={label}><i style={{ background: color }} /><span>{label}</span></div>)}</div></div>;
}

function SatelliteCountyMap({ features, counties, selectedCounty, setSelectedCounty, year, mapHeight = 820 }) {
  const wrapRef = useRef(null);
  const dragRef = useRef(null);
  const [size, setSize] = useState({ width: 900, height: mapHeight });
  const [center, setCenter] = useState({ lat: 37.25, lon: -119.7 });
  const [zoom, setZoom] = useState(6);
  const [labelsOn, setLabelsOn] = useState(true);
  const [overlayOn, setOverlayOn] = useState(true);
  const [hover, setHover] = useState(null);
  const countyByName = useMemo(() => new Map(counties.map((c) => [normCountyName(c.name), c])), [counties]);
  const featureRows = useMemo(() => features.map((feature) => {
    const county = countyByName.get(normCountyName(featureCountyName(feature)));
    return county ? { feature, county } : null;
  }).filter(Boolean), [features, countyByName]);
  const selectedFeature = useMemo(() => featureRows.find(({ county }) => county.name === selectedCounty.name)?.feature, [featureRows, selectedCounty.name]);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const width = Math.max(320, Math.floor(entry.contentRect.width));
      setSize({ width, height: mapHeight });
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [mapHeight]);

  const resetCalifornia = useCallback(() => {
    setCenter({ lat: 37.25, lon: -119.7 });
    setZoom(size.width < 720 ? 5 : 6);
  }, [size.width]);

  const fitFeature = useCallback((feature) => {
    const fit = centerAndZoomForBounds(geometryBounds(feature?.geometry), size);
    setCenter(fit.center);
    setZoom(fit.zoom);
  }, [size]);

  const tiles = useMemo(() => {
    const z = Math.round(zoom);
    const c = lonLatToWorld(center.lon, center.lat, z);
    const topLeft = { x: c.x - size.width / 2, y: c.y - size.height / 2 };
    const minX = Math.floor(topLeft.x / TILE_SIZE) - 1;
    const maxX = Math.floor((topLeft.x + size.width) / TILE_SIZE) + 1;
    const minY = Math.max(0, Math.floor(topLeft.y / TILE_SIZE) - 1);
    const maxY = Math.min(Math.pow(2, z) - 1, Math.floor((topLeft.y + size.height) / TILE_SIZE) + 1);
    const out = [];
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) out.push({ key: `${z}-${wrapTileX(x, z)}-${y}-${x}`, z, x: wrapTileX(x, z), y, left: x * TILE_SIZE - topLeft.x, top: y * TILE_SIZE - topLeft.y });
    }
    return out;
  }, [center, zoom, size]);

  const beginDrag = (clientX, clientY) => { dragRef.current = { clientX, clientY, center, zoom }; };
  const dragTo = (clientX, clientY) => {
    const start = dragRef.current;
    if (!start) return;
    const dx = clientX - start.clientX;
    const dy = clientY - start.clientY;
    const startWorld = lonLatToWorld(start.center.lon, start.center.lat, start.zoom);
    const next = worldToLonLat(startWorld.x - dx, startWorld.y - dy, start.zoom);
    setCenter({ lat: clamp(next.lat, 31, 43.2), lon: clamp(next.lon, -126.5, -112) });
  };
  const zoomBy = (delta) => setZoom((z) => clamp(Math.round(z + delta), 5, 11));

  return <div ref={wrapRef} className="sat-map" style={{ height: mapHeight }}
    onMouseDown={(e) => beginDrag(e.clientX, e.clientY)}
    onMouseMove={(e) => dragTo(e.clientX, e.clientY)}
    onMouseUp={() => { dragRef.current = null; }}
    onMouseLeave={() => { dragRef.current = null; setHover(null); }}
    onWheel={(e) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1 : -1); }}>
      {tiles.map((tile) => <img key={`sat-${tile.key}`} src={tileUrl(SATELLITE_TILE_TEMPLATE, tile.z, tile.x, tile.y)} alt="" draggable="false" style={{ left: tile.left, top: tile.top, width: TILE_SIZE, height: TILE_SIZE }} />)}
      {labelsOn && LABEL_TILE_TEMPLATES.map((template, layerIndex) => tiles.map((tile) => <img key={`label-${layerIndex}-${tile.key}`} src={tileUrl(template, tile.z, tile.x, tile.y)} alt="" draggable="false" style={{ left: tile.left, top: tile.top, width: TILE_SIZE, height: TILE_SIZE, opacity: layerIndex === 0 ? .5 : .24 }} />))}
      <svg width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} className="map-overlay">
        <defs><filter id="selected-soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#FFFFFF" floodOpacity=".55" /></filter></defs>
        {featureRows.map(({ feature, county }) => {
          const y = countyAtYear(county, year);
          const selected = county.name === selectedCounty.name;
          return <path key={county.name}
            d={geometryToMapPath(feature.geometry, center, Math.round(zoom), size)}
            fill={openSpaceColor(y.openSpace)}
            fillOpacity={overlayOn ? .50 : 0}
            stroke={selected ? "#FFFFFF" : "rgba(255,255,255,.82)"}
            strokeOpacity={selected ? 1 : .42}
            strokeWidth={selected ? 2.4 : .7}
            filter={selected ? "url(#selected-soft)" : undefined}
            style={{ pointerEvents: "auto", cursor: "pointer" }}
            onMouseEnter={() => setHover({ county, value: y.openSpace })}
            onMouseLeave={() => setHover(null)}
            onClick={(e) => { e.stopPropagation(); setSelectedCounty(county); }} />;
        })}
      </svg>
      <div className="map-actions top-actions"><button onClick={(e) => { e.stopPropagation(); zoomBy(1); }}>+</button><button onClick={(e) => { e.stopPropagation(); zoomBy(-1); }}>−</button><button onClick={(e) => { e.stopPropagation(); resetCalifornia(); }}>Reset</button></div>
      <div className="map-actions bottom-actions"><button onClick={(e) => { e.stopPropagation(); setOverlayOn((v) => !v); }}>{overlayOn ? "Hide color" : "Show color"}</button><button onClick={(e) => { e.stopPropagation(); setLabelsOn((v) => !v); }}>{labelsOn ? "Hide labels" : "Show labels"}</button>{selectedFeature && <button onClick={(e) => { e.stopPropagation(); fitFeature(selectedFeature); }}>Zoom county</button>}</div>
      <OpenSpaceLegend />
      {hover && <div className="hover-card"><b>{hover.county.name} County</b><span>Open Space · {fmt(hover.value)}</span></div>}
      <div className="map-credit">Imagery © Esri · OpenSpaces county layer</div>
    </div>;
}

function CountySearch({ counties, setSelectedCounty }) {
  const [query, setQuery] = useState("");
  const matches = query.trim() ? counties.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())).slice(0, 7) : [];
  return <div className="search-wrap"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a California county" />{matches.length > 0 && <div className="search-menu">{matches.map((c) => <button key={c.name} onClick={() => { setSelectedCounty(c); setQuery(""); }}><span>{c.name}</span><b>{fmt(countyAtYear(c, 2024).openSpace)}</b></button>)}</div>}</div>;
}

function YearControl({ year, setYear, playing, setPlaying, speed, setSpeed }) {
  return <div className="year-control"><div className="year-row"><span>Year</span><b>{year}</b></div><input type="range" min="1984" max="2024" value={year} onChange={(e) => setYear(Number(e.target.value))} /><div className="year-labels"><span>1984</span><span>2024</span></div><div className="play-row"><button onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Play"}</button><div><span>Speed</span><input type="range" min="120" max="650" step="20" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /></div></div></div>;
}

function CountyDetails({ county, year }) {
  const y = countyAtYear(county, year);
  return <div className="county-details"><div className="county-top"><div><span>{county.regionLabel}</span><h3>{county.name} County</h3></div><b>{year}</b></div><div className="big-stat"><span>Open Space</span><strong>{fmt(y.openSpace)}</strong><small>{y.change.toFixed(1)} pts since 1984</small></div><div className="detail-bars"><StatBar label="Forest" value={y.Forest} color="#00A85A" /><StatBar label="Shrub / Grass" value={y.ShrubGrass} color="#9BCB52" /><StatBar label="Water / Wetlands" value={y.Water} color="#38A7C4" /><StatBar label="Developed land" value={y.developed} color="#E45445" /><StatBar label="Desert / Barren" value={y.Desert} color="#B69770" /></div><p>{county.note}</p></div>;
}

function findCountyFromQuestion(text, counties) {
  const q = cleanText(text);
  return counties.find((c) => q.includes(cleanText(c.name))) || null;
}

function Assistant({ counties, selectedCounty }) {
  const [messages, setMessages] = useState([{ role: "assistant", content: "Ask about a county, the open-space trend, the 2035 scenarios, or the GEE workflow." }]);
  const [input, setInput] = useState("");
  const reply = (text) => {
    const q = text.toLowerCase();
    const county = findCountyFromQuestion(text, counties) || (q.includes("this county") ? selectedCounty : null);
    if (county) {
      const y = countyAtYear(county, 2024);
      return `${county.name} County shows ${fmt(y.openSpace)} open space in 2024, with ${y.change.toFixed(1)} percentage points of change from 1984. Developed land is ${fmt(y.developed)}.`;
    }
    if (q.includes("2035") || q.includes("forecast") || q.includes("policy")) return "The statewide scenarios show 61.1% open space in 2035 under business as usual and 64.3% under the protection policy scenario.";
    if (q.includes("gee") || q.includes("earth engine")) return "GEE should supply annual county summaries for forest, shrub/grass, water/wetlands, farmland, suburban, urban, desert/barren, total open space, and developed land.";
    if (q.includes("most") || q.includes("loss")) {
      const top = [...counties].map((c) => ({ c, y: countyAtYear(c, 2024) })).sort((a, b) => a.y.change - b.y.change).slice(0, 4).map(({ c, y }) => `${c.name} (${y.change.toFixed(1)} pts)`).join(", ");
      return `The largest losses in the current county view are ${top}.`;
    }
    return "Ask me about a county, statewide change, policy scenarios, or how the Google Earth Engine outputs connect to the map.";
  };
  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: reply(text) }]);
  };
  return <div className="assistant"><div className="assistant-head"><span>Ask OpenSpaces</span><i>AI</i></div><div className="assistant-messages">{messages.slice(-3).map((m, i) => <div key={i} className={m.role}>{m.content}</div>)}</div><div className="assistant-input"><input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="Ask about open space…" /><button onClick={send}>↑</button></div></div>;
}

function OpenSpaceTrend({ historical }) {
  return <div className="dark-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={historical} margin={{ top: 20, right: 24, left: 0, bottom: 4 }}><CartesianGrid vertical={false} stroke="rgba(255,255,255,.12)" /><XAxis dataKey="year" interval={7} tick={{ fill: "rgba(255,255,255,.62)", fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis domain={[60, 80]} tickFormatter={(v) => `${v}%`} tick={{ fill: "rgba(255,255,255,.62)", fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip content={<CTip />} /><Line type="monotone" dataKey="openSpace" name="Open Space" stroke="#55E08A" strokeWidth={5} dot={false} /></LineChart></ResponsiveContainer></div>;
}

function CountyTrend({ county }) {
  const data = useMemo(() => ALL_YEARS.map((year) => ({ year, openSpace: countyAtYear(county, year).openSpace, developed: countyAtYear(county, year).developed })), [county]);
  return <div className="light-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 16, right: 20, left: -8, bottom: 0 }}><CartesianGrid vertical={false} stroke="rgba(20,20,20,.09)" /><XAxis dataKey="year" interval={7} tick={{ fill: T.muted, fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: T.muted, fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip content={<CTip />} /><Line type="monotone" dataKey="openSpace" name="Open Space" stroke="#00A85A" strokeWidth={4} dot={false} /><Line type="monotone" dataKey="developed" name="Developed" stroke="#E45445" strokeWidth={4} dot={false} /></LineChart></ResponsiveContainer></div>;
}

function ForecastChart({ historical, forecast }) {
  const data = [...historical.slice(34).map((d) => ({ year: d.year, Historical: d.openSpace })), ...forecast.map((d) => ({ year: d.year, "Business as Usual": d["Business as Usual"], "Protection Policy": d["Protection Policy"] }))];
  return <div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 20, right: 20, left: -8, bottom: 0 }}><CartesianGrid vertical={false} stroke="rgba(20,20,20,.09)" /><XAxis dataKey="year" tick={{ fill: T.muted, fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis domain={[60, 67]} tickFormatter={(v) => `${v}%`} tick={{ fill: T.muted, fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip content={<CTip />} /><Line type="monotone" dataKey="Historical" stroke="#00A85A" strokeWidth={4} dot={false} connectNulls /><Line type="monotone" dataKey="Business as Usual" stroke="#E45445" strokeWidth={4} strokeDasharray="7 6" dot={false} connectNulls /><Line type="monotone" dataKey="Protection Policy" stroke="#E59A22" strokeWidth={4} strokeDasharray="7 6" dot={false} connectNulls /></LineChart></ResponsiveContainer></div>;
}

function Header() {
  return <header className="topbar"><a className="top-brand" href="#top"><Logo /></a><nav><a href="#map">Map</a><a href="#change">Change</a><a href="#forecast">Forecast</a></nav><span>SCU EPIC Lab</span></header>;
}

export default function OpenSpacesDashboard() {
  const [year, setYear] = useState(2024);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(280);
  const playRef = useRef(null);
  const counties = useMemo(() => buildCountyRecords(), []);
  const { features, loadState } = useCountyFeatures(counties);
  const [selectedName, setSelectedName] = useState("Santa Clara");
  const selectedCounty = counties.find((c) => c.name === selectedName) || counties[0];
  const setSelectedCounty = useCallback((county) => setSelectedName(county.name), []);
  const historical = useMemo(() => genHistorical(), []);
  const forecast = useMemo(() => genForecast(), []);

  useEffect(() => {
    if (!playing) { clearInterval(playRef.current); return; }
    playRef.current = setInterval(() => setYear((current) => current >= 2024 ? 1984 : current + 1), speed);
    return () => clearInterval(playRef.current);
  }, [playing, speed]);

  return <div className="app" id="top"><style>{css}</style><Header />
    <main>
      <section className="hero-section">
        <div className="hero-glow one" /><div className="hero-glow two" />
        <div className="hero-inner"><Logo hero /><div className="hero-kicker">California · 1984–2035</div><h1>Open Space.<br /><span>Visible over time.</span></h1><p>One clear map. Forty years of change. County insight and policy scenarios in a single, minimal experience.</p><a href="#map" className="hero-cta">Explore the map <span>↓</span></a></div>
        <div className="hero-numbers"><div><span>1984</span><b>78.2%</b></div><i /><div><span>2024</span><b>65.0%</b></div><i /><div><span>2035 policy</span><b>64.3%</b></div></div>
      </section>

      <Reveal id="map" className="map-section">
        <div className="section-heading"><span>Open Space</span><h2>See California clearly.</h2><p>Color shows each county’s open-space share. The satellite imagery stays visible, and the selected county is marked with a light outline—not a heavy fill.</p></div>
        <div className="map-layout">
          <div className="map-frame">{loadState === "loading" ? <div className="map-loading">Loading map…</div> : <SatelliteCountyMap features={features} counties={counties} selectedCounty={selectedCounty} setSelectedCounty={setSelectedCounty} year={year} mapHeight={820} />}</div>
          <aside className="control-rail"><div className="rail-top"><div className="rail-label">Open Space</div><CountySearch counties={counties} setSelectedCounty={setSelectedCounty} /><YearControl year={year} setYear={setYear} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} /><CountyDetails county={selectedCounty} year={year} /></div><Assistant counties={counties} selectedCounty={selectedCounty} /></aside>
        </div>
      </Reveal>

      <Reveal id="change" className="change-section">
        <div className="change-copy"><span>Four decades of change</span><h2>13.2 percentage points.</h2><p>California’s statewide open-space share moved from 78.2% in 1984 to 65.0% in 2024.</p></div><OpenSpaceTrend historical={historical} />
      </Reveal>

      <Reveal className="county-section">
        <div className="county-story-copy"><span>{selectedCounty.regionLabel}</span><h2>{selectedCounty.name} County.</h2><p>{selectedCounty.note}</p><div className="story-stats"><div><b>{fmt(countyAtYear(selectedCounty, 2024).openSpace)}</b><span>open space in 2024</span></div><div><b>{countyAtYear(selectedCounty, 2024).change.toFixed(1)} pts</b><span>change since 1984</span></div></div></div><CountyTrend county={selectedCounty} />
      </Reveal>

      <Reveal id="forecast" className="forecast-section">
        <div className="forecast-head"><span>2035</span><h2>Policy changes the path.</h2><p>The protection scenario holds substantially more open space than business as usual.</p></div><div className="forecast-numbers"><div className="bau"><span>Business as usual</span><b>61.1%</b><small>−3.9 points from 2024</small></div><div className="policy"><span>Protection policy</span><b>64.3%</b><small>−0.7 points from 2024</small></div></div><ForecastChart historical={historical} forecast={forecast} />
      </Reveal>
    </main>
    <footer><Logo /><p>OpenSpaces · SCU EPIC Lab · California open-space monitoring</p></footer>
  </div>;
}

const css = `
:root{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif;color:#111;background:#f5f5f7;font-synthesis:none}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f5f5f7;color:#111}button,input,a{font:inherit}button{cursor:pointer}.app{min-height:100vh;overflow:hidden}.topbar{height:64px;position:sticky;top:0;z-index:100;background:rgba(0,0,0,.88);backdrop-filter:saturate(180%) blur(20px);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 34px;color:white;border-bottom:1px solid rgba(255,255,255,.08)}.top-brand{text-decoration:none;color:white}.topbar nav{display:flex;gap:30px}.topbar nav a{color:rgba(255,255,255,.72);text-decoration:none;font-size:13px;font-weight:600}.topbar nav a:hover{color:#fff}.topbar>span{justify-self:end;color:rgba(255,255,255,.55);font-size:12px}.brand{display:flex;align-items:center;gap:10px}.brand img{width:44px;height:44px;object-fit:contain}.brand-text{display:grid}.brand-text b{font-size:17px;letter-spacing:-.04em}.brand-text span{font-size:10px;color:rgba(255,255,255,.55)}
.hero-section{min-height:calc(100vh - 64px);background:#000;color:white;position:relative;display:grid;place-items:center;overflow:hidden;padding:80px 24px 120px}.hero-inner{text-align:center;position:relative;z-index:2;max-width:1050px}.hero-brand{justify-content:center;margin-bottom:16px}.hero-brand img{width:122px;height:122px;filter:drop-shadow(0 24px 50px rgba(0,168,90,.25))}.hero-kicker{font-size:16px;color:#6ee79e;font-weight:700;letter-spacing:.08em;text-transform:uppercase}.hero-section h1{font-size:clamp(72px,10vw,150px);line-height:.82;letter-spacing:-.085em;margin:24px 0 28px;font-weight:800}.hero-section h1 span{color:#56e18b}.hero-section p{font-size:clamp(18px,2vw,28px);line-height:1.4;color:rgba(255,255,255,.68);max-width:820px;margin:0 auto 34px}.hero-cta{display:inline-flex;gap:12px;align-items:center;color:white;text-decoration:none;background:#0071e3;border-radius:999px;padding:14px 22px;font-weight:700}.hero-cta:hover{background:#1683ef}.hero-numbers{position:absolute;z-index:2;bottom:42px;display:flex;align-items:center;gap:28px}.hero-numbers div{display:grid;text-align:center}.hero-numbers span{font-size:12px;color:rgba(255,255,255,.5);text-transform:uppercase;letter-spacing:.12em}.hero-numbers b{font-size:28px;margin-top:4px}.hero-numbers i{height:38px;width:1px;background:rgba(255,255,255,.18)}.hero-glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.32}.hero-glow.one{width:540px;height:540px;background:#00a85a;left:-180px;top:10%}.hero-glow.two{width:500px;height:500px;background:#0066cc;right:-170px;bottom:4%}
.reveal{opacity:0;transform:translateY(45px);transition:opacity 1s cubic-bezier(.16,1,.3,1),transform 1s cubic-bezier(.16,1,.3,1)}.reveal.is-visible{opacity:1;transform:none}.map-section{padding:120px 28px 140px;background:#f5f5f7;scroll-margin-top:64px}.section-heading{max-width:920px;margin:0 auto 55px;text-align:center}.section-heading>span,.change-copy>span,.county-story-copy>span,.forecast-head>span{font-size:15px;color:#008a48;font-weight:750;letter-spacing:.08em;text-transform:uppercase}.section-heading h2,.change-copy h2,.county-story-copy h2,.forecast-head h2{font-size:clamp(54px,7vw,96px);line-height:.94;letter-spacing:-.075em;margin:14px 0 22px}.section-heading p{font-size:22px;color:#6e6e73;line-height:1.45;max-width:760px;margin:0 auto}.map-layout{max-width:1500px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1.65fr) minmax(350px,.62fr);gap:18px;align-items:stretch}.map-frame{background:white;padding:14px;border-radius:32px;box-shadow:0 30px 80px rgba(0,0,0,.1)}.sat-map{position:relative;width:100%;overflow:hidden;border-radius:23px;background:#13211a;cursor:grab}.sat-map>img{position:absolute;user-select:none;pointer-events:none}.map-overlay{position:absolute;inset:0;pointer-events:none}.map-actions{position:absolute;z-index:6;display:flex;gap:8px}.top-actions{top:16px;right:16px}.bottom-actions{bottom:16px;right:16px}.map-actions button{border:0;background:rgba(255,255,255,.9);backdrop-filter:blur(15px);border-radius:999px;padding:10px 14px;font-size:12px;font-weight:750;box-shadow:0 8px 24px rgba(0,0,0,.18)}.hover-card{position:absolute;z-index:6;left:16px;top:16px;background:rgba(255,255,255,.92);border-radius:16px;padding:11px 14px;display:grid;box-shadow:0 12px 32px rgba(0,0,0,.18)}.hover-card span{font-size:12px;color:#6e6e73;margin-top:2px}.legend{position:absolute;z-index:6;left:16px;bottom:16px;background:rgba(8,16,12,.86);color:white;border-radius:18px;padding:14px 16px;backdrop-filter:blur(18px);box-shadow:0 12px 34px rgba(0,0,0,.24)}.legend-title{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:rgba(255,255,255,.65);font-weight:750;margin-bottom:8px}.legend-row{display:flex;gap:11px;flex-wrap:wrap}.legend-row>div{display:flex;gap:5px;align-items:center}.legend i{width:11px;height:11px;border-radius:3px}.legend span{font-size:10px;color:rgba(255,255,255,.85)}.map-credit{position:absolute;bottom:3px;right:11px;color:rgba(255,255,255,.62);font-size:9px;z-index:6}.map-loading{height:820px;border-radius:23px;background:#111;color:white;display:grid;place-items:center}
.control-rail{min-height:848px;background:white;border-radius:32px;padding:26px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 30px 80px rgba(0,0,0,.09)}.rail-top{display:grid;gap:24px}.rail-label{font-size:13px;font-weight:750;text-transform:uppercase;letter-spacing:.12em;color:#008a48}.search-wrap{position:relative}.search-wrap>input{width:100%;height:54px;border:1px solid #d2d2d7;border-radius:16px;padding:0 16px;font-size:15px;outline:none;background:#fafafa}.search-wrap>input:focus{border-color:#0071e3;box-shadow:0 0 0 4px rgba(0,113,227,.12)}.search-menu{position:absolute;left:0;right:0;top:60px;background:white;border-radius:16px;padding:7px;box-shadow:0 16px 50px rgba(0,0,0,.18);z-index:20}.search-menu button{width:100%;border:0;background:transparent;padding:10px;border-radius:10px;display:flex;justify-content:space-between}.search-menu button:hover{background:#f5f5f7}.search-menu b{color:#008a48}.year-control{background:#f5f5f7;border-radius:22px;padding:18px}.year-row{display:flex;justify-content:space-between;align-items:center}.year-row span{font-size:12px;color:#6e6e73;font-weight:700;text-transform:uppercase;letter-spacing:.1em}.year-row b{font-size:44px;letter-spacing:-.065em;color:#008a48}.year-control>input,.play-row input{width:100%;accent-color:#008a48}.year-labels{display:flex;justify-content:space-between;color:#98989d;font-size:10px}.play-row{display:grid;grid-template-columns:120px 1fr;gap:12px;margin-top:18px;align-items:center}.play-row>button{height:42px;border:0;border-radius:999px;background:#111;color:white;font-weight:700}.play-row>div{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center}.play-row span{font-size:10px;color:#6e6e73}.county-details{padding-top:4px;border-top:1px solid #e8e8ed}.county-top{display:flex;justify-content:space-between;align-items:flex-start;margin-top:20px}.county-top span{font-size:11px;color:#008a48;text-transform:uppercase;font-weight:750;letter-spacing:.1em}.county-top h3{font-size:31px;letter-spacing:-.055em;margin:6px 0 0}.county-top>b{font-size:22px;color:#008a48}.big-stat{background:#101d16;color:white;border-radius:24px;padding:20px;margin:18px 0}.big-stat span,.big-stat small{display:block;color:rgba(255,255,255,.58);font-size:11px;text-transform:uppercase;letter-spacing:.08em}.big-stat strong{display:block;font-size:54px;color:#56e18b;letter-spacing:-.075em;margin:4px 0}.detail-bars{display:grid;gap:10px}.statbar-head{display:flex;justify-content:space-between;font-size:12px}.statbar-head span{color:#6e6e73}.statbar-track{height:5px;background:#e8e8ed;border-radius:999px;overflow:hidden;margin-top:5px}.statbar-track>div{height:100%;border-radius:999px}.county-details>p{font-size:13px;line-height:1.5;color:#6e6e73;margin:18px 0 0}.assistant{margin-top:26px;padding-top:22px;border-top:1px solid #e8e8ed}.assistant-head{display:flex;justify-content:space-between;align-items:center}.assistant-head span{font-weight:750}.assistant-head i{font-style:normal;font-size:10px;background:#111;color:#56e18b;border-radius:999px;padding:5px 8px}.assistant-messages{display:grid;gap:8px;margin:12px 0}.assistant-messages>div{font-size:12px;line-height:1.45;padding:10px 12px;border-radius:14px;background:#f5f5f7}.assistant-messages>.user{background:#111;color:white;justify-self:end;max-width:86%}.assistant-input{display:grid;grid-template-columns:1fr 42px;gap:8px}.assistant-input input{height:42px;border:1px solid #d2d2d7;border-radius:999px;padding:0 14px;outline:none}.assistant-input button{border:0;border-radius:50%;background:#0071e3;color:white;font-size:20px}
.change-section{min-height:96vh;background:#000;color:white;padding:120px max(28px,calc((100vw - 1320px)/2));display:grid;grid-template-columns:.72fr 1.28fr;gap:70px;align-items:center}.change-copy h2{color:#56e18b}.change-copy p{font-size:25px;line-height:1.45;color:rgba(255,255,255,.62)}.dark-chart{height:540px;background:#0c0c0c;border:1px solid rgba(255,255,255,.1);border-radius:34px;padding:25px;box-shadow:0 40px 100px rgba(0,0,0,.4)}.chart-tip{background:rgba(255,255,255,.96);color:#111;border-radius:13px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.18);font-size:12px}.chart-tip>div{margin-top:4px}
.county-section{min-height:92vh;background:white;padding:120px max(28px,calc((100vw - 1320px)/2));display:grid;grid-template-columns:.72fr 1.28fr;gap:70px;align-items:center}.county-story-copy p{font-size:22px;line-height:1.55;color:#6e6e73}.story-stats{display:flex;gap:50px;margin-top:34px}.story-stats div{display:grid}.story-stats b{font-size:48px;letter-spacing:-.07em;color:#008a48}.story-stats span{font-size:12px;color:#6e6e73}.light-chart{height:520px;background:#f5f5f7;border-radius:34px;padding:28px}
.forecast-section{min-height:100vh;background:#f5f5f7;padding:120px max(28px,calc((100vw - 1320px)/2));display:grid;grid-template-columns:1fr 1fr;grid-template-areas:'head nums' 'chart chart';gap:40px 70px;align-items:end}.forecast-head{grid-area:head}.forecast-head p{font-size:22px;line-height:1.5;color:#6e6e73}.forecast-numbers{grid-area:nums;display:grid;grid-template-columns:1fr 1fr;gap:16px}.forecast-numbers>div{border-radius:30px;padding:28px;background:white;box-shadow:0 20px 55px rgba(0,0,0,.07)}.forecast-numbers span,.forecast-numbers small{display:block;color:#6e6e73;font-size:12px;text-transform:uppercase;letter-spacing:.08em;font-weight:700}.forecast-numbers b{font-size:66px;letter-spacing:-.075em;display:block;margin:9px 0}.forecast-numbers .bau b{color:#e45445}.forecast-numbers .policy b{color:#e59a22}.forecast-chart{grid-area:chart;height:480px;background:white;border-radius:34px;padding:28px;box-shadow:0 25px 65px rgba(0,0,0,.07)}footer{background:#000;color:white;display:flex;justify-content:space-between;align-items:center;padding:36px 48px}footer p{color:rgba(255,255,255,.45);font-size:12px}
input[type=range]{-webkit-appearance:none;height:5px;border-radius:999px;background:#d2d2d7}input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:19px;height:19px;border-radius:50%;background:#008a48;border:3px solid white;box-shadow:0 3px 10px rgba(0,0,0,.25)}
@media(max-width:1100px){.topbar{grid-template-columns:1fr auto}.topbar nav{display:none}.topbar>span{display:none}.map-layout{grid-template-columns:1fr}.control-rail{min-height:auto}.change-section,.county-section{grid-template-columns:1fr;gap:40px}.forecast-section{grid-template-columns:1fr;grid-template-areas:'head' 'nums' 'chart'}.hero-section h1{font-size:clamp(64px,15vw,110px)}}
@media(max-width:700px){.topbar{padding:0 16px}.brand-text span{display:none}.hero-section{padding-left:18px;padding-right:18px}.hero-brand img{width:92px;height:92px}.hero-numbers{gap:14px}.hero-numbers b{font-size:21px}.map-section,.change-section,.county-section,.forecast-section{padding:88px 14px}.section-heading p,.change-copy p,.county-story-copy p,.forecast-head p{font-size:18px}.map-frame{padding:8px;border-radius:24px}.sat-map{border-radius:18px}.bottom-actions{left:12px;right:12px;bottom:12px;flex-wrap:wrap}.legend{left:12px;right:12px;bottom:68px}.legend-row{gap:7px}.control-rail{padding:20px;border-radius:24px}.change-section,.county-section{min-height:auto}.dark-chart,.light-chart,.forecast-chart{height:340px}.forecast-numbers{grid-template-columns:1fr}.story-stats{gap:22px}.story-stats b{font-size:38px}footer{padding:28px 18px;display:grid;gap:14px}}
`;
