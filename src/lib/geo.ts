import zipcodes from "zipcodes";

export function isValidZip(zip: string): boolean {
  return zipcodes.lookup(zip) !== undefined;
}

export function zipInfo(zip: string) {
  return zipcodes.lookup(zip);
}

export function distanceMiles(zipA: string, zipB: string): number | null {
  const dist = zipcodes.distance(zipA, zipB);
  return typeof dist === "number" && !Number.isNaN(dist) ? dist : null;
}

export function zipsWithinRadius(zip: string, radiusMiles: number): string[] {
  return zipcodes.radius(zip, radiusMiles) ?? [];
}
