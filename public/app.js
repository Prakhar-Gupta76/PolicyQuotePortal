const BACKEND_URL = "http://localhost:4001/api/policy-applications";

const form = document.querySelector("#quote-form");
const button = document.querySelector("#submit-button");
const responseView = document.querySelector("#response-view");
const quoteStatus = document.querySelector("#quote-status");
const quotePremium = document.querySelector("#quote-premium");
const quoteRisk = document.querySelector("#quote-risk");

function setSummary(payload) {
  quoteStatus.textContent = payload.status || "Unknown";
  quoteRisk.textContent = payload.risk_assessment?.risk_tier || "Pending";

  if (payload.pricing?.monthly_premium) {
    quotePremium.textContent = `${payload.pricing.currency} ${payload.pricing.monthly_premium}`;
  } else {
    quotePremium.textContent = "Pending";
  }
}

function formPayload() {
  const data = new FormData(form);

  return {
    applicant_name: data.get("applicant_name"),
    age: Number(data.get("age")),
    annual_income: Number(data.get("annual_income")),
    coverage_type: data.get("coverage_type"),
    sum_insured: Number(data.get("sum_insured")),
    deductible: Number(data.get("deductible")),
    pre_existing_conditions: data.get("pre_existing_conditions"),
    smoker: data.get("smoker") === "on"
  };
}

async function submitQuote(event) {
  event.preventDefault();
  button.disabled = true;
  button.textContent = "Generating...";
  quoteStatus.textContent = "Submitting";
  quotePremium.textContent = "Pending";
  quoteRisk.textContent = "Pending";
  responseView.classList.remove("error");
  responseView.textContent = "{}";

  try {
    const requestData = formPayload();
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestData)
    });

    const payload = await response.json();
    responseView.textContent = JSON.stringify(payload, null, 2);
    setSummary(payload);

    if (!response.ok) {
      responseView.classList.add("error");
    }
  } catch (error) {
    const payload = {
      status: "frontend_error",
      message: error.message
    };

    quoteStatus.textContent = "Error";
    responseView.classList.add("error");
    responseView.textContent = JSON.stringify(payload, null, 2);
  } finally {
    button.disabled = false;
    button.textContent = "Generate quote";
  }
}

form.addEventListener("submit", submitQuote);
