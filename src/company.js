export const companyName = "Pheronix Infrastructure Pvt. Ltd.";
export const businessEmail = "pheronixinfrastructure@gmail.com";
export const office = {
  street: "432-Complex",
  locality: "Akole",
  region: "Maharashtra",
  postalCode: "422601",
  country: "India",
};
export const phones = [
  { display: "+91 99221 60506", number: "+919922160506" },
  { display: "+91 96571 91890", number: "+919657191890" },
];
export const officeAddress = [
  office.street,
  office.locality + " " + office.postalCode,
  office.region,
  office.country,
].join(", ");
export const officeDirections =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(officeAddress);

export const hddName = "Horizontal Directional Drilling";
export const hddPath = "/services/horizontal-directional-drilling";
