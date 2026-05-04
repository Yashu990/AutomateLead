import React, { useEffect, useMemo, useState } from "react";

const whatsappNumber = "917819036687";

const serviceOptions = [
  "Plumber",
  "Electrician",
  "Carpenter",
  "Painter",
  "AC Technician",
  "Refrigerator Repair Technician",
  "Washing Machine Technician",
  "RO/Water Purifier Technician",
  "Geyser Technician",
  "Mason / Tile Worker",
  "Waterproofing Worker",
  "False Ceiling Worker",
  "Modular Kitchen Installer",
  "Furniture Assembler",
  "TV Installation Technician",
  "Curtain Rod Installer",
  "Shelf Installer",
  "Cleaner (Home Cleaning)",
  "Sofa/Carpet Cleaner",
  "Pest Control Worker",
  "Gardener",
  "Water Tank Cleaner",
  "Packers & Movers",
  "CCTV Technician",
  "Solar Panel Technician",
  "Maid / House Help",
  "Cook / Chef",
  "Babysitter / Nanny",
  "Elder Care Assistant",
  "Laundry / Ironing Worker",
];

const serviceGroups = [
  {
    title: "Repair and maintenance",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
    alt: "Repair technician working with tools",
    items: [
      "Plumber",
      "Electrician",
      "Carpenter",
      "Painter",
      "AC Technician",
      "Refrigerator Repair Technician",
      "Washing Machine Technician",
      "RO/Water Purifier Technician",
      "Geyser Technician",
    ],
  },
  {
    title: "Home improvement",
    image:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern home interior with renovation finish",
    items: [
      "Mason / Tile Worker",
      "Waterproofing Worker",
      "False Ceiling Worker",
      "Modular Kitchen Installer",
      "Furniture Assembler",
      "TV Installation Technician",
      "Curtain Rod Installer",
      "Shelf Installer",
    ],
  },
  {
    title: "Cleaning and field services",
    image:
      "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=1200&q=80",
    alt: "Cleaner working inside a bright home",
    items: [
      "Cleaner (Home Cleaning)",
      "Sofa/Carpet Cleaner",
      "Pest Control Worker",
      "Gardener",
      "Water Tank Cleaner",
      "Packers & Movers",
      "CCTV Technician",
      "Solar Panel Technician",
    ],
  },
  {
    title: "Home help",
    image:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80",
    alt: "Cook preparing food in a home kitchen",
    items: [
      "Maid / House Help",
      "Cook / Chef",
      "Babysitter / Nanny",
      "Elder Care Assistant",
      "Laundry / Ironing Worker",
    ],
  },
];

const featuredServices = [
  {
    name: "Plumber",
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
    alt: "Plumber fixing a kitchen sink",
  },
  {
    name: "Painter",
    image:
      "https://images.unsplash.com/photo-1581092175957-8421a5a0d6a0?auto=format&fit=crop&w=900&q=80",
    alt: "Painter using a roller on an interior wall",
  },
  {
    name: "Electrician",
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80",
    alt: "Electrician working on an electrical panel",
  },
  {
    name: "AC Technician",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
    alt: "Technician repairing equipment with tools",
  },
];

const serviceImages = {
  Plumber:
    "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80",
  Electrician:
    "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=700&q=80",
  Carpenter:
    "https://images.unsplash.com/photo-1601058268499-e52658b8bb88?auto=format&fit=crop&w=700&q=80",
  Painter:
    "https://images.unsplash.com/photo-1581092175957-8421a5a0d6a0?auto=format&fit=crop&w=700&q=80",
  "AC Technician":
    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=700&q=80",
  "Cleaner (Home Cleaning)":
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=700&q=80",
  "Sofa/Carpet Cleaner":
    "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=700&q=80",
  "Pest Control Worker":
    "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?auto=format&fit=crop&w=700&q=80",
  Gardener:
    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80",
  "Packers & Movers":
    "https://images.unsplash.com/photo-1600518464441-9306b56309d5?auto=format&fit=crop&w=700&q=80",
  "CCTV Technician":
    "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=700&q=80",
  "Solar Panel Technician":
    "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=700&q=80",
  "Maid / House Help":
    "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=700&q=80",
  "Cook / Chef":
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=80",
  "Babysitter / Nanny":
    "https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&w=700&q=80",
  "Elder Care Assistant":
    "https://images.unsplash.com/photo-1576765608622-067973a79f53?auto=format&fit=crop&w=700&q=80",
  "Laundry / Ironing Worker":
    "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=700&q=80",
};

