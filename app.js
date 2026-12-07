
"use strict";

/* =================================
   DEPT.AI PROCUREMENT ENGINE
================================= */

const STORAGE_KEY = "deptai_fresh_v1";

const vendors = [
  {
    name: "Aster Office Solutions",
    category: "Office Supplies",
    reliability: 96,
    delivery: "3–5 days",
    payment: "Net 30",
    factor: 0.92
  },
  {
    name: "BluePeak Technologies",
    category: "IT Equipment",
    reliability: 94,
    delivery: "5–7 days",
    payment: "Net 30",
    factor: 0.97
  },
  {
    name: "Crestline Business Store",
    category: "Furniture",
    reliability: 91,
    delivery: "4–6 days",
    payment: "Net 15",
    factor: 0.89
  },
  {
    name: "Nova Industrial Services",
    category: "Services",
    reliability: 88,
    delivery: "7–10 days",
    payment: "Net 30",
    factor: 1.03
  },
  {
    name: "Metro General Suppliers",
    category: "Other",
    reliability: 86,
    delivery: "5–8 days",
    payment: "Advance",
    factor: 0.95
  },
  {
    name: "Orbit Office Mart",
    category: "Office Supplies",
    reliability: 90,
    delivery: "2–4 days",
    payment: "Net 15",
    factor: 0.98
  }
];

let requests = [];

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    requests = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(requests)) requests = [];
  } catch (error) {
    requests = [];
  }

  if (requests.length === 0) {
    requests = [
      {
        id: "PR-1042",
        item: "Developer laptops",
        category: "IT Equipment",
        quantity: 12,
        budget: 900000,
        department: "Engineering",
        vendor: "BluePeak Technologies",
        status: "Needs approval",
        reason: "Budget exceeds ₹250,000",
        date: new Date().toLocaleDateString()
      },
      {
        id: "PR-1043",
        item: "Ergonomic office chairs",
        category: "Furniture",
        quantity: 20,
        budget: 180000,
        department: "Administration",
        vendor: "Crestline Business Store",
        status: "In progress",
        reason: "",
        date: new Date().toLocaleDateString()
      },
      {
        id: "PR-1044",
        item: "Event printing package",
        category: "Services",
        quantity: 1,
        budget: 45000,
        department: "Marketing",
        vendor: "Nova Industrial Services",
        status: "Completed",
        reason: "",
        date: new Date().toLocaleDateString()
      }
    ];
    saveData();
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  } catch (error) {
    console.warn("Local storage unavailable.");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function(char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char];
  });
}

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function getVendor(category) {
  const matching = vendors.filter(v => v.category === category);
  if (!matching.length) return null;

  matching.sort((a, b) => a.factor - b.factor);
  return matching[0];
}

function createRequest(item, category, quantity, budget, department) {
  const vendor = getVendor(category);

  if (!vendor) {
    alert("No supplier available for this category.");
    return;
  }

  const reasons = [];

  if (budget > 250000) {
    reasons.push("Budget exceeds ₹250,000");
  }

  if (vendor.reliability < 90) {
    reasons.push("Supplier reliability below 90%");
  }

  if (category === "Other") {
    reasons.push("Unclassified procurement category");
  }

  const request = {
    id: "PR-" + (1000 + Date.now() % 900000),
    item: item,
    category: category,
    quantity: quantity,
    budget: budget,
    department: department,
    vendor: vendor.name,
    status: reasons.length ? "Needs approval" : "In progress",
    reason: reasons.join(" • "),
    date: new Date().toLocaleDateString()
  };

  requests.unshift(request);
  saveData();
  renderApp();

  if (reasons.length) {
    alert("Request submitted. Human approval is required:\n" + reasons.join("\n"));
  } else {
    alert("Request successfully evaluated!\nSupplier: " + vendor.name);
  }
}

/* =================================
   STATUS DESIGN
================================= */

function statusBadge(status) {
  let className = "status-progress";

  if (status === "Needs approval") className = "status-approval";
  if (status === "Completed") className = "status-completed";
  if (status === "Rejected") className = "status-rejected";

  return '<span class="status ' + className + '">' +
    escapeHTML(status) + '</span>';
}

/* =================================
   REQUEST TABLE
================================= */

