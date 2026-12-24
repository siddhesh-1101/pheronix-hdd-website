export { businessEmail as recipient } from "../company";
export const types = [
  "Project Quotation Request",
  "Contact Enquiry",
  "General Business Enquiry",
  "Service Enquiry",
  "Equipment Enquiry",
  "Business Partnership Enquiry",
];

const fields = [
  "full_name", "company_name", "phone", "email", "message", "service", "location",
  "start_date", "crossing_length", "pipe_diameter", "pipe_material", "crossing_type",
];

export async function sendEnquiryNotification(data, receipt) {
  const { default: emailjs } = await import("@emailjs/browser");
  await emailjs.send(
    import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || "service_j9swlbr",
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || "template_pheronix",
    {
      enquiry_type: data.type,
      reference_id: receipt.id,
      submitted_at: receipt.submittedAt,
      ...Object.fromEntries(fields.map(field => [
        field, data[field] || (field === "email" ? "" : "Not specified"),
      ])),
    },
    {
      publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || "qy3gATGIePGNG9zFq",
      blockHeadless: true,
      limitRate: { id: "pheronix-enquiries", throttle: 10000 },
    },
  );
}
