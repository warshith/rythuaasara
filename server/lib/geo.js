// Small geography helpers.

const R = 6371; // km

function toRad(d) {
  return (d * Math.PI) / 180;
}

// Great-circle distance between two lat/lng points, in km.
function distanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Round to 2 decimals (~1.1 km). We only ever store this rounded value so
// a farmer's exact field location is never kept.
function roundCoord(v) {
  return Math.round(v * 100) / 100;
}

// Offset the rounded point a little (up to ~400 m) when showing it on the map,
// so several reports from the same cell do not stack into one pin.
// The offset is derived from the report id, so it stays the same on every load.
function displayOffset(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const a = ((h % 360) * Math.PI) / 180;
  const r = 0.0015 + ((h >> 8) % 100) / 100 * 0.002;
  return { dLat: Math.sin(a) * r, dLng: Math.cos(a) * r };
}

function validLatLng(lat, lng) {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
  );
}

module.exports = { distanceKm, roundCoord, displayOffset, validLatLng };
