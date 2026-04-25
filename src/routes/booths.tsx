// Polling Booth Finder — search by city/state/pincode/constituency or use
// geolocation to find the nearest booths. Uses the mock dataset in
// `src/lib/pollingBooths.ts`; swap in the live ECI API in production.
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MapPin, Navigation, Search, Accessibility, ExternalLink, LocateFixed, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MicButton } from "@/components/MicButton";
import {
  POLLING_BOOTHS,
  googleMapsDirectionsUrl,
  nearestBooths,
  searchBooths,
  type PollingBooth,
} from "@/lib/pollingBooths";

export const Route = createFileRoute("/booths")({
  head: () => ({
    meta: [
      { title: "Polling Booth Finder – VoteWise" },
      { name: "description", content: "Find your nearest polling booth in India by city, pincode, constituency, or current location." },
    ],
  }),
  component: BoothsPage,
});

interface BoothWithDistance extends PollingBooth { km?: number }

function BoothsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BoothWithDistance[]>([]);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const featured = useMemo(() => POLLING_BOOTHS.slice(0, 6), []);

  function runSearch(text: string) {
    const trimmed = text.trim();
    setQuery(trimmed);
    setSubmitted(true);
    setResults(searchBooths(trimmed, 10));
  }

  function locateMe() {
    if (!("geolocation" in navigator)) {
      setGeoError("Your browser does not support geolocation.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setOrigin(here);
        setResults(nearestBooths(here, 6));
        setSubmitted(true);
        setLocating(false);
      },
      (err) => {
        setGeoError(err.message || "Unable to get your location.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Polling Booth Finder</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          Search by city, pincode, or constituency — or share your location to find the nearest booth. Results open
          turn-by-turn directions in Google Maps.
        </p>
      </header>

      {/* Demo data notice */}
      <div className="flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-muted-foreground">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p>
          This finder uses a small <strong>demo dataset</strong> for illustration. For your official booth, always
          confirm on{" "}
          <a className="underline" href="https://electoralsearch.eci.gov.in" target="_blank" rel="noopener noreferrer">
            electoralsearch.eci.gov.in
          </a>
          .
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search booths</CardTitle>
          <CardDescription>Try “Mumbai”, “560011”, or “Bangalore South”.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => { e.preventDefault(); runSearch(query); }}
            className="flex flex-wrap items-center gap-2"
            role="search"
          >
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="City, pincode or constituency"
                className="pl-9"
                aria-label="Search polling booths"
              />
            </div>
            <MicButton onTranscript={(t) => runSearch(t)} />
            <Button type="submit" className="bg-gradient-saffron text-primary-foreground">
              Search
            </Button>
            <Button type="button" variant="outline" onClick={locateMe} disabled={locating} aria-label="Use my current location">
              <LocateFixed className="mr-1.5 h-4 w-4" />
              {locating ? "Locating…" : "Use my location"}
            </Button>
          </form>

          {geoError && (
            <p className="mt-3 text-sm text-destructive" role="alert">{geoError}</p>
          )}
        </CardContent>
      </Card>

      {submitted ? (
        <section aria-live="polite" className="space-y-3">
          <h2 className="text-xl font-semibold">
            {results.length > 0
              ? origin ? `Nearest ${results.length} booth${results.length === 1 ? "" : "s"}`
                       : `${results.length} match${results.length === 1 ? "" : "es"}`
              : "No booths matched"}
          </h2>
          {results.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Try a different city or pincode, or use “Use my location”.
            </p>
          )}
          <ul className="grid gap-3 md:grid-cols-2">
            {results.map((b, i) => (
              <BoothCard key={b.id} booth={b} origin={origin} delay={i * 0.04} />
            ))}
          </ul>
        </section>
      ) : (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Featured cities</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {featured.map((b, i) => (
              <BoothCard key={b.id} booth={b} origin={null} delay={i * 0.04} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function BoothCard({ booth, origin, delay }: { booth: BoothWithDistance; origin: { lat: number; lng: number } | null; delay: number }) {
  const url = googleMapsDirectionsUrl(booth, origin ?? undefined);
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="h-full">
        <CardContent className="flex h-full flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold leading-tight">{booth.name}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                <MapPin className="mr-1 inline h-3 w-3" />
                {booth.address}, {booth.city} {booth.pincode}
              </p>
            </div>
            {typeof booth.km === "number" && (
              <span className="shrink-0 rounded-full bg-leaf/15 px-2 py-0.5 text-xs font-medium text-leaf">
                {booth.km.toFixed(1)} km
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium uppercase tracking-wide text-muted-foreground">
              {booth.constituency}
            </span>
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium uppercase tracking-wide text-muted-foreground">
              {booth.state}
            </span>
            {booth.accessible && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky/15 px-2 py-0.5 font-medium text-sky">
                <Accessibility className="h-3 w-3" /> Accessible
              </span>
            )}
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            aria-label={`Open directions to ${booth.name} in Google Maps`}
          >
            <Navigation className="h-3.5 w-3.5" />
            Get directions
            <ExternalLink className="h-3 w-3" />
          </a>
        </CardContent>
      </Card>
    </motion.li>
  );
}
