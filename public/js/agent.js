const AGENT_WHATSAPP = "2348164135836";
const agentForm = document.getElementById("agentForm");
const agentAlert = document.getElementById("agentAlert");

function showAgentAlert(type, message) {
  if (!agentAlert) return;
  agentAlert.className = `alert alert-${type} show`;
  agentAlert.textContent = message;
  if (type === "success") {
    setTimeout(() => {
      agentAlert.className = "alert";
      agentAlert.textContent = "";
    }, 4000);
  }
}

function validatePhone(phone) {
  return /^0[789]\d{9}$/.test(phone);
}

function buildAgentMessage(values) {
  return [
    "Sauki Data Links - New Agent Application",
    `Name: ${values.name}`,
    `Phone: ${values.phone}`,
    `Email: ${values.email}`,
    `Business Type: ${values.businessType}`,
    `Average Daily Sales: ${values.dailySales}GB`,
    values.handle ? `Business Handle: ${values.handle}` : null,
    "Statement of Interest:",
    values.interest,
  ]
    .filter(Boolean)
    .join("\n");
}

if (agentForm) {
  agentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(agentForm);
    const values = Object.fromEntries(formData.entries());

    values.name = (values.name || "").trim();
    values.phone = (values.phone || "").trim();
    values.email = (values.email || "").trim();
    values.businessType = values.businessType || "";
    values.dailySales = (values.dailySales || "").trim();
    values.handle = (values.handle || "").trim();
    values.interest = (values.interest || "").trim();

    if (!values.name) {
      showAgentAlert("danger", "Please provide your full name.");
      return;
    }

    if (!validatePhone(values.phone)) {
      showAgentAlert("danger", "Enter a valid Nigerian phone number starting with 07, 08, or 09.");
      return;
    }

    if (!values.email) {
      showAgentAlert("danger", "Kindly include a valid email address.");
      return;
    }

    if (!values.businessType) {
      showAgentAlert("danger", "Select your business type to continue.");
      return;
    }

    if (!values.dailySales) {
      showAgentAlert("danger", "Share your average daily sales volume.");
      return;
    }

    if (!values.interest) {
      showAgentAlert("danger", "Tell us more about your goals in the statement of interest section.");
      return;
    }

    showAgentAlert("success", "Opening WhatsApp to submit your application...");

    const whatsappMessage = encodeURIComponent(buildAgentMessage(values));
    const whatsappUrl = `https://wa.me/${AGENT_WHATSAPP}?text=${whatsappMessage}`;

    setTimeout(() => {
      window.location.href = whatsappUrl;
    }, 600);
  });
}

