async function loadEsimOptions() {
  const [phones, plans] = await Promise.all([
    fetch("/api/phones").then((r) => r.json()),
    fetch("/api/plans").then((r) => r.json()),
  ]);
  const phoneSelect = document.getElementById("esim-phone-select");
  for (const phone of phones.filter((p) => p.esimCapable)) {
    phoneSelect.add(new Option(`${phone.name} ${phone.storageGb}GB`, phone.sku));
  }
  const planSelect = document.getElementById("esim-plan-select");
  for (const plan of plans) {
    planSelect.add(new Option(plan.name, plan.id));
  }
}

document.getElementById("esim-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const result = document.getElementById("esim-result");
  const response = await fetch("/api/esim/activations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerId: "web-customer",
      sku: form.get("sku"),
      planId: form.get("planId"),
    }),
  });
  const body = await response.json();
  result.textContent = response.ok
    ? `Activation ${body.id} is ${body.status}. Code: ${body.activationCode}`
    : `Could not activate eSIM: ${body.error}`;
});

loadEsimOptions();
