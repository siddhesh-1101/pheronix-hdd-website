import React, { useRef, useState } from "react";
import { recipient, sendEnquiry, types } from "./services/emailService";

function Field({ name, label, type = "text", required = false, limit = 160 }) {
  return (
    <label>
      {label}
      {required ? " *" : ""}
      <input
        name={name}
        type={type}
        required={required}
        maxLength={limit}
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

export default function Enquiry({ quote }) {
  const query = new URLSearchParams(location.search);
  const [type, setType] = useState(
    quote
      ? types[0]
      : types.slice(1).includes(query.get("type"))
        ? query.get("type")
        : types[1],
  );
  const [status, setStatus] = useState("idle");
  const [reference, setReference] = useState("");
  const lock = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    for (const field of form.querySelectorAll("input,textarea")) {
      if (["text", "tel", "email", "textarea"].includes(field.type))
        field.value = field.value.trim();
    }
    const phone = form.elements.phone;
    phone.setCustomValidity(
      /^[+0-9() .-]+$/.test(phone.value) &&
        /^\d{7,15}$/.test(phone.value.replace(/\D/g, ""))
        ? ""
        : "Enter a phone number with 7 to 15 digits.",
    );
    if (!form.reportValidity()) return;
    lock.current = true;
    setStatus("sending");
    try {
      const data = Object.fromEntries(new FormData(form));
      const id = await sendEnquiry(type, data, quote);
      form.reset();
      setReference(id);
      setStatus("success");
    } catch {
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
              {types.slice(1).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
        <Field name="full_name" label="Full name" required />
        <Field name="company_name" label="Company name" required={quote} />
        <Field
          name="phone"
          type="tel"
          label="Phone number"
          required
          limit={24}
        />
        <Field
          name="email"
          type="email"
          label="Email address"
          required
          limit={254}
        />
        {quote && (
          <>
            <Field name="location" label="Project location" required />
            <Field name="start_date" type="date" label="Expected start date" />
          </>
        )}
        {quote && (
          <>
            <Field name="crossing_length" label="Crossing length (m)" />
            <Field name="pipe_diameter" label="Pipe diameter (mm)" />
            <Field name="pipe_material" label="Pipe material" />
            <Field name="crossing_type" label="Type of crossing" />
          </>
        )}
        <label className="wide">
          {quote ? "Project description" : "Message"} *
          <textarea name="message" required maxLength={4000} rows={5} />
        </label>
        <label hidden aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <label className="consent wide">
          <input required type="checkbox" /> I agree to the use of these details
          to respond to my enquiry.{" "}
          <a href="/privacy" target="_blank" rel="noreferrer">
            Privacy Policy
          </a>
        </label>
        <button className="button" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <span className="spinner" />
              Sending Enquiry...
            </>
          ) : (
            "Send enquiry"
          )}
        </button>
      </fieldset>
      <div aria-live="polite">
        {status === "success" && (
          <p>
            Thank you for contacting Pheronix Infrastructure. Your enquiry has
            been submitted successfully. Our team will review your requirements
            and get in touch with you.
            <br />
            Enquiry reference: <strong>{reference}</strong>
          </p>
        )}
        {status === "failed" && (
          <p role="alert">
            We couldn't submit your enquiry. Please try again or contact us
            directly at <a href={"mailto:" + recipient}>{recipient}</a>.
          </p>
        )}
      </div>
    </form>
  );
}
