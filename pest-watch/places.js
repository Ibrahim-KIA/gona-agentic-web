// Approximate coordinates for Nigerian state capitals and large farm towns.
// Used when the online geocoder is unavailable, and to place reports on the map.
export const PLACES = {
  abuja: [9.06, 7.49, 'FCT'], zaria: [11.11, 7.72, 'Kaduna'], kaduna: [10.52, 7.44, 'Kaduna'], kafanchan: [9.58, 8.29, 'Kaduna'],
  kano: [12.0, 8.52, 'Kano'], katsina: [12.99, 7.6, 'Katsina'], funtua: [11.52, 7.31, 'Katsina'], malumfashi: [11.79, 7.62, 'Katsina'],
  sokoto: [13.06, 5.24, 'Sokoto'], kebbi: [12.45, 4.2, 'Kebbi'], 'birnin kebbi': [12.45, 4.2, 'Kebbi'], argungu: [12.74, 4.53, 'Kebbi'],
  gusau: [12.17, 6.66, 'Zamfara'], dutse: [11.76, 9.34, 'Jigawa'], hadejia: [12.45, 10.04, 'Jigawa'], bauchi: [10.31, 9.84, 'Bauchi'],
  gombe: [10.29, 11.17, 'Gombe'], maiduguri: [11.85, 13.16, 'Borno'], damaturu: [11.75, 11.96, 'Yobe'], yola: [9.21, 12.48, 'Adamawa'],
  jalingo: [8.89, 11.36, 'Taraba'], jos: [9.9, 8.86, 'Plateau'], lafia: [8.49, 8.52, 'Nasarawa'], makurdi: [7.73, 8.54, 'Benue'],
  minna: [9.61, 6.56, 'Niger'], bida: [9.08, 6.01, 'Niger'], lokoja: [7.8, 6.74, 'Kogi'], ilorin: [8.5, 4.55, 'Kwara'],
  ibadan: [7.38, 3.94, 'Oyo'], ogbomoso: [8.13, 4.24, 'Oyo'], oyo: [7.85, 3.93, 'Oyo'], abeokuta: [7.15, 3.35, 'Ogun'],
  lagos: [6.52, 3.38, 'Lagos'], ikeja: [6.6, 3.34, 'Lagos'], akure: [7.25, 5.19, 'Ondo'], osogbo: [7.77, 4.56, 'Osun'],
  'ado ekiti': [7.62, 5.22, 'Ekiti'], benin: [6.34, 5.63, 'Edo'], 'benin city': [6.34, 5.63, 'Edo'], asaba: [6.2, 6.73, 'Delta'],
  warri: [5.52, 5.75, 'Delta'], enugu: [6.44, 7.5, 'Enugu'], nsukka: [6.86, 7.4, 'Enugu'], abakaliki: [6.32, 8.11, 'Ebonyi'],
  awka: [6.21, 7.07, 'Anambra'], onitsha: [6.15, 6.79, 'Anambra'], owerri: [5.48, 7.03, 'Imo'], umuahia: [5.53, 7.49, 'Abia'],
  'port harcourt': [4.82, 7.03, 'Rivers'], yenagoa: [4.92, 6.26, 'Bayelsa'], uyo: [5.04, 7.91, 'Akwa Ibom'], calabar: [4.96, 8.33, 'Cross River'],
  ogoja: [6.66, 8.8, 'Cross River'], keffi: [8.85, 7.87, 'Nasarawa'], potiskum: [11.71, 11.08, 'Yobe'], mubi: [10.27, 13.27, 'Adamawa'],
  wukari: [7.87, 9.78, 'Taraba'], otukpo: [7.19, 8.13, 'Benue'], saminaka: [10.41, 8.69, 'Kaduna'], ikara: [11.18, 8.22, 'Kaduna'],
  giwa: [11.25, 7.42, 'Kaduna'], samaru: [11.15, 7.65, 'Kaduna'], soba: [10.98, 8.06, 'Kaduna'], kura: [11.77, 8.43, 'Kano'],
  bunkure: [11.69, 8.54, 'Kano'], wudil: [11.81, 8.84, 'Kano'], rano: [11.56, 8.58, 'Kano'],
};

export function findPlace(name) {
  const n = String(name || '').toLowerCase().replace(/\b(state|lga|local government|village|town|near|in|area)\b/g, ' ').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!n) return null;
  if (PLACES[n]) return { name: titleCase(n), lat: PLACES[n][0], lon: PLACES[n][1], state: PLACES[n][2], source: 'built-in' };
  for (const key of Object.keys(PLACES).sort((a, b) => b.length - a.length)) {
    if (new RegExp(`(^|\\s)${key}(\\s|$)`).test(n)) return { name: titleCase(key), lat: PLACES[key][0], lon: PLACES[key][1], state: PLACES[key][2], source: 'built-in' };
  }
  return null;
}

export function titleCase(s) {
  return String(s).replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

// Great-circle distance in km.
export function distanceKm(a, b) {
  const R = 6371, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
