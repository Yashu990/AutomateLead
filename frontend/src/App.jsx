import React, { useMemo, useState } from "react";

const whatsappNumber = "919999999999";

const services = [
  {
    name: "Plumbing",
    value: "Plumber",
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
    alt: "Technician fixing plumbing under a sink",
    copy: "Leaks, taps, bathroom fittings, kitchen lines, and urgent repairs.",
  },
  {
    name: "Painting",
    value: "Painter",
    image:
      "https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?auto=format&fit=crop&w=900&q=80",
    alt: "Painter applying fresh color to an interior wall",
    copy: "Home painting, touch-ups, waterproofing, and renovation work.",
  },
  {
    name: "Electrical",
    value: "Electrician",
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80",
    alt: "Electrician working on an electrical panel",
    copy: "Wiring, switches, lights, fans, inspections, and quick fixes.",
  },
  {
    name: "AC Repair",
    value: "AC Repair",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
    alt: "Technician repairing equipment with tools",
    copy: "Servicing, gas refill, cooling issues, installation, and maintenance.",
  },
];

const serviceOptions = [
  "Painter",
  "Plumber",
  "Electrician",
  "AC Repair",
  "Cleaning Service",
  "Carpenter",
  "Pest Control",
  "Other Service",
];

const steps = [
  {
    number: "01",
    title: "User shares requirement",
    copy: "They type the service, city, urgency, and any photos or notes in WhatsApp.",
  },
  {
    number: "02",
    title: "AI qualifies the lead",
    copy: "Pinglo checks category, location, budget, urgency, and contact readiness.",
  },
  {
    number: "03",
    title: "Vendor receives the lead",
    copy: "The best matching verified provider gets the lead and follows up fast.",
  },
];