const steps = [
  {
    number: "01",
    title: "User sends a WhatsApp message",
    copy: "They share the service, city, urgency, and photos or notes.",
  },
  {
    number: "02",
    title: "Pinglo qualifies the lead",
    copy: "The AI checks category, location, urgency, and contact readiness.",
  },
  {
    number: "03",
    title: "Vendor receives the lead",
    copy: "A matching verified provider gets the customer requirement.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "INR 999",
    note: "for early vendors",
    features: ["Verified profile", "Limited monthly leads", "WhatsApp lead delivery"],
  },
  {
    name: "Growth",
    price: "INR 2,999",
    note: "per month",
    featured: true,
    features: ["More verified leads", "Priority category matching", "City and area targeting", "Lead summary on WhatsApp"],
  },
  {
    name: "Partner",
    price: "Custom",
    note: "for teams and agencies",
    features: ["Multiple service categories", "Dedicated onboarding", "Custom lead routing"],
  },
];

const heroSlides = [
  {
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1800&q=80",
    alt: "AC technician repairing home equipment",
    title: "AC repair at home.",
    copy: "Tell Pinglo. Get matched.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1800&q=80",
    alt: "Plumber fixing a kitchen sink",
    title: "Plumber fixing sink.",
    copy: "One WhatsApp message.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1581092175957-8421a5a0d6a0?auto=format&fit=crop&w=1800&q=80",
    alt: "Painter using a roller on an interior wall",
    title: "Painter at work.",
    copy: "Share area and urgency.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1800&q=80",
    alt: "Home cleaning professional working by a window",
    title: "Cleaning service today.",
    copy: "No app download.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1800&q=80",
    alt: "Electrician working on an electrical panel",
    title: "Electrician nearby.",
    copy: "Pinglo routes the lead.",
  },
];

