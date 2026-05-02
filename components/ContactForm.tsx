"use client";

import { useState, FormEvent } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");

    const formData = new FormData(e.currentTarget);
    const body = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setStatus("sent");
        (e.target as HTMLFormElement).reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-[var(--phosphor-dim)]">
            FIRST_NAME:
          </label>
          <input
            name="firstName"
            type="text"
            required
            placeholder="John"
            className="crt-input w-full"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-[var(--phosphor-dim)]">
            LAST_NAME:
          </label>
          <input
            name="lastName"
            type="text"
            required
            placeholder="Doe"
            className="crt-input w-full"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--phosphor-dim)]">
          EMAIL:
        </label>
        <input
          name="email"
          type="email"
          required
          placeholder="user@domain.com"
          className="crt-input w-full"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--phosphor-dim)]">
          SUBJECT:
        </label>
        <input
          name="subject"
          type="text"
          required
          placeholder="Re: Inquiry"
          className="crt-input w-full"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-[var(--phosphor-dim)]">
          MESSAGE:
        </label>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="Enter your message here..."
          className="crt-input w-full resize-none"
        />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="panel-btn disabled:opacity-50"
      >
        {status === "sending" ? "[ TRANSMITTING... ]" : "[ SEND MESSAGE ]"}
      </button>
      {status === "sent" && (
        <p className="glow text-sm">
          {">"} MESSAGE TRANSMITTED SUCCESSFULLY.
        </p>
      )}
      {status === "error" && (
        <p className="text-sm text-red-400">
          {">"} ERROR: TRANSMISSION FAILED. RETRY.
        </p>
      )}
    </form>
  );
}
