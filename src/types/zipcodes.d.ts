declare module "zipcodes" {
  interface ZipInfo {
    zip: string;
    latitude: number;
    longitude: number;
    city: string;
    state: string;
    country: string;
  }

  const zipcodes: {
    lookup: (zip: string) => ZipInfo | undefined;
    distance: (zipA: string, zipB: string) => number;
    radius: (zip: string, miles: number) => string[];
  };

  export default zipcodes;
}