function requestTable(data) {
  if (!data.length) {
    return '<div class="empty-state"><strong>No requests yet</strong>Create your first procurement request.</div>';
  }

  let html = `
    <table>
      <thead>
        <tr>
          <th>REQUEST</th>
          <th>DEPARTMENT</th>
          <th>BUDGET</th>
          <th>STATUS</th>
          <th>ACTION</th>
        </tr>
      </thead>
      <tbody>
  `;

  data.forEach(r => {
    html += `
      <tr>
        <td>
          <strong>${escapeHTML(r.item)}</strong><br>
          <small>${escapeHTML(r.id)}</small>
        </td>
        <td>${escapeHTML(r.department)}</td>
        <td>${money(r.budget)}</td>
        <td>${statusBadge(r.status)}</td>
        <td>
          ${r.status === "In progress"
            ? `<button class="secondary-btn" data-action="complete" data-id="${escapeHTML(r.id)}">Complete</button>`
            : r.status === "Completed"
            ? `<button class="secondary-btn" data-action="po" data-id="${escapeHTML(r.id)}">View PO</button>`
            : "—"}
        </td>
      </tr>
    `;
  });

  html += "</tbody></table>";
  return html;
}

/* =================================
   DASHBOARD
================================= */

function renderDashboard() {
  document.getElementById("totalCount").textContent = requests.length;

  document.getElementById("progressCount").textContent =
    requests.filter(r => r.status === "In progress").length;

  document.getElementById("approvalCount").textContent =
    requests.filter(r => r.status === "Needs approval").length;

  document.getElementById("completedCount").textContent =
    requests.filter(r => r.status === "Completed").length;

  document.getElementById("recentRequests").innerHTML =
    requestTable(requests.slice(0, 5));
}

/* =================================
   REQUEST PAGE
================================= */

function renderRequests() {
  document.getElementById("allRequests").innerHTML =
    requestTable(requests);
}

/* =================================
   VENDOR PAGE
================================= */

function renderVendors() {
  const container = document.getElementById("vendorList");

  container.innerHTML = vendors.map(v => `
    <div class="vendor-card">
      <div class="vendor-top">
        <div class="vendor-icon">${escapeHTML(v.name.charAt(0))}</div>
        <div>
          <h3>${escapeHTML(v.name)}</h3>
          <p>${escapeHTML(v.category)}</p>
        </div>
      </div>

      <div class="vendor-meta">
        <span>Reliability <strong>${v.reliability}%</strong></span>
        <span>${escapeHTML(v.delivery)}</span>
        <span>${escapeHTML(v.payment)}</span>
      </div>
    </div>
  `).join("");
}

/* =================================
   APPROVAL PAGE
================================= */

function renderApprovals() {
  const container = document.getElementById("approvalList");

  const pending = requests.filter(
    r => r.status === "Needs approval"
  );

  if (!pending.length) {
    container.innerHTML = `
      <div class="empty-state">
        <strong>All clear!</strong>
        No procurement requests need approval.
      </div>
    `;
    return;
  }

  container.innerHTML = pending.map(r => `
    <div class="approval-card">
      <h3>${escapeHTML(r.item)}</h3>

      <p>
        Request: ${escapeHTML(r.id)}<br>
        Department: ${escapeHTML(r.department)}<br>
        Quantity: ${r.quantity}<br>
        Budget: ${money(r.budget)}<br>
        Suggested supplier: ${escapeHTML(r.vendor)}
      </p>

      <div class="reason">
        ⚠ ${escapeHTML(r.reason)}
      </div>

      <div class="action-row">
        <button class="approve-btn"
          data-action="approve"
          data-id="${escapeHTML(r.id)}">
          ✓ Approve
        </button>

        <button class="reject-btn"
          data-action="reject"
          data-id="${escapeHTML(r.id)}">
          ✕ Reject
        </button>
      </div>
    </div>
  `).join("");
}

/* =================================
   RENDER EVERYTHING
================================= */

function renderApp() {
  renderDashboard();
  renderRequests();
  renderVendors();
  renderApprovals();
  renderExtraFeatures();
}

/* =================================
   NAVIGATION
================================= */

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.remove("active");
  });

  const selected = document.getElementById(page);
  if (!selected) return;

  selected.classList.add("active");

  const nav = document.querySelector(
    '.nav-btn[data-page="' + page + '"]'
  );

  if (nav) nav.classList.add("active");

  const titles = {
    dashboard: "Dashboard",
    requests: "Procurement Requests",
    vendors: "Supplier Network",
    approvals: "Approval Centre"
  };

  document.getElementById("pageTitle").textContent =
    titles[page] || "DEPT.AI";

  window.scrollTo(0, 0);
}

