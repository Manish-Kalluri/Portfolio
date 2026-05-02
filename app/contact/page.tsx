import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--panel-border)] pb-3">
        <h1 className="glow-bright text-2xl tracking-widest uppercase">
          {">"} Contact_Terminal
        </h1>
        <p className="mt-1 text-sm text-[var(--phosphor-dim)]">
          // open channel — transmit your message below
        </p>
      </div>
      <ContactForm />
    </div>
  );
}
