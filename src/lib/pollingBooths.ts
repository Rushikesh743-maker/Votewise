// Mock polling booth dataset for the Polling Booth Finder.
// In production, replace with the official ECI Booth Locator API (ECINet/Voter Helpline).
// All coordinates are approximate centres of the listed locality — for demonstration only.

export interface PollingBooth {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  constituency: string;
  lat: number;
  lng: number;
  /** Accessibility: ramp / wheelchair access available. */
  accessible: boolean;
}

export const POLLING_BOOTHS: PollingBooth[] = [
  { id: "DL-001", name: "Govt. Co-ed Sr. Sec. School, Connaught Place", address: "Block A, Connaught Place", city: "New Delhi", state: "Delhi", pincode: "110001", constituency: "New Delhi", lat: 28.6315, lng: 77.2167, accessible: true },
  { id: "DL-014", name: "MCD Primary School, Karol Bagh", address: "Pusa Road, Karol Bagh", city: "New Delhi", state: "Delhi", pincode: "110005", constituency: "Chandni Chowk", lat: 28.6519, lng: 77.1909, accessible: true },
  { id: "DL-027", name: "Kendriya Vidyalaya, R.K. Puram", address: "Sector 2, R.K. Puram", city: "New Delhi", state: "Delhi", pincode: "110022", constituency: "South Delhi", lat: 28.5645, lng: 77.1855, accessible: false },
  { id: "MH-101", name: "BMC School, Dadar West", address: "Ranade Road, Dadar West", city: "Mumbai", state: "Maharashtra", pincode: "400028", constituency: "Mumbai South Central", lat: 19.0176, lng: 72.8418, accessible: true },
  { id: "MH-204", name: "St. Xavier's High School, Fort", address: "5 M. G. Road, Fort", city: "Mumbai", state: "Maharashtra", pincode: "400001", constituency: "Mumbai South", lat: 18.9388, lng: 72.8354, accessible: true },
  { id: "KA-051", name: "Govt. Model Primary School, Jayanagar", address: "11th Main, 4th Block Jayanagar", city: "Bengaluru", state: "Karnataka", pincode: "560011", constituency: "Bangalore South", lat: 12.9252, lng: 77.5832, accessible: true },
  { id: "KA-088", name: "BBMP School, Indiranagar", address: "100 Feet Road, Indiranagar", city: "Bengaluru", state: "Karnataka", pincode: "560038", constituency: "Bangalore Central", lat: 12.9719, lng: 77.6412, accessible: false },
  { id: "TN-033", name: "Corporation Primary School, T. Nagar", address: "Usman Road, T. Nagar", city: "Chennai", state: "Tamil Nadu", pincode: "600017", constituency: "Chennai South", lat: 13.0418, lng: 80.2341, accessible: true },
  { id: "WB-045", name: "Hindu School, College Square", address: "Bankim Chatterjee Street", city: "Kolkata", state: "West Bengal", pincode: "700073", constituency: "Kolkata Uttar", lat: 22.5757, lng: 88.3637, accessible: true },
  { id: "TS-012", name: "Govt. High School, Banjara Hills", address: "Road No. 12, Banjara Hills", city: "Hyderabad", state: "Telangana", pincode: "500034", constituency: "Hyderabad", lat: 17.4156, lng: 78.4347, accessible: true },
  { id: "GJ-067", name: "Municipal School, Navrangpura", address: "C. G. Road, Navrangpura", city: "Ahmedabad", state: "Gujarat", pincode: "380009", constituency: "Ahmedabad West", lat: 23.0395, lng: 72.5566, accessible: false },
  { id: "RJ-029", name: "Govt. Sec. School, C-Scheme", address: "Ashok Marg, C-Scheme", city: "Jaipur", state: "Rajasthan", pincode: "302001", constituency: "Jaipur", lat: 26.9097, lng: 75.8005, accessible: true },
  { id: "UP-156", name: "City Montessori School, Gomti Nagar", address: "Vipul Khand 2, Gomti Nagar", city: "Lucknow", state: "Uttar Pradesh", pincode: "226010", constituency: "Lucknow", lat: 26.8467, lng: 81.0042, accessible: true },
  { id: "PB-008", name: "Govt. Sr. Sec. School, Sector 35", address: "Sector 35-D, Chandigarh", city: "Chandigarh", state: "Chandigarh", pincode: "160035", constituency: "Chandigarh", lat: 30.7180, lng: 76.7611, accessible: true },
  { id: "KL-077", name: "St. Teresa's School, Ernakulam", address: "Park Avenue, Ernakulam", city: "Kochi", state: "Kerala", pincode: "682011", constituency: "Ernakulam", lat: 9.9719, lng: 76.2854, accessible: true },
];

/** Haversine distance in km between two lat/lng points. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Search by free text (city, state, pincode, constituency, booth name). */
export function searchBooths(query: string, limit = 8): PollingBooth[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const matches = POLLING_BOOTHS.filter((b) =>
    [b.name, b.city, b.state, b.pincode, b.constituency, b.address]
      .some((f) => f.toLowerCase().includes(q))
  );
  return matches.slice(0, limit);
}

/** Find the N nearest booths to a coordinate. */
export function nearestBooths(origin: { lat: number; lng: number }, limit = 5): Array<PollingBooth & { km: number }> {
  return POLLING_BOOTHS
    .map((b) => ({ ...b, km: distanceKm(origin, b) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}

/** Build a Google Maps directions URL from user location to a booth. */
export function googleMapsDirectionsUrl(booth: PollingBooth, from?: { lat: number; lng: number }): string {
  const dest = `${booth.lat},${booth.lng}`;
  if (from) {
    return `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${dest}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${dest}`;
}