/* =================================
   PURCHASE ORDER
================================= */

function generatePO(id) {
  const r = requests.find(item => item.id === id);
  if (!r) return;

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow pop-ups to generate the purchase order.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Purchase Order ${escapeHTML(r.id)}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 40px;
          color: #17213c;
        }
        h1 { color: #344b9c; }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 25px;
        }
        td, th {
          border: 1px solid #ddd;
          padding: 13px;
          text-align: left;
        }
        th { background: #eef1ff; }
        .footer { margin-top: 50px; color: #777; }
      </style>
    </head>
    <body>
      <h1>DEPT.AI</h1>
      <h2>Purchase Order</h2>
      <p><strong>PO Reference:</strong> ${escapeHTML(r.id)}</p>
      <p><strong>Date:</strong> ${escapeHTML(r.date)}</p>
      <p><strong>Department:</strong> ${escapeHTML(r.department)}</p>

      <table>
        <tr><th>Item</th><th>Category</th><th>Quantity</th><th>Budget</th></tr>
        <tr>
          <td>${escapeHTML(r.item)}</td>
          <td>${escapeHTML(r.category)}</td>
          <td>${r.quantity}</td>
          <td>${money(r.budget)}</td>
        </tr>
      </table>

      <p><strong>Suggested supplier:</strong> ${escapeHTML(r.vendor)}</p>
      <p><strong>Status:</strong> ${escapeHTML(r.status)}</p>

      <div class="footer">
        <p>Generated by DEPT.AI Procurement Operations.</p>
        <p>Hackathon prototype — not a legally binding purchase order.</p>
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);

  printWindow.document.close();
}

/* =================================
   BUTTON EVENTS
================================= */

