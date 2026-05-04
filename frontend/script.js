const whatsappNumber = "919999999999";

const defaultLeadMessage =
  "Hi Ajvyn, I need a verified service provider. Please help me create a lead.";

const vendorMessage =
  "Hi Ajvyn, I want to join as a verified vendor and receive qualified leads.";

function buildWhatsAppUrl(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function updateWhatsAppLinks() {
  document.querySelectorAll(".js-whatsapp-link").forEach((link) => {
    link.href = buildWhatsAppUrl(defaultLeadMessage);
  });

  document.querySelectorAll(".js-vendor-whatsapp-link").forEach((link) => {
    link.href = buildWhatsAppUrl(vendorMessage);
  });
}

function buildLeadMessage() {
  const service = document.getElementById("serviceSelect").value;
  const location = document.getElementById("locationInput").value.trim();
  const urgency = document.getElementById("urgencySelect").value;

  const locationText = location || "my area";

  return [
    "Hi Ajvyn, I need a verified service provider.",
    `Service: ${service}`,
    `Location: ${locationText}`,
    `Urgency: ${urgency}`,
    "Please connect me with the right vendor."
  ].join("\n");
}

function setupLeadForm() {
  const form = document.getElementById("leadForm");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.open(buildWhatsAppUrl(buildLeadMessage()), "_blank", "noopener");
  });
}

updateWhatsAppLinks();
setupLeadForm();
