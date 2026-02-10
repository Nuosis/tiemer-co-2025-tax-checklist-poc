const form = document.getElementById("taxForm");
const statusEl = document.getElementById("status");

function getCheckboxValues(formData, key) {
  return formData.getAll(key).filter(Boolean);
}

function addWrappedText(doc, text, x, y, maxWidth, lineHeight = 6) {
  const lines = doc.splitTextToSize(text || "-", maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

function addSection(doc, title, fields, y) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(title, 14, y);
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  for (const [label, value] of fields) {
    if (y > 270) {
      doc.addPage();
      y = 18;
    }

    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 14, y);
    doc.setFont("helvetica", "normal");
    y = addWrappedText(doc, value, 62, y, 134);
    y += 2;
  }

  return y + 2;
}

function generatePdf(data) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "letter" });

  let y = 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Tiemer & Co - 2025 Tax Checklist Submission", 14, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, y);

  y += 10;
  y = addSection(doc, "Client Information", [
    ["Client Name", data.clientName],
    ["Client Email", data.clientEmail],
    ["Address/Phone", data.addressPhone],
    ["Filing for spouse/dependants", data.filingForFamily],
    ["Dependants", data.dependants],
    ["Spouse/children details", data.spouseAndChildren]
  ], y);

  y = addSection(doc, "Banking, Crypto, Residence", [
    ["Direct deposit changed", data.directDepositChanged],
    ["Crypto held", data.cryptoHeld],
    ["Banking details", data.bankingDetails],
    ["Principal residence sold", data.residenceSold],
    ["Acquisition year", data.residenceAcquisitionYear],
    ["Residence sale details", data.residenceDetails]
  ], y);

  y = addSection(doc, "Employment & Other Income", [
    ["Employment slips", data.incomeEmployment.join(", ")],
    ["Pensions", data.incomePensions.join(", ")],
    ["Investment/other", data.incomeInvestment.join(", ")],
    ["Worked from home", data.workedFromHome],
    ["Home office address", data.homeOfficeAddress],
    ["Income notes", data.otherIncomeNotes]
  ], y);

  y = addSection(doc, "Foreign Income & Property", [
    ["Foreign income/taxes", data.foreignIncome],
    ["Foreign property > CDN 100,000", data.foreignPropertyThreshold],
    ["Funds held outside Canada", data.fundsOutsideCanada],
    ["Property types", data.foreignPropertyTypes.join(", ")]
  ], y);

  y = addSection(doc, "Deductions, Self Employment, Rental", [
    ["Deductions", data.deductions.join(", ")],
    ["Self-employment", data.selfEmployment],
    ["Capital dispositions", data.capitalDispositions],
    ["Rental address", data.rentalAddress],
    ["Gross rental income", data.grossRentalIncome],
    ["Rental expenses", data.rentalExpenses]
  ], y);

  addSection(doc, "Other & Delivery", [
    ["Other information", data.otherInfo],
    ["Recipient email", data.recipientEmail],
    ["CC email", data.ccEmail]
  ], y);

  const safeName = (data.clientName || "client").replace(/[^a-z0-9]+/gi, "_").toLowerCase();
  const fileName = `2025_tax_checklist_${safeName}.pdf`;
  doc.save(fileName);
  return fileName;
}

function toData(formData) {
  return {
    clientName: formData.get("clientName")?.toString().trim() || "",
    clientEmail: formData.get("clientEmail")?.toString().trim() || "",
    addressPhone: formData.get("addressPhone")?.toString().trim() || "",
    filingForFamily: formData.get("filingForFamily")?.toString().trim() || "",
    dependants: formData.get("dependants")?.toString().trim() || "",
    spouseAndChildren: formData.get("spouseAndChildren")?.toString().trim() || "",
    directDepositChanged: formData.get("directDepositChanged")?.toString().trim() || "",
    cryptoHeld: formData.get("cryptoHeld")?.toString().trim() || "",
    bankingDetails: formData.get("bankingDetails")?.toString().trim() || "",
    residenceSold: formData.get("residenceSold")?.toString().trim() || "",
    residenceAcquisitionYear: formData.get("residenceAcquisitionYear")?.toString().trim() || "",
    residenceDetails: formData.get("residenceDetails")?.toString().trim() || "",
    incomeEmployment: getCheckboxValues(formData, "incomeEmployment"),
    incomePensions: getCheckboxValues(formData, "incomePensions"),
    incomeInvestment: getCheckboxValues(formData, "incomeInvestment"),
    workedFromHome: formData.get("workedFromHome")?.toString().trim() || "",
    homeOfficeAddress: formData.get("homeOfficeAddress")?.toString().trim() || "",
    otherIncomeNotes: formData.get("otherIncomeNotes")?.toString().trim() || "",
    foreignIncome: formData.get("foreignIncome")?.toString().trim() || "",
    foreignPropertyThreshold: formData.get("foreignPropertyThreshold")?.toString().trim() || "",
    fundsOutsideCanada: formData.get("fundsOutsideCanada")?.toString().trim() || "",
    foreignPropertyTypes: getCheckboxValues(formData, "foreignPropertyTypes"),
    deductions: getCheckboxValues(formData, "deductions"),
    selfEmployment: formData.get("selfEmployment")?.toString().trim() || "",
    capitalDispositions: formData.get("capitalDispositions")?.toString().trim() || "",
    rentalAddress: formData.get("rentalAddress")?.toString().trim() || "",
    grossRentalIncome: formData.get("grossRentalIncome")?.toString().trim() || "",
    rentalExpenses: formData.get("rentalExpenses")?.toString().trim() || "",
    otherInfo: formData.get("otherInfo")?.toString().trim() || "",
    recipientEmail: formData.get("recipientEmail")?.toString().trim() || "",
    ccEmail: formData.get("ccEmail")?.toString().trim() || "rena@tiemercpa.com"
  };
}

function openEmailDraft({ recipientEmail, ccEmail, clientName }, fileName) {
  const subject = encodeURIComponent(`2025 Tax Checklist - ${clientName || "Client"}`);
  const body = encodeURIComponent(
    `Hi,\n\nPlease find the completed 2025 tax checklist attached (${fileName}).\n\nPlease review and forward to rena@tiemercpa.com.\n\nThanks.`
  );

  const mailto = `mailto:${encodeURIComponent(recipientEmail)}?cc=${encodeURIComponent(ccEmail || "rena@tiemercpa.com")}&subject=${subject}&body=${body}`;
  window.location.href = mailto;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  statusEl.textContent = "Generating PDF...";

  const formData = new FormData(form);
  const data = toData(formData);

  if (!data.clientName || !data.clientEmail || !data.recipientEmail) {
    statusEl.textContent = "Please fill in Client Name, Client Email, and Client Recipient Email.";
    return;
  }

  try {
    const fileName = generatePdf(data);
    statusEl.textContent = "PDF downloaded. Opening your email draft now...";
    setTimeout(() => {
      openEmailDraft(data, fileName);
    }, 250);
  } catch (error) {
    statusEl.textContent = "Could not generate PDF. Please try again.";
    console.error(error);
  }
});