document.addEventListener("click", function(event) {
  const pageButton = event.target.closest("[data-page]");

  if (pageButton) {
    showPage(pageButton.dataset.page);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const id = actionButton.dataset.id;
  const action = actionButton.dataset.action;

  const request = requests.find(r => r.id === id);
  if (!request) return;

  if (action === "approve") {
    request.status = "In progress";
    request.reason = "";
    saveData();
    renderApp();
    alert("Request approved successfully.");
  }

  if (action === "reject") {
    if (!confirm("Are you sure you want to reject this request?")) return;

    request.status = "Rejected";
    saveData();
    renderApp();
    alert("Request rejected.");
  }

  if (action === "complete") {
    request.status = "Completed";
    saveData();
    renderApp();
    alert("Procurement marked as completed.");
  }

  if (action === "po") {
    generatePO(id);
  }
});

/* =================================
   REQUEST FORM
================================= */

document.getElementById("requestForm").addEventListener(
  "submit",
  function(event) {
    event.preventDefault();

    const item = document.getElementById("itemName").value.trim();
    const category = document.getElementById("category").value;
    const quantity = Number(document.getElementById("quantity").value);
    const budget = Number(document.getElementById("budget").value);
    const department = document.getElementById("department").value.trim();

    if (!item || !department || quantity < 1 || budget <= 0) {
      alert("Please enter valid request details.");
      return;
    }

    createRequest(item, category, quantity, budget, department);

    this.reset();
    document.getElementById("quantity").value = 1;
    showPage("requests");
  }
);

/* =================================
   START APPLICATION
================================= */

loadData();
renderApp();
showPage("dashboard");

console.log("DEPT.AI Procurement System Ready.");
/* =================================
   DEPT.AI ASSISTANT + ANALYTICS
================================= */

function analyzeRequirement() {
  const prompt = document.getElementById("assistantPrompt").value.trim();
  const result = document.getElementById("assistantResult");

  if (!prompt) {
    result.textContent = "Please describe what your department needs first.";
    return;
  }

  const lower = prompt.toLowerCase();

  // Detect category from the description
  let category = "Other";

  if (/laptop|computer|desktop|monitor|keyboard|server|software|printer/i.test(lower)) {
    category = "IT Equipment";
  } else if (/chair|desk|table|cabinet|furniture/i.test(lower)) {
    category = "Furniture";
  } else if (/paper|pen|notebook|stationery|office supply/i.test(lower)) {
    category = "Office Supplies";
  } else if (/service|printing|maintenance|repair|event|cleaning/i.test(lower)) {
    category = "Services";
  }

  // Detect quantity
  const quantityMatch = lower.match(
    /(\d+)\s*(?:x\s*)?(?:laptops?|computers?|desktops?|chairs?|desks?|tables?|printers?|monitors?|units?|pieces?|items?)?/i
  );

  const quantity = quantityMatch ? Math.max(1, Number(quantityMatch[1])) : 1;

  // Detect budget
  const budgetMatch = lower.match(
    /(?:budget|under|within|₹|rs\.?)\s*(?:of\s*)?₹?\s*([\d,]+)/i
  );

  const budget = budgetMatch
    ? Number(budgetMatch[1].replace(/,/g, ""))
    : 0;

  const vendor = getVendor(category);
  const reasons = [];

  if (budget > 250000) {
    reasons.push("Budget is above ₹250,000.");
  }

  if (vendor && vendor.reliability < 90) {
    reasons.push("Suggested supplier reliability is below 90%.");
  }

  if (category === "Other") {
    reasons.push("Category could not be confidently identified.");
  }

  let riskText = reasons.length
    ? reasons.join(" ")
    : "No automatic exception detected using the current demo rules.";

  result.innerHTML = `
    <span class="recommendation-tag">ANALYSIS COMPLETE</span>
    <h4>Procurement recommendation</h4>
    <p><strong>Detected requirement:</strong> ${escapeHTML(prompt)}</p>
    <p><strong>Category:</strong> ${escapeHTML(category)}</p>
    <p><strong>Quantity:</strong> ${quantity}</p>
    <p><strong>Budget:</strong> ${budget ? money(budget) : "Not specified"}</p>
    <p><strong>Suggested supplier:</strong> ${vendor ? escapeHTML(vendor.name) : "No match found"}</p>
    <p><strong>Supplier reliability:</strong> ${vendor ? vendor.reliability + "%" : "Unavailable"}</p>
    <p><strong>Delivery estimate:</strong> ${vendor ? escapeHTML(vendor.delivery) : "Unavailable"}</p>
    <p><strong>Risk assessment:</strong> ${escapeHTML(riskText)}</p>
    <p><strong>Next step:</strong> ${reasons.length ? "Review the requirement and route it for human approval." : "Verify the details and submit a formal procurement request."}</p>
    <p><em>This is a local rule-based recommendation, not a live AI prediction or supplier quotation.</em></p>
  `;
}

function renderExtraFeatures() {
  const completed = requests.filter(r => r.status === "Completed");
  const pending = requests.filter(r => r.status === "Needs approval");

  const completedValue = completed.reduce(
    (sum, r) => sum + Number(r.budget || 0), 0
  );

  const pendingValue = pending.reduce(
    (sum, r) => sum + Number(r.budget || 0), 0
  );

  // Illustrative estimate using demo supplier factors.
  const estimatedAdvantage = completed.reduce((sum, r) => {
    const vendor = vendors.find(v => v.name === r.vendor);
    if (!vendor) return sum;
    return sum + Math.max(0, Number(r.budget || 0) * (1 - vendor.factor));
  }, 0);

  const averageReliability = vendors.reduce(
    (sum, v) => sum + v.reliability, 0
  ) / vendors.length;

  document.getElementById("analyticsSpend").textContent =
    money(completedValue);

  document.getElementById("analyticsPending").textContent =
    money(pendingValue);

  document.getElementById("analyticsSavings").textContent =
    money(Math.round(estimatedAdvantage));

  document.getElementById("analyticsReliability").textContent =
    Math.round(averageReliability) + "%";

  const statuses = [
    { name: "In progress", count: requests.filter(r => r.status === "In progress").length },
    { name: "Needs approval", count: pending.length },
    { name: "Completed", count: completed.length },
    { name: "Rejected", count: requests.filter(r => r.status === "Rejected").length }
  ];

  const total = requests.length || 1;

  document.getElementById("analyticsStatus").innerHTML =
    statuses.map(s => {
      const percentage = Math.round((s.count / total) * 100);

      return `
        <div class="analytics-row">
          <span>${s.name}</span>
          <div class="analytics-track">
            <div class="analytics-fill" style="width:${percentage}%"></div>
          </div>
          <strong>${s.count}</strong>
        </div>
      `;
    }).join("");
}

// Connect the assistant button
document.getElementById("analyzeBtn").addEventListener(
  "click",
  analyzeRequirement
);