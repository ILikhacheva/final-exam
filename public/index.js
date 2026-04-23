let selectedCustomerId = null;

async function loadCustomers() {
  const container = document.getElementById("customer-list");

  try {
    const res = await fetch("/api/persons");

    if (!res.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await res.json();

    // Clear placeholder
    container.innerHTML = "";

    if (data.length === 0) {
      container.innerHTML = "<p>No customers found.</p>";
      return;
    }

    // Create simple list
    data.forEach((person) => {
      const div = document.createElement("div");
      div.className = "customer-card";

      div.innerHTML = `
        <strong>${person.first_name} ${person.last_name}</strong><br>
        Email: ${person.email}<br>
        Phone: ${person.phone || "-"}
      `;

      div.addEventListener("click", () => {
        selectCustomer(person);
      });

      container.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = "<p style='color:red;'>Error loading data</p>";
  }
}

function selectCustomer(person) {
  selectedCustomerId = person.id;
  document.getElementById("customer-name").value = person.first_name;
  document.getElementById("customer-last-name").value = person.last_name;
  document.getElementById("customer-email").value = person.email;
  document.getElementById("customer-phone").value = person.phone || "";
  document.getElementById("customer-birthdate").value = person.birth_date
    ? person.birth_date.split("T")[0]
    : "";
  document.querySelector("button[type='submit']").textContent =
    "Update Customer";
  document.getElementById("delete-btn").style.display = "block";
}

async function deleteCustomer() {
  if (!selectedCustomerId) return;
  const res = await fetch(`/api/persons/${selectedCustomerId}`, {
    method: "DELETE",
  });
  if (res.ok) {
    selectedCustomerId = null;
    document.getElementById("customer-management-form").reset();
    document.querySelector("button[type='submit']").textContent =
      "Add Customer";
    document.getElementById("delete-btn").style.display = "none";
    loadCustomers();
  }
}

async function addCustomer(event) {
  event.preventDefault();
  const firstName = document.getElementById("customer-name").value.trim();
  const lastName = document.getElementById("customer-last-name").value.trim();
  const email = document.getElementById("customer-email").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const birthDate = document.getElementById("customer-birthdate").value;

  if (!firstName || !lastName || !email) {
    alert("First name, last name, and email are required.");
    return;
  }
  const url = selectedCustomerId
    ? `/api/persons/${selectedCustomerId}`
    : "/api/persons";
  const method = selectedCustomerId ? "PUT" : "POST";

  const res = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      birth_date: birthDate,
    }),
  });
  if (res.ok) {
    selectedCustomerId = null;
    document.getElementById("customer-management-form").reset();
    document.querySelector("button[type='submit']").textContent =
      "Add Customer";
    loadCustomers();
    document.getElementById("delete-btn").style.display = "none";
  }
}
document
  .getElementById("customer-management-form")
  .addEventListener("submit", addCustomer);

document.getElementById("delete-btn").addEventListener("click", deleteCustomer);
// Run on page load
loadCustomers();
