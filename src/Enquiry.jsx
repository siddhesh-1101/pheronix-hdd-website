import React, { useRef, useState } from "react";
import { hddName } from "./company";
import { recipient, sendEnquiryNotification, types } from "./services/emailService";
import { saveInquiry, services, whatsappFollowUp } from "./services/inquiries";

function Field({ name, label, type = "text", required = false, limit = 160, placeholder }) {
  return (
    <label>
      {label}
      {required ? " *" : ""}
      <input
        name={name}
        type={type}
        required={required}
        maxLength={limit}
        placeholder={placeholder}
        autoComplete={
          {
            full_name: "name",
            company_name: "organization",
            email: "email",
            phone: "tel",
          }[name]
        }
      />
    </label>
  );
}

function buildInquiry(form, type, quote) {
  const fields = Object.fromEntries(new FormData(form));
  const values = Object.fromEntries([
    "full_name", "company_name", "phone", "email", "location", "message",
    "start_date", "crossing_length", "pipe_diameter", "pipe_material", "crossing_type",
    "website", "consent",
  ].map(name => [name, String(fields[name] ?? "").trim()]));
  values.phone = values.phone.replace(/[() .-]/g, "");
  return { ...values, type, service: quote ? hddName : fields.service };
}

export default function Enquiry({ quote }) {
  const queryType = new URLSearchParams(location.search).get("type");
  const [type, setType] = useState(quote ? types[0] : types.slice(1).includes(queryType) ? queryType : types[1]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const lock = useRef(false);
  const pending = useRef(null);

  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const data = buildInquiry(form, type, quote);
    for (const name of ["full_name", "company_name", "location", "message"]) {
      form.elements[name].setCustomValidity(data[name] ? "" : "Please complete this field.");
    }
    form.elements.phone.setCustomValidity(
      /^\+[1-9]\d{6,14}$/.test(data.phone) ? "" : "Include + and your country code, for example +91 98765 43210.",
    );
    form.elements.email.setCustomValidity(
      !data.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? "" : "Enter a valid email address.",
    );
    if (!form.reportValidity()) return;

    const openWhatsApp = form.elements.open_whatsapp.checked;
    const signature = JSON.stringify(data);
    if (pending.current?.signature !== signature) {
      pending.current = { signature, requestId: crypto.randomUUID() };
    }
    lock.current = true;
    setError("");
    setConfirmation(null);
    setStatus("sending");

    try {
      const receipt = await saveInquiry({ ...data, requestId: pending.current.requestId });
      const whatsapp = whatsappFollowUp(receipt.id, data);
      form.reset();
      setConfirmation({ id: receipt.id, whatsapp });
      setStatus("success");
      if (!receipt.duplicate) sendEnquiryNotification(data, receipt).catch(() => {});
      if (openWhatsApp) {
        // The success link stays available if browser popup rules block this attempt.
        try {
          window.open(whatsapp.url, "_blank", "noopener,noreferrer");
        } catch {
          // Customers can use the WhatsApp link under their saved reference.
        }
      }
    } catch (problem) {
      setError(problem.message || "We couldn’t confirm that your enquiry was saved. Please try again.");
      setStatus("failed");
    } finally {
      lock.current = false;
    }
  }

  return (
    <form id={quote ? undefined : "enquiry"} onSubmit={submit} onInput={(e) => e.target.setCustomValidity?.("")}>
      <fieldset disabled={status === "sending"}>
        {!quote && (
          <label>
            Enquiry type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {types.slice(1).map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        )}
        <Field name="full_name" label="Full name" required />
        <Field name="company_name" label="Company name" required />
        <Field name="phone" type="tel" label="Mobile number with country code" required limit={28} placeholder="+91 98765 43210" />
        <Field name="email" type="email" label="Email address (optional)" limit={254} />
        <Field name="location" label="Project location" required />
        {quote && (
          <label>
            Service required
            <input name="service" value={hddName} readOnly />
          </label>
        )}
        {!quote && (
          <label>
            Service required *
            <select name="service" required defaultValue={queryType === "Equipment Enquiry" ? "Equipment" : ""}>
              <option value="" disabled>Select a service</option>
              {services.map(service => <option key={service}>{service}</option>)}
            </select>
          </label>
        )}
        {quote && (
          <>
            <Field name="start_date" type="date" label="Expected start date" />
            <Field name="crossing_length" label="Crossing length (m)" />
            <Field name="pipe_diameter" label="Pipe diameter (mm)" />
            <Field name="pipe_material" label="Pipe material" />
            <Field name="crossing_type" label="Type of crossing" />
          </>
        )}
        <label className="wide">
          Project requirements *
          <textarea name="message" required maxLength={4000} rows={5} />
        </label>
        <label hidden aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <label className="consent wide">
          <input name="consent" required type="checkbox" /> I agree to the use of these details
          to respond to my enquiry.{" "}
          <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>
        </label>
        <label className="consent wide">
          <input name="open_whatsapp" type="checkbox" defaultChecked /> Open WhatsApp with my enquiry details after saving.
        </label>
        <p className="privacy-note wide">
          We use your details to review and respond to this enquiry. Your submission is stored in our private CRM.
          WhatsApp opens a draft only when you choose that option. <a href="/privacy">How we handle your information</a>.
        </p>
        <button className="button" disabled={status === "sending"}>
          {status === "sending" ? <><span className="spinner" /> Saving enquiry…</> : "Send enquiry"}
        </button>
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        {confirmation && (
          <div className="enquiry-confirmation">
            <p>
              Thank you for contacting Pheronix Infrastructure. Your enquiry has been saved.
              <br />
              Enquiry reference <strong>{confirmation.id}</strong>
            </p>
            <p>{confirmation.whatsapp.shortened
              ? "Your full requirements are saved. The WhatsApp draft includes your reference and contact details."
              : "You can also send your saved enquiry to our team on WhatsApp."}</p>
            <a className="button" href={confirmation.whatsapp.url} target="_blank" rel="noopener noreferrer">
              Continue on WhatsApp
            </a>
          </div>
        )}
        {status === "failed" && (
          <p role="alert">{error} You can also email <a href={"mailto:" + recipient}>{recipient}</a>.</p>
        )}
      </div>
    </form>
  );
}
