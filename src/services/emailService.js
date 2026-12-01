import { hddName } from "../company";
export { businessEmail as recipient } from "../company";
export const types = [
  "Project Quotation Request",
  "Contact Enquiry",
  "General Business Enquiry",
  "Service Enquiry",
  "Equipment Enquiry",
  "Business Partnership Enquiry",
];
const projectFields = [
  "service",
  "location",
  "start_date",
  "crossing_length",
  "pipe_diameter",
  "pipe_material",
  "crossing_type",
];
const defaultEmailJs = {
  service: "service_j9swlbr",
  template: "template_pheronix",
  publicKey: "qy3gATGIePGNG9zFq",
};
let sending = false;
let lastAccepted = 0;

export async function sendEnquiry(type, data, isQuote) {
  if (
    !types.includes(type) ||
    data.website ||
    sending ||
    Date.now() - lastAccepted < 10000
  )
    throw new Error("Submission unavailable");
  const service =
    import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || defaultEmailJs.service;
  const template =
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || defaultEmailJs.template;
  const publicKey =
    import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || defaultEmailJs.publicKey;
  const now = new Date();
  const stamp = now.toISOString();
  const random = crypto.getRandomValues(new Uint32Array(2));
  const reference =
    "PHX-" +
    stamp.slice(0, 10).replaceAll("-", "") +
    "-" +
    Array.from(random, (n) => n.toString(16).padStart(8, "0"))
      .join("")
      .toUpperCase();
  const params = {
    enquiry_type: type,
    reference_id: reference,
    submitted_at: stamp,
  };
  for (const field of [
    "full_name",
    "company_name",
    "phone",
    "email",
    "message",
    ...projectFields,
  ]) {
    const applicable =
      !projectFields.includes(field) ||
      isQuote ||
      (field === "service" && type === "Service Enquiry");
    const value = field === "service" ? hddName : data[field];
    params[field] = applicable
      ? String(value ?? "").trim() || "Not specified"
      : "Not applicable";
  }
  sending = true;
  try {
    const { default: emailjs } = await import("@emailjs/browser");
    const response = await emailjs.send(service, template, params, {
      publicKey,
      blockHeadless: true,
      limitRate: { id: "pheronix-enquiries", throttle: 10000 },
    });
    if (response.status !== 200)
      throw new Error("Email provider rejected enquiry");
    lastAccepted = Date.now();
    return reference;
  } finally {
    sending = false;
  }
}