function getInitialPage() {
  return window.location.hash.replace("#/", "").split("?")[0] || "home";
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function PingloApp() {
  const [page, setPage] = useState(getInitialPage);

  useEffect(() => {
    function syncPage() {
      setPage(getInitialPage());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    window.addEventListener("hashchange", syncPage);
    return () => window.removeEventListener("hashchange", syncPage);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [page]);

  const leadUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        "Hi Pinglo! 🌟"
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

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header leadUrl={leadUrl} page={page} />
      <main>
        {page === "services" ? <ServicesPage /> : null}
        {page === "pricing" ? <PricingPage vendorUrl={vendorUrl} /> : null}
        {page === "vendors" ? <VendorsPage vendorUrl={vendorUrl} /> : null}
        {!["services", "pricing", "vendors"].includes(page) ? (
          <HomePage leadUrl={leadUrl} vendorUrl={vendorUrl} />
        ) : null}
      </main>
      <Footer leadUrl={leadUrl} />
    </div>
  );
}

function HomePage({ leadUrl, vendorUrl }) {
  return (
    <>
      <Hero leadUrl={leadUrl} />
      <section className="flex flex-col gap-4 bg-sun px-5 py-6 text-ink sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-20">
        <div className="flex flex-wrap gap-3">
          <strong>Need help today?</strong>
          <span>Tell Pinglo what you need. We route it to a matching verified vendor.</span>
        </div>
        <a className="font-black underline-offset-4 hover:underline" href={leadUrl}>
          Start WhatsApp chat
        </a>
      </section>
      <LeadBuilder />
      <TrustBand />
      <FeaturedServices />
      <WhyPinglo />
      <HowItWorks />
      <CustomerJourney leadUrl={leadUrl} />
      <VendorBand vendorUrl={vendorUrl} />
    </>
  );
}

function Hero({ leadUrl }) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  function moveSlide(direction) {
    setActiveSlide((current) => {
      const next = current + direction;
      if (next < 0) return heroSlides.length - 1;
      return next % heroSlides.length;
    });
  }

  const slide = heroSlides[activeSlide];

  return (
    <section className="relative grid min-h-[92vh] items-center overflow-hidden px-5 pb-24 pt-36 text-white sm:px-8 lg:px-20">
      {heroSlides.map((item, index) => (
        <img
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            activeSlide === index ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          src={item.image}
          alt={item.alt}
          key={item.title}
        />
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,13,12,0.78),rgba(9,13,12,0.34),rgba(9,13,12,0.08))]" />
      <div className="relative max-w-4xl reveal">
        <p className="mb-5 text-sm font-black uppercase tracking-wider text-sun">Verified service help on WhatsApp</p>
        <h1 className="max-w-4xl text-6xl font-black leading-[1.15] sm:text-7xl lg:text-8xl">{slide.title}</h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed text-white/95">{slide.copy}</p>
        <div className="mt-12 flex flex-wrap gap-4">
          <ButtonLink href={leadUrl}>Connect with us on WhatsApp</ButtonLink>
          <ButtonLink href="#/services" variant="light">
            View all services
          </ButtonLink>
        </div>
      </div>
      <div className="absolute bottom-8 left-5 right-5 z-[1] flex items-center justify-between gap-4 sm:left-8 sm:right-8 lg:left-20 lg:right-20">
        <div className="flex gap-2">
          {heroSlides.map((item, index) => (
            <button
              className={`h-2.5 rounded-full transition-all ${
                activeSlide === index ? "w-10 bg-sun" : "w-2.5 bg-white/55"
              }`}
              aria-label={`Show ${item.title}`}
              onClick={() => setActiveSlide(index)}
              type="button"
              key={item.title}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function LeadBuilder() {
  const [service, setService] = useState("Plumber");
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState("Today");

  const leadMessage = useMemo(() => {
    const locationText = location.trim() || "my area";
    return [
      "Hi Pinglo! 🌟",
      `I need: ${service}`,
      `Location: ${locationText}`,
      `Urgency: ${urgency}`,
    ].join("\n");
  }, [location, service, urgency]);

  function handleLeadSubmit(event) {
    event.preventDefault();
    window.open(buildWhatsAppUrl(leadMessage), "_blank", "noopener");
  }

  return (
    <section className="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
      <SectionHeading
        eyebrow="Smart lead message"
        title="Open WhatsApp with the right details already written."
        copy="Choose a service and add your city. Pinglo will ask anything missing inside WhatsApp."
      />
      <form
        className="reveal grid gap-4 rounded-lg border border-line bg-white p-6 shadow-soft-md lg:grid-cols-4 lg:items-end transition-all"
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
        <button className="btn-transition min-h-12 rounded-lg bg-leaf px-6 py-3 font-black text-white shadow-soft hover:bg-leaf-dark hover:shadow-soft-lg">
          Continue on WhatsApp
        </button>
      </form>
    </section>
  );
}

function TrustBand() {
  const stats = [
    ["30+", "service categories"],
    ["WhatsApp", "no app download"],
    ["AI-led", "lead qualification"],
    ["Vendor", "matching flow"],
  ];

  return (
    <section className="bg-white px-5 py-12 sm:px-8 lg:px-20">
      <div className="grid gap-5 md:grid-cols-4">
        {stats.map(([value, label], index) => (
          <div
            className="reveal card-hover rounded-lg border border-line bg-paper p-6 shadow-soft-md"
            style={{ transitionDelay: `${index * 90}ms` }}
            key={value}
          >
            <p className="text-3xl font-black text-leaf">{value}</p>
            <p className="mt-3 text-sm text-muted font-medium">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturedServices() {
  return (
    <section className="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
      <SectionHeading
        eyebrow="Popular services"
        title="One chat for everyday local work."
        copy="Pinglo collects the requirement and sends verified leads to matching service providers."
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {featuredServices.map((item, index) => (
          <article
            className="reveal card-hover overflow-hidden rounded-lg border border-line bg-white shadow-soft-md"
            style={{ transitionDelay: `${index * 100}ms` }}
            key={item.name}
          >
            <img className="aspect-[4/3] w-full object-cover" src={item.image} alt={item.alt} />
            <div className="p-6">
              <h3 className="text-2xl font-black">{item.name}</h3>
              <a
                className="mt-4 inline-flex font-black text-leaf underline-offset-4 hover:underline transition-colors hover:text-leaf-dark"
                href={buildWhatsAppUrl(`Hi Pinglo, I need a verified ${item.name}.`)}
              >
                Ask for {item.name}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function WhyPinglo() {
  const points = [
    {
      title: "No app barrier",
      copy: "Customers stay inside WhatsApp. That means less drop-off and faster replies.",
    },
    {
      title: "Cleaner leads",
      copy: "Pinglo asks for service, area, urgency, and important notes before routing.",
    },
    {
      title: "Vendor-ready intent",
      copy: "Providers receive a customer who already explained what they need.",
    },
  ];

  return (
    <section className="grid items-center gap-10 bg-white px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1fr] lg:px-20 lg:py-24">
      <div className="reveal">
        <p className="mb-4 text-sm font-black uppercase text-coral">Why Pinglo</p>
        <h2 className="text-4xl font-black leading-tight sm:text-5xl">
          Built around the way people already ask for help.
        </h2>
        <p className="mt-5 text-lg text-muted">
          Most local service leads begin as a simple message. Pinglo keeps that behavior and adds structure, qualification, and vendor matching behind it.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {points.map((point, index) => (
          <article
            className="reveal card-hover rounded-lg border border-line bg-paper p-6 shadow-soft-md"
            style={{ transitionDelay: `${index * 120}ms` }}
            key={point.title}
          >
            <h3 className="text-xl font-black">{point.title}</h3>
            <p className="mt-3 text-base text-muted">{point.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ServicesPage() {
  return (
    <PageShell
      eyebrow="Services"
      title="All services Pinglo can route to verified vendors."
      copy="Users ask on WhatsApp. Pinglo qualifies the need and sends the lead to a matching service provider."
    >
      <div className="grid gap-8">
        {serviceGroups.map((group) => (
          <section className="overflow-hidden rounded-lg border border-line bg-white shadow-soft" key={group.title}>
            <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
              <div className="relative min-h-64">
                <img className="absolute inset-0 h-full w-full object-cover" src={group.image} alt={group.alt} />
                <div className="absolute inset-0 bg-ink/35" />
                <h2 className="absolute bottom-6 left-6 right-6 text-3xl font-black leading-tight text-white">
                  {group.title}
                </h2>
              </div>
              <div className="grid gap-3 p-5 sm:grid-cols-2">
              {group.items.map((item) => (
                <ServiceTile item={item} key={item} />
              ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </PageShell>
  );
}

function ServiceTile({ item }) {
  const image =
    serviceImages[item] ||
    "https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?auto=format&fit=crop&w=700&q=80";

  return (
    <a
      className="group card-hover grid grid-cols-[76px_1fr] items-center gap-4 rounded-lg border border-line bg-paper p-4 shadow-soft-md hover:border-leaf hover:bg-white hover:shadow-soft-lg"
      href={buildWhatsAppUrl(`Hi Pinglo, I need a verified ${item}.`)}
    >
      <img className="h-20 w-20 rounded-lg object-cover" src={image} alt={item} />
      <span className="font-black transition-colors group-hover:text-leaf">{item}</span>
    </a>
  );
}

function PricingPage({ vendorUrl }) {
  return (
    <PageShell
      eyebrow="Pricing"
      title="Plans for service providers who want verified leads."
      copy="Start simple. Upgrade when you want more lead volume, more categories, or area targeting."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <article
            className={`reveal card-hover rounded-lg border p-8 shadow-soft-md transition-all ${
              plan.featured ? "border-leaf bg-aqua shadow-soft-lg" : "border-line bg-white hover:shadow-soft-lg"
            }`}
            key={plan.name}
          >
            <h2 className="text-2xl font-black">{plan.name}</h2>
            <p className="mt-6 text-4xl font-black text-leaf">{plan.price}</p>
            <p className="mt-2 text-sm text-muted">{plan.note}</p>
            <ul className="my-8 space-y-3 text-muted">
              {plan.features.map((feature) => (
                <li key={feature} className="text-sm">✓ {feature}</li>
              ))}
            </ul>
            <ButtonLink href={vendorUrl}>Ask for this plan</ButtonLink>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function VendorsPage({ vendorUrl }) {
  const vendorBenefits = [
    {
      title: "Quality leads",
      description: "Customers already know what they need. No tire-kickers or curiosity inquiries.",
    },
    {
      title: "Your service area",
      description: "Set your geographic coverage. Only receive leads from cities and areas you serve.",
    },
    {
      title: "Multiple categories",
      description: "Offer plumbing, electrical, carpentry, painting, and any service combination.",
    },
    {
      title: "Fast follow-up",
      description: "Leads arrive on WhatsApp. Reply instantly while customer intent is highest.",
    },
    {
      title: "Transparent pricing",
      description: "No hidden fees. Choose a plan that matches your lead volume and growth.",
    },
    {
      title: "AI qualification",
      description: "Every lead is pre-qualified for urgency, budget, and genuine intent.",
    },
  ];

  const vendorReasons = [
    "Lead category and location captured first.",
    "Customer intent checked before transfer.",
    "WhatsApp-first delivery for faster follow-up.",
    "Plans for individual workers, companies, and agencies.",
    "Dedicated support to help you succeed.",
    "Flexible service area and category selection.",
  ];

  return (
    <PageShell
      eyebrow="For vendors"
      title="Get qualified leads from customers already asking for your service."
      copy="Join as a verified service provider and scale your business on WhatsApp. No app, no complexity."
    >
      {/* Hero Section */}
      <section className="px-5 py-8 sm:px-8 lg:px-20 lg:py-12">
        <div className="reveal grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-5xl font-black leading-[1.1]">Why join Pinglo as a vendor?</h2>
            <p className="mt-6 text-lg text-muted leading-relaxed">
              Stop chasing leads. Start receiving qualified customers on the channel they already use every day.
            </p>
            <ul className="my-10 space-y-4">
              {vendorReasons.map((reason, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-leaf text-sm font-black text-white">✓</span>
                  <span className="text-base font-medium text-ink">{reason}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href={vendorUrl}>Apply as verified vendor</ButtonLink>
          </div>
          <img
            className="reveal min-h-96 w-full rounded-lg object-cover shadow-soft-lg lg:min-h-[500px]"
            src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80"
            alt="Service provider shaking hands with a customer"
          />
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="bg-paper px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
        <div className="reveal mb-14 max-w-3xl">
          <p className="mb-4 text-sm font-black uppercase tracking-wider text-coral">vendor benefits</p>
          <h2 className="text-5xl font-black leading-[1.1]">Build your service business on WhatsApp</h2>
          <p className="mt-5 text-lg text-muted">Everything you need to grow your service business and reach qualified customers.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vendorBenefits.map((benefit, index) => (
            <article
              className="reveal card-hover rounded-lg border border-line bg-white p-8 shadow-soft-md"
              style={{ transitionDelay: `${index * 80}ms` }}
              key={benefit.title}
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-aqua">
                <span className="text-xl font-black text-leaf">{index + 1}</span>
              </div>
              <h3 className="text-xl font-black">{benefit.title}</h3>
              <p className="mt-3 text-base text-muted">{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Vendor Workflow Section */}
      <section className="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
        <div className="reveal mb-14 max-w-3xl">
          <p className="mb-4 text-sm font-black uppercase tracking-wider text-coral">vendor workflow</p>
          <h2 className="text-5xl font-black leading-[1.1]">How qualified leads reach you</h2>
          <p className="mt-5 text-lg text-muted">A simple, proven process that gets customers to you instantly.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-4">
          {[
            {
              step: "1",
              title: "Customer asks",
              description: "A customer messages on WhatsApp with a service request.",
            },
            {
              step: "2",
              title: "Pinglo qualifies",
              description: "Our AI checks location, urgency, budget, and genuine intent.",
            },
            {
              step: "3",
              title: "You receive",
              description: "Lead arrives on WhatsApp instantly if you match the criteria.",
            },
            {
              step: "4",
              title: "You follow up",
              description: "Reply directly while customer interest is highest.",
            },
          ].map((item) => (
            <div key={item.step} className="reveal rounded-lg border border-line bg-white p-6 shadow-soft-md card-hover">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-leaf font-black text-white">
                {item.step}
              </div>
              <h3 className="text-lg font-black">{item.title}</h3>
              <p className="mt-3 text-sm text-muted leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-leaf px-5 py-16 text-white sm:px-8 lg:px-20 lg:py-24">
        <div className="mb-14 text-center">
          <p className="mb-4 text-sm font-black uppercase tracking-wider text-white/80">our impact</p>
          <h2 className="text-5xl font-black leading-[1.1]">Trusted by service providers everywhere</h2>
        </div>
        <div className="reveal grid gap-8 md:grid-cols-3">
          {[
            { number: "500+", label: "Verified vendors" },
            { number: "10K+", label: "Leads delivered" },
            { number: "87%", label: "First response rate" },
          ].map((stat) => (
            <div key={stat.number} className="text-center">
              <p className="text-6xl font-black">{stat.number}</p>
              <p className="mt-3 text-lg font-medium text-white/90">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Getting Started Section */}
      <section className="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
        <div className="reveal mb-14">
          <p className="mb-4 text-sm font-black uppercase tracking-wider text-coral">simple onboarding</p>
          <h2 className="max-w-3xl text-5xl font-black leading-[1.1]">Start receiving leads in 3 steps</h2>
          <p className="mt-5 max-w-3xl text-lg text-muted">Get started in minutes. No complex forms or waiting periods.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              step: "1",
              title: "Apply",
              description: "Share your service details, area, and verification info on WhatsApp.",
              icon: "📋",
            },
            {
              step: "2",
              title: "Verify",
              description: "We confirm your credentials and set up your verified profile.",
              icon: "✓",
            },
            {
              step: "3",
              title: "Receive leads",
              description: "Start getting qualified customers on WhatsApp immediately.",
              icon: "🚀",
            },
          ].map((item) => (
            <article key={item.step} className="reveal card-hover rounded-lg border border-line bg-white p-8 shadow-soft-md">
              <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-lg bg-aqua text-4xl">
                {item.icon}
              </div>
              <h3 className="text-2xl font-black">{item.title}</h3>
              <p className="mt-3 text-base text-muted leading-relaxed">{item.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-12 text-center">
          <ButtonLink href={vendorUrl}>Start your vendor profile now</ButtonLink>
        </div>
      </section>

      {/* Final CTA */}
      <section className="reveal mx-5 mb-4 rounded-lg bg-gradient-to-br from-ink to-ink/90 px-8 py-16 text-center text-white sm:mx-8 sm:px-12 sm:py-20 lg:mx-20">
        <h2 className="text-5xl font-black leading-[1.1]">Ready to scale with qualified leads?</h2>
        <p className="mt-6 text-lg text-white/85">
          Join hundreds of verified vendors already transforming their business on Pinglo.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row sm:flex-wrap">
          <ButtonLink href={vendorUrl}>Start earning today</ButtonLink>
          <a
            href="#/pricing"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-white px-8 py-3 font-black text-white transition-all hover:bg-white/10"
          >
            View pricing
          </a>
        </div>
      </section>
    </PageShell>
  );
}

function HowItWorks() {
  return (
    <section className="bg-aqua px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
      <SectionHeading eyebrow="How it works" title="A simple WhatsApp-first lead flow." />
      <div className="grid gap-5 lg:grid-cols-3">
        {steps.map((step, index) => (
          <article
            className="reveal card-hover rounded-lg border border-leaf/30 bg-white p-7 shadow-soft-md"
            style={{ transitionDelay: `${index * 120}ms` }}
            key={step.number}
          >
            <span className="mb-6 inline-flex text-2xl font-black text-leaf">{step.number}</span>
            <h3 className="text-xl font-black">{step.title}</h3>
            <p className="mt-3 text-base text-muted">{step.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function CustomerJourney({ leadUrl }) {
  return (
    <section className="grid items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-20 lg:py-24">
      <div className="reveal overflow-hidden rounded-lg shadow-soft">
        <img
          className="h-full min-h-96 w-full object-cover"
          src="https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?auto=format&fit=crop&w=1400&q=80"
          alt="Customer messaging on a phone at home"
        />
      </div>
      <div className="reveal">
        <p className="mb-4 text-sm font-black uppercase text-coral">Customer flow</p>
        <h2 className="text-4xl font-black leading-tight sm:text-5xl">
          From one message to a matched provider.
        </h2>
        <div className="mb-7 mt-7 grid gap-4">
          {["I need a plumber today", "Pinglo asks city and issue", "Verified vendor receives the lead"].map((item, index) => (
            <div className="rounded-lg border border-line bg-white p-5" key={item}>
              <span className="font-black text-leaf">0{index + 1}</span>
              <p className="mt-2 text-lg font-bold">{item}</p>
            </div>
          ))}
        </div>
        <ButtonLink href={leadUrl}>Start on WhatsApp</ButtonLink>
      </div>
    </section>
  );
}

function VendorBand({ vendorUrl }) {
  return (
    <section className="grid items-center gap-9 bg-white px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-20 lg:py-24">
      <img
        className="reveal min-h-80 w-full rounded-lg object-cover lg:min-h-[420px]"
        src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80"
        alt="Service provider business growth"
      />
      <div className="reveal">
        <p className="mb-4 text-sm font-black uppercase text-coral">For service providers</p>
        <h2 className="text-4xl font-black leading-tight sm:text-5xl">
          Get verified leads from people already asking for your service.
        </h2>
        <p className="mt-5 text-lg text-muted">
          Join Pinglo as a verified vendor and receive qualified WhatsApp leads for your category and service area.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <ButtonLink href={vendorUrl}>Join as verified vendor</ButtonLink>
          <ButtonLink href="#/pricing" variant="outline">
            View pricing
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function PageShell({ eyebrow, title, copy, children }) {
  return (
    <section className="px-5 pb-20 pt-32 sm:px-8 lg:px-20 lg:pb-28 lg:pt-40">
      <SectionHeading eyebrow={eyebrow} title={title} copy={copy} />
      {children}
    </section>
  );
}

function Header({ leadUrl, page }) {
  const nav = [
    ["home", "Home", "#/home"],
    ["services", "Services", "#/services"],
    ["pricing", "Pricing", "#/pricing"],
    ["vendors", "For vendors", "#/vendors"],
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-5 bg-ink/95 px-5 py-4 text-white backdrop-blur-md shadow-soft-md sm:px-8 lg:px-20 transition-all">
      <a className="flex items-center gap-3 font-black no-underline hover:opacity-80 transition-opacity" href="#/home" aria-label="Pinglo home">
        <img className="h-11 w-auto" src="/pinglo-logo-white.svg" alt="Pinglo" />
      </a>
      <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Page links">
        {nav.map(([key, label, href]) => (
          <a className={`transition-colors hover:text-sun ${page === key ? "text-sun font-semibold" : "text-white/75 hover:text-white"}`} href={href} key={key}>
            {label}
          </a>
        ))}
      </nav>
      <a
        className="btn-transition rounded-lg bg-leaf px-5 py-3 text-sm font-black text-white shadow-soft hover:bg-leaf-dark hover:shadow-soft-lg"
        href={leadUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Connect on WhatsApp
      </a>
    </header>
  );
}

function Footer({ leadUrl }) {
  return (
    <footer className="bg-ink px-5 py-16 text-white sm:px-8 lg:px-20">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
        <div>
          <img className="h-12 w-auto rounded-lg bg-white p-1" src="/pinglo-logo.svg" alt="Pinglo" />
          <p className="mt-6 max-w-sm text-base leading-relaxed text-white/70">
            WhatsApp-first verified local service leads for users and service providers.
          </p>
          <a
            className="btn-transition mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-leaf px-6 py-3 font-black text-white shadow-soft hover:bg-leaf-dark hover:shadow-soft-lg"
            href={leadUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Connect on WhatsApp
          </a>
        </div>

        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-white/90">Pages</h3>
          <div className="mt-6 grid gap-4 text-white/70">
            <a className="transition-colors hover:text-sun" href="#/home">Home</a>
            <a className="transition-colors hover:text-sun" href="#/services">Services</a>
            <a className="transition-colors hover:text-sun" href="#/pricing">Pricing</a>
            <a className="transition-colors hover:text-sun" href="#/vendors">For vendors</a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-white/90">Popular</h3>
          <div className="mt-6 grid gap-4 text-white/70">
            <a className="transition-colors hover:text-sun" href={buildWhatsAppUrl("Hi Pinglo, I need a verified Plumber.")}>Plumber</a>
            <a className="transition-colors hover:text-sun" href={buildWhatsAppUrl("Hi Pinglo, I need a verified Electrician.")}>Electrician</a>
            <a className="transition-colors hover:text-sun" href={buildWhatsAppUrl("Hi Pinglo, I need a verified AC Technician.")}>AC Technician</a>
            <a className="transition-colors hover:text-sun" href={buildWhatsAppUrl("Hi Pinglo, I need a verified Maid / House Help.")}>Maid / House Help</a>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-black">For vendors</h3>
          <p className="mt-4 text-white/75">
            Join as a verified provider and receive qualified leads for your service category and area.
          </p>
          <a className="mt-5 inline-flex font-black text-sun underline-offset-4 hover:underline" href="#/pricing">
            View pricing
          </a>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
        <span>Pinglo. Verified local service leads.</span>
        <span>No app download. Start with WhatsApp.</span>
      </div>
    </footer>
  );
}

function SectionHeading({ eyebrow, title, copy }) {
  return (
    <div className="reveal mb-12 max-w-3xl">
      <p className="mb-4 text-sm font-black uppercase tracking-wider text-coral">{eyebrow}</p>
      <h2 className="text-5xl font-black leading-[1.1] sm:text-6xl">{title}</h2>
      {copy ? <p className="mt-5 text-lg leading-relaxed text-muted">{copy}</p> : null}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="grid gap-2.5 font-black">
      <span className="text-sm text-ink">{label}</span>
      {children}
    </label>
  );
}

function ButtonLink({ children, href, variant = "green" }) {
  const variants = {
    green: "bg-leaf hover:bg-leaf-dark text-white shadow-soft hover:shadow-soft-lg",
    light: "bg-white text-ink border border-line hover:border-leaf hover:shadow-soft-md",
    outline: "border border-leaf bg-white text-leaf hover:bg-aqua hover:border-leaf",
  };

  return (
    <a
      className={`btn-transition inline-flex min-h-12 items-center justify-center rounded-lg px-6 py-3 font-black transition-all ${variants[variant]}`}
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export default PingloApp;
