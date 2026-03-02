// Simulate Admin Access (for testing)
const isAdmin = confirm("Are you the President/Facility In-Charge? Click OK for Yes, Cancel for No.");

// ELEMENT REFERENCES
const totalReportsSpan = document.getElementById("totalReports");
const pendingReportsSpan = document.getElementById("pendingReports");
const fixedReportsSpan = document.getElementById("fixedReports");

const form = document.getElementById("reportForm");
const reporterName = document.getElementById("reporterName");
const gradeSection = document.getElementById("gradeSection");
const locationInput = document.getElementById("location");
const facilityType = document.getElementById("facilityType");
const otherIssue = document.getElementById("otherIssue");
const description = document.getElementById("description");
const priority = document.getElementById("priority");
const reportList = document.getElementById("reportList");

let reports = JSON.parse(localStorage.getItem("reports")) || [];

// SAVE REPORTS TO LOCAL STORAGE
function saveReports() {
  localStorage.setItem("reports", JSON.stringify(reports));
}

// SHOW / HIDE "OTHER ISSUE"
facilityType.addEventListener("change", function () {
  if (facilityType.value === "Others") {
    otherIssue.style.display = "block";
    otherIssue.required = true;
  } else {
    otherIssue.style.display = "none";
    otherIssue.value = "";
    otherIssue.required = false;
  }
});

// MARK REPORT AS FIXED
function markFixed(index) {
  reports[index].status = "Fixed";
  saveReports();
  displayReports();
  updateReportCounter();
}

// DISPLAY REPORTS
function displayReports() {
  reportList.innerHTML = ""; // Clear previous reports

  reports.forEach((report, index) => {
    const div = document.createElement("div");
    div.className = "report-card";

    // Add report details
    div.innerHTML = `
      <p><strong>Reporter Name:</strong> ${report.reporterName}</p>
      <p><strong>Grade & Section:</strong> ${report.gradeSection}</p>
      <p><strong>Location:</strong> ${report.location}</p>
      <p><strong>Facility:</strong> ${report.facility}</p>
      <p><strong>Issue:</strong> ${report.issue}</p>
      <p><strong>Priority:</strong> ${report.priority}</p>
      <p class="${report.status === "Pending" ? "pending" : "fixed"}">
        <strong>Status:</strong> ${report.status}
      </p>
      <p><strong>Reported On:</strong> ${report.dateTime}</p>
      <p>
  <strong>Approval Status:</strong> 
  <span style="color: ${report.approvalStatus === 'Approved' ? 'green' : report.approvalStatus === 'Rejected' ? 'red' : 'orange'}">
    ${report.approvalStatus}
  </span>
</p>
    `;

    // Add "Mark as Fixed" button only for admin if report is pending
if (report.status === "Pending") {
  if (isAdmin) {
    const fixButton = document.createElement("button");
    fixButton.textContent = "Mark as Fixed";
    fixButton.className = "mark-fixed";
    fixButton.addEventListener("click", () => {
      markFixed(index);
    });
    div.appendChild(fixButton);
  } else {
    const pendingSpan = document.createElement("span");
    pendingSpan.textContent = "Pending";
    pendingSpan.className = "pending";
    div.appendChild(pendingSpan);
  }
} else {
  const fixedSpan = document.createElement("span");
  fixedSpan.style.color = "green";
  fixedSpan.style.fontWeight = "bold";
  fixedSpan.textContent = "✔ Fixed";
  div.appendChild(fixedSpan);
}
    // Admin workflow buttons
if (isAdmin) {
  if (report.workflowStage === "Submitted") {
    const approveBtn = document.createElement("button");
    approveBtn.textContent = "Approve";
    approveBtn.className = "mark-fixed";
    approveBtn.addEventListener("click", () => {
      report.workflowStage = "Approved";
      saveReports();
      displayReports();
    });
    div.appendChild(approveBtn);
  } else if (report.workflowStage === "Approved") {
    const startRepairBtn = document.createElement("button");
    startRepairBtn.textContent = "Start Repair";
    startRepairBtn.className = "mark-fixed";
    startRepairBtn.addEventListener("click", () => {
      report.workflowStage = "In Progress";
      saveReports();
      displayReports();
    });
    div.appendChild(startRepairBtn);
  } else if (report.workflowStage === "In Progress") {
    const fixedBtn = document.createElement("button");
    fixedBtn.textContent = "Mark as Fixed";
    fixedBtn.className = "mark-fixed";
    fixedBtn.addEventListener("click", () => {
      report.workflowStage = "Fixed";
      report.status = "Fixed";
      saveReports();
      displayReports();
      updateReportCounter();
    });
    div.appendChild(fixedBtn);
  }
}

    // Append the report card to the list
    reportList.appendChild(div);
    
    // ONLY show admin approval buttons
if (isAdmin && report.approvalStatus === "Pending Approval") {
  const approveBtn = document.createElement("button");
  approveBtn.textContent = "Approve";
  approveBtn.className = "mark-fixed"; // reuse styles
  approveBtn.style.backgroundColor = "#007700"; // green
  approveBtn.addEventListener("click", () => {
    report.approvalStatus = "Approved";
    saveReports();
    displayReports();
  });

  const rejectBtn = document.createElement("button");
  rejectBtn.textContent = "Reject";
  rejectBtn.className = "mark-fixed"; // reuse styles
  rejectBtn.style.backgroundColor = "#cc0000"; // red
  rejectBtn.addEventListener("click", () => {
    report.approvalStatus = "Rejected";
    saveReports();
    displayReports();
  });

  div.appendChild(approveBtn);
  div.appendChild(rejectBtn);
  }
  });
}

// UPDATE REPORT COUNTER
function updateReportCounter() {
  const total = reports.length;
  const pending = reports.filter(r => r.status === "Pending").length;
  const fixed = reports.filter(r => r.status === "Fixed").length;

  totalReportsSpan.textContent = total;
  pendingReportsSpan.textContent = pending;
  fixedReportsSpan.textContent = fixed;
}

// FORM SUBMISSION
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const report = {
  reporterName: reporterName.value.trim(),
  gradeSection: gradeSection.value.trim(),
  location: locationInput.value.trim(),
  facility:
    facilityType.value === "Others"
      ? otherIssue.value.trim()
      : facilityType.value,
  issue: description.value.trim(),
  priority: priority.value,
  status: "Pending",           // existing field
  approvalStatus: "Pending Approval", // NEW FIELD
  dateTime: new Date().toLocaleString()
};

  reports.push(report);
  saveReports();
  displayReports();
  updateReportCounter();

  form.reset();
  otherIssue.style.display = "none";
  
  // SHOW TEMPORARY SUBMISSION MESSAGE
  const msg = document.getElementById("submitMessage");
  msg.style.display = "block";
  setTimeout(() => {
    msg.style.display = "none";
  }, 3000); // disappears after 3 seconds
});

// LOAD REPORTS ON PAGE LOAD
displayReports();
updateReportCounter();