const CONTACT_WHATSAPP = "2348164135836";
const contactForm = document.getElementById("contactForm");
const contactAlert = document.getElementById("contactAlert");

function showContactAlert(type, message) {
  if (!contactAlert) return;
  contactAlert.className = `alert alert-${type} show`;
  contactAlert.textContent = message;
  if (type === "success") {
    setTimeout(() => {
      contactAlert.className = "alert";
      contactAlert.textContent = "";
    }, 3500);
  }
}

function isValidPhone(phone) {
  return /^0[789]\d{9}$/.test(phone);
}

function buildContactMessage(values) {
  return [
    "Sauki Data Links - Support Ticket",
    `Name: ${values.name}`,
    `Phone: ${values.phone}`,
    `Topic: ${values.topic}`,
    "Message:",
    values.message,
  ].join("\n");
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(contactForm);
    const values = Object.fromEntries(data.entries());

    values.name = (values.name || "").trim();
    values.phone = (values.phone || "").trim();
    values.topic = values.topic || "General";
    values.message = (values.message || "").trim();

    if (!values.name) {
      showContactAlert("danger", "Please let us know who we are speaking with.");
      return;
    }

    if (!isValidPhone(values.phone)) {
      showContactAlert("danger", "Enter an 11-digit Nigerian number starting with 07, 08, or 09.");
      return;
    }

    if (!values.message) {
      showContactAlert("danger", "Include a short message so we can support you quickly.");
      return;
    }

    showContactAlert("success", "Opening WhatsApp to continue the conversation...");

    const whatsappText = encodeURIComponent(buildContactMessage(values));
    const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP}?text=${whatsappText}`;

    setTimeout(() => {
      window.location.href = whatsappUrl;
    }, 500);
  });
}