function buildWhatsAppUrl(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function App() {
  const [service, setService] = useState("Painter");
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState("Today");

  const defaultLeadUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        "Hi Pinglo, I need a verified service provider. Please help me create a lead."
      ),
    []
  );

  const vendorUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        "Hi Pinglo, I want to join as a verified vendor and receive qualified leads."
      ),
    []
  );

  const leadMessage = useMemo(() => {
    const locationText = location.trim() || "my area";

    return [
      "Hi Pinglo, I need a verified service provider.",
      `Service: ${service}`,
      `Location: ${locationText}`,
      `Urgency: ${urgency}`,
      "Please connect me with the right vendor.",
    ].join("\n");
  }, [location, service, urgency]);

  function handleLeadSubmit(event) {
    event.preventDefault();
    window.open(buildWhatsAppUrl(leadMessage), "_blank", "noopener");
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header leadUrl={defaultLeadUrl} />

      <main id="top">
        <section className="relative grid min-h-[92vh] items-center overflow-hidden px-5 pb-24 pt-36 text-white sm:px-8 lg:px-20">
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1800&q=80"
            alt="Home service professional cleaning a bright living room"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,13,12,0.84),rgba(9,13,12,0.42),rgba(9,13,12,0.16))]" />
          <div className="relative max-w-3xl">
            <p className="mb-4 text-sm font-black uppercase text-sun">
              Verified service help on WhatsApp
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.04] sm:text-6xl lg:text-7xl">
              Tell us what you need. Pinglo finds the right local vendor.
            </h1>
            <p className="mt-6 max-w-2xl text-xl text-white/90">
              Painters, plumbers, AC repair, electricians, cleaning teams,
              carpenters, and more. No app download. Start with one WhatsApp
              message.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <ButtonLink href={defaultLeadUrl}>Connect with us on WhatsApp</ButtonLink>
              <ButtonLink href="#lead-builder" variant="light">
                Create lead message
              </ButtonLink>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 bg-sun px-5 py-6 text-ink sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-20">
          <div className="flex flex-wrap gap-3">
            <strong>Need help today?</strong>
            <span>
              Share your service, location, and urgency. Pinglo routes the lead
              to a matching verified vendor.
            </span>
          </div>
          <a className="font-black underline-offset-4 hover:underline" href={defaultLeadUrl}>
            Start chat
          </a>
        </section>

        <section id="lead-builder" className="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <SectionHeading
            eyebrow="Smart lead message"
            title="Open WhatsApp with the right details already written."
            copy="Choose a service and add your city. Pinglo will ask anything missing inside WhatsApp."
          />
          <form
            className="grid gap-4 rounded-lg border border-line bg-white p-5 shadow-soft lg:grid-cols-4 lg:items-end"
            onSubmit={handleLeadSubmit}
          >
            <Field label="Service needed">
              <select value={service} onChange={(event) => setService(event.target.value)}>
                {serviceOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="City or area">
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Example: Jaipur, Malviya Nagar"
              />
            </Field>
            <Field label="Urgency">
              <select value={urgency} onChange={(event) => setUrgency(event.target.value)}>
                <option value="Today">Today</option>
                <option value="This week">This week</option>
                <option value="Flexible">Flexible</option>
                <option value="Emergency">Emergency</option>
              </select>
            </Field>
            <button className="min-h-12 rounded-lg bg-leaf px-5 py-3 font-black text-white hover:bg-leaf-dark">
              Continue on WhatsApp
            </button>
          </form>
        </section>

        <section id="services" className="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <SectionHeading
            eyebrow="Popular services"
            title="One chat for everyday local work."
            copy="Pinglo collects the requirement and sends verified leads to matching service providers."
          />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {services.map((item) => (
              <article
                className="overflow-hidden rounded-lg border border-line bg-white"
                key={item.name}
              >
                <img className="aspect-[4/3] w-full object-cover" src={item.image} alt={item.alt} />
                <div className="p-5">
                  <h3 className="text-2xl font-black">{item.name}</h3>
                  <p className="mt-3 text-lg text-muted">{item.copy}</p>
                  <a
                    className="mt-5 inline-flex font-black text-leaf underline-offset-4 hover:underline"
                    href={buildWhatsAppUrl(
                      `Hi Pinglo, I need a verified ${item.value}. Please help me create a lead.`
                    )}
                  >
                    Ask for {item.value}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="bg-aqua px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <SectionHeading eyebrow="How it works" title="A simple WhatsApp-first lead flow." />
          <div className="grid gap-5 lg:grid-cols-3">
            {steps.map((step) => (
              <article className="rounded-lg border border-leaf/30 bg-white p-7" key={step.number}>
                <span className="mb-6 inline-flex font-black text-coral">{step.number}</span>
                <h3 className="text-2xl font-black">{step.title}</h3>
                <p className="mt-3 text-lg text-muted">{step.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="vendors"
          className="grid items-center gap-9 bg-white px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-20 lg:py-24"
        >
          <img
            className="min-h-80 w-full rounded-lg object-cover lg:min-h-[420px]"
            src="https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=1200&q=80"
            alt="Service provider shaking hands with a customer"
          />
          <div>
            <p className="mb-4 text-sm font-black uppercase text-coral">For service providers</p>
            <h2 className="text-4xl font-black leading-tight sm:text-5xl">
              Get verified leads from people already asking for your service.
            </h2>
            <p className="mt-5 text-lg text-muted">
              Join Pinglo as a verified vendor and receive qualified WhatsApp
              leads for your category and service area.
            </p>
            <ul className="my-7 list-disc space-y-3 pl-5 text-lg text-muted">
              <li>Lead category and location captured first.</li>
              <li>Customer intent checked before transfer.</li>
              <li>
                Plans for painters, plumbers, AC repair, electricians, and local
                service teams.
              </li>
            </ul>
            <ButtonLink href={vendorUrl}>Join as verified vendor</ButtonLink>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-4 bg-ink px-5 py-8 text-white sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-20">
        <span className="font-black">Pinglo</span>
        <a className="underline-offset-4 hover:underline" href={defaultLeadUrl}>
          Connect on WhatsApp
        </a>
      </footer>
    </div>
  );
}

function Header({ leadUrl }) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-5 bg-ink/80 px-5 py-4 text-white backdrop-blur-md sm:px-8 lg:px-20">
      <a className="flex items-center gap-3 font-black no-underline" href="#top" aria-label="Pinglo home">
        <img className="h-11 w-auto" src="/pinglo-logo.svg" alt="Pinglo" />
      </a>
      <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Page links">
        <a className="hover:underline" href="#services">
          Services
        </a>
        <a className="hover:underline" href="#how-it-works">
          How it works
        </a>
        <a className="hover:underline" href="#vendors">
          For vendors
        </a>
      </nav>
      <a
        className="rounded-lg bg-leaf px-4 py-3 text-sm font-black text-white hover:bg-leaf-dark"
        href={leadUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Connect on WhatsApp
      </a>
    </header>
  );
}

function SectionHeading({ eyebrow, title, copy }) {
  return (
    <div className="mb-9 max-w-3xl">
      <p className="mb-4 text-sm font-black uppercase text-coral">{eyebrow}</p>
      <h2 className="text-4xl font-black leading-tight sm:text-5xl">{title}</h2>
      {copy ? <p className="mt-4 text-lg text-muted">{copy}</p> : null}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="grid gap-2 font-black">
      {label}
      {children}
    </label>
  );
}

function ButtonLink({ children, href, variant = "green" }) {
  const classes =
    variant === "light"
      ? "inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-5 py-3 font-black text-ink"
      : "inline-flex min-h-12 items-center justify-center rounded-lg bg-leaf px-5 py-3 font-black text-white hover:bg-leaf-dark";

  return (
    <a
      className={classes}
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export default App;
