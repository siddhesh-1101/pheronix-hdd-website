import { hddName } from "../company";

export const services = [hddName, "Equipment", "Other / Not sure"];
const whatsappNumber = "917709880820";

export async function saveInquiry(payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22000);
  try {
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.ok !== true ||
        !/^PHX-\d{8}-[A-F0-9]{16}$/.test(result.id) ||
        !Number.isFinite(Date.parse(result.submittedAt))) {
      const message = {
        invalid: "Please check your details and try again.",
        rate_limit: "Too many enquiries have been submitted from this connection. Please wait before retrying.",
        conflict: "This request could not be matched to its original details. Please contact us with your project information.",
      }[result?.code];
      throw new Error(message || "We couldn’t confirm that your enquiry was saved. Please try again.");
    }
    return result;
  } catch (problem) {
    if (problem.name === "AbortError" || problem instanceof TypeError) {
      throw new Error("We couldn’t confirm that your enquiry was saved. Please try again.");
    }
    throw problem;
  } finally {
    clearTimeout(timeout);
  }
}

export function whatsappFollowUp(id, inquiry) {
  const lines = [
    "New Business Inquiry", "",
    "Inquiry ID: " + id,
    "Customer Name: " + inquiry.full_name,
    "Mobile Number: " + inquiry.phone,
    "Email: " + (inquiry.email || "Not provided"),
    "Company: " + inquiry.company_name,
    "Project Location: " + inquiry.location,
    "Service Required: " + inquiry.service,
    "Project Requirements: " + inquiry.message,
  ];
  const base = "https://wa.me/" + whatsappNumber + "?";
  const draftUrl = () => base + new URLSearchParams({ text: lines.join("\n") });
  const url = draftUrl();
  if (url.length <= 6000) return { url, shortened: false };
  lines[lines.length - 1] = "Project Requirements: Saved in full under inquiry " + id + ".";
  return { url: draftUrl(), shortened: true };
}
