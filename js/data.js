/*
==============local storage===============
*/

var clinicInfo = {
  clinicName: "Batasan Hills Medical & Diagnostic Clinic",
  shortName: "Batasan Hills Clinic",
  location: "Batasan Hills, Quezon City",
  footerText: "©2026 Batasan Hills Medical & Diagnostic Clinic — WS101 Web Systems Project",
  appointmentsKey: "batasanClinicAppointments",
  selectedSlipKey: "selectedBookingSlip",
  bookingPageUrl: "C:\\Users\\Julemar\\Downloads\\ws101_project\\html\\booking_appointment.html",
  slipPageUrl: "C:\\Users\\Julemar\\Downloads\\ws101_project\\html\\bookingslip.html"
};

var doctorSlotsByIndex = {
  1: ["09:00 AM", "10:30 AM", "01:30 PM", "03:00 PM"],
  2: ["08:30 AM", "10:00 AM", "02:00 PM", "04:00 PM"],
  3: ["10:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"],
  4: ["09:00 AM", "11:00 AM", "01:00 PM", "03:30 PM"],
  5: ["08:00 AM", "09:30 AM", "01:30 PM"],
  6: ["09:30 AM", "11:00 AM", "02:00 PM", "03:30 PM"]
};

var roomAndFeeByIndex = {
  1: {
    serviceAndRoom: "General Medicine — Room 101",
    fee: "₱800"
  },
  2: {
    serviceAndRoom: "Pediatrics — Room 102",
    fee: "₱950"
  },
  3: {
    serviceAndRoom: "Dermatology — Room 103",
    fee: "₱1,200"
  },
  4: {
    serviceAndRoom: "Cardiology — Room 201",
    fee: "₱1,500"
  },
  5: {
    serviceAndRoom: "Dentistry — Room 202",
    fee: "₱700"
  },
  6: {
    serviceAndRoom: "Ophthalmology — Room 203",
    fee: "₱1,100"
  }
};

function saveAppointmentsToStorage(appointmentsList) {
  localStorage.setItem(clinicInfo.appointmentsKey, JSON.stringify(appointmentsList));
}

function loadAppointmentsFromStorage() {
  var rawData = localStorage.getItem(clinicInfo.appointmentsKey);
  if (!rawData) return [];
  try {
    var parsed = JSON.parse(rawData);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

var saveSelectedSlip = function (slipRecord) {
  localStorage.setItem(clinicInfo.selectedSlipKey, JSON.stringify(slipRecord));
};

var loadSelectedSlip = function () {
  var rawSlip = localStorage.getItem(clinicInfo.selectedSlipKey);
  if (!rawSlip) return null;
  try {
    return JSON.parse(rawSlip);
  } catch (err) {
    return null;
  }
};

document.addEventListener("DOMContentLoaded", function () {
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      document.body.classList.toggle("dark-theme");
    });
  }
});

/*
==============end local storage===============
*/

/*
==============home page===============
*/


/*
==============end home page===============
*/

/*
==============second page===============
*/

var DOCTOR_SEARCH_KEY = "batasanDoctorSearchTerm";
var DOCTOR_SPECIALTY_KEY = "batasanDoctorSpecialtyFilter";

var searchInput = null;
var specialtySelect = null;
var doctorList = null;
var doctorCards = [];

function normalizeFilterText(value) {
  return (value || "").toLowerCase().replace(/\s+/g, " ").trim();
}

function saveDoctorFilterState(searchTerm, specialtyValue) {
  try {
    localStorage.setItem(DOCTOR_SEARCH_KEY, searchTerm);
    localStorage.setItem(DOCTOR_SPECIALTY_KEY, specialtyValue);
  } catch (err) {
    // Ignore storage restrictions
  }
}

function loadDoctorFilterState() {
  var savedSearch = "";
  var savedSpecialty = "all";

  try {
    var rawSearch = localStorage.getItem(DOCTOR_SEARCH_KEY);
    var rawSpecialty = localStorage.getItem(DOCTOR_SPECIALTY_KEY);
    if (rawSearch !== null) {
      savedSearch = rawSearch;
    }
    if (rawSpecialty !== null && rawSpecialty !== "") {
      savedSpecialty = rawSpecialty;
    }
  } catch (err) {
    // Fallback to defaults
  }

  return {
    search: savedSearch,
    specialty: savedSpecialty
  };
}

var matchesSpecialtyFilter = function (card, selectedSpecialty) {
  var normalizedSelected = normalizeFilterText(selectedSpecialty);
  if (!normalizedSelected || normalizedSelected === "all") {
    return true;
  }
  var cardSpecialty = normalizeFilterText(card.getAttribute("data-specialty"));
  return cardSpecialty === normalizedSelected;
};

function matchesSearchQuery(card, searchQuery) {
  var normalizedQuery = normalizeFilterText(searchQuery);
  if (!normalizedQuery) {
    return true;
  }
  var cardContent = normalizeFilterText(card.textContent);
  return cardContent.indexOf(normalizedQuery) !== -1;
}

function setCardVisibility(card, isVisible) {
  if (isVisible) {
    card.style.removeProperty("display");
  } else {
    card.style.setProperty("display", "none", "important");
  }
}

function updateEmptyFilterMessage(visibleCount) {
  if (!doctorList) return;

  var emptyBox = document.getElementById("noDoctorMatches");
  if (visibleCount === 0) {
    if (!emptyBox) {
      emptyBox = document.createElement("div");
      emptyBox.id = "noDoctorMatches";
      emptyBox.className = "empty-filter";
      emptyBox.innerHTML =
        "<strong>No matching doctors or services found.</strong>" +
        "<span>Try clearing your search or choosing another specialty.</span>";
      doctorList.appendChild(emptyBox);
    }
    emptyBox.style.removeProperty("display");
  } else if (emptyBox) {
    emptyBox.style.setProperty("display", "none", "important");
  }
}

function runDoctorSearchAndFilter() {
  var currentSearch = searchInput ? searchInput.value : "";
  var currentSpecialty = specialtySelect ? specialtySelect.value : "all";
  var visibleCards = 0;

  for (var i = 0; i < doctorCards.length; i++) {
    var card = doctorCards[i];
    var showBySpecialty = matchesSpecialtyFilter(card, currentSpecialty);
    var showBySearch = matchesSearchQuery(card, currentSearch);
    var shouldShow = showBySpecialty && showBySearch;

    setCardVisibility(card, shouldShow);
    if (shouldShow) {
      visibleCards++;
    }
  }

  saveDoctorFilterState(currentSearch, currentSpecialty);
  updateEmptyFilterMessage(visibleCards);
}

function initDoctorsPageFilter() {
  doctorList = document.getElementById("doctorList");
  if (!doctorList) return;

  searchInput = document.getElementById("search");
  specialtySelect = document.getElementById("specialty");
  doctorCards = document.querySelectorAll("#doctorList .card");

  var savedState = loadDoctorFilterState();

  if (searchInput) {
    searchInput.value = savedState.search;
    searchInput.addEventListener("input", runDoctorSearchAndFilter);
    searchInput.addEventListener("keyup", runDoctorSearchAndFilter);
  }

  if (specialtySelect) {
    var hasMatchingOption = false;
    for (var i = 0; i < specialtySelect.options.length; i++) {
      if (specialtySelect.options[i].value === savedState.specialty) {
        hasMatchingOption = true;
        break;
      }
    }
    specialtySelect.value = hasMatchingOption ? savedState.specialty : "all";
    specialtySelect.addEventListener("change", runDoctorSearchAndFilter);
  }

  runDoctorSearchAndFilter();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initDoctorsPageFilter);
} else {
  initDoctorsPageFilter();
}

/*
-----------------view details------------------
*/

document.addEventListener("DOMContentLoaded", function () {
  const doctorDetails = {
    "1": {
      specialty: "General Medicine",
      name: "Dr. Willie Ong, MD",
      bio: "Board-certified internist and primary care physician focusing on routine physical exams, hypertension care, and preventive health screenings.",
      service: "General Consultation & Annual Check-up",
      experience: "25 years experience",
      room: "Room 101",
      days: "Mon, Wed, Fri",
      slots: "09:00 AM, 10:30 AM, 01:30 PM, 03:00 PM",
      fee: "₱800"
    },
    "2": {
      specialty: "Pediatrics",
      name: "Dr. T. Berry Brazelton, MD",
      bio: "Dedicated pediatrician specializing in infant and child wellness, developmental milestones, routine immunizations, and pediatric nutrition.",
      service: "Child Wellness & Immunization",
      experience: "15 years experience",
      room: "Room 204",
      days: "Tue, Thu, Sat",
      slots: "09:00 AM, 10:30 AM, 01:00 PM, 02:30 PM",
      fee: "₱950"
    },
    "3": {
      specialty: "Dermatology",
      name: "Dr. Sandra Lee, MD",
      bio: "Clinical dermatologist providing comprehensive acne management, eczema treatment, skin allergy evaluation, and preventive skin screenings.",
      service: "Skin Consultation & Acne Care",
      experience: "14 years experience",
      room: "Room 302",
      days: "Mon, Thu, Sat",
      slots: "10:00 AM, 11:30 AM, 02:00 PM, 03:30 PM",
      fee: "₱1,200"
    },
    "4": {
      specialty: "Cardiology",
      name: "Dr. Eric Topol, MD",
      bio: "Preventive cardiologist focused on cardiovascular risk assessment, 12-lead ECG interpretation, lipid management, and heart health monitoring.",
      service: "Heart Check-up & ECG",
      experience: "21 years experience",
      room: "Room 405",
      days: "Tue, Wed, Fri",
      slots: "08:30 AM, 10:00 AM, 01:30 PM, 03:00 PM",
      fee: "₱1,500"
    },
    "5": {
      specialty: "Dentistry",
      name: "Dr. Steve Mark Gan, DMD",
      bio: "General and restorative dentist offering oral prophylaxis, gentle tooth extractions, cavity fillings, and preventive dental care.",
      service: "Dental Cleaning & Tooth Extraction",
      experience: "16 years experience",
      room: "Room 507",
      days: "Mon, Tue, Thu",
      slots: "09:00 AM, 11:00 AM, 01:30 PM, 04:00 PM",
      fee: "₱700"
    },
    "6": {
      specialty: "Ophthalmology",
      name: "Dr. Ming Wang, MD",
      bio: "Ophthalmologist specializing in comprehensive eye exams, visual acuity testing, dry eye therapy, and early cataract and glaucoma screening.",
      service: "Eye Exam & Vision Screening",
      experience: "17 years experience",
      room: "Room 510",
      days: "Wed, Fri, Sat",
      slots: "09:30 AM, 11:00 AM, 02:00 PM, 03:30 PM",
      fee: "₱1,100"
    }
  };

  const modal = document.getElementById("doctorModal");
  const closeBtn = document.getElementById("modalCloseBtn");
  const viewButtons = document.querySelectorAll(".view-details-btn");

  if (!modal || !closeBtn || viewButtons.length === 0) return;

  function openDoctorModal(id) {
    const doc = doctorDetails[id];
    if (!doc) return;

    document.getElementById("modalSpecialty").textContent = doc.specialty;
    document.getElementById("modalDoctorName").textContent = doc.name;
    document.getElementById("modalBio").textContent = doc.bio;
    document.getElementById("modalService").textContent = doc.service;
    document.getElementById("modalExperience").textContent = doc.experience;
    document.getElementById("modalRoom").textContent = doc.room;
    document.getElementById("modalDays").textContent = doc.days;
    document.getElementById("modalSlots").textContent = doc.slots;
    document.getElementById("modalFee").textContent = doc.fee;
    document.getElementById("modalBookBtn").textContent = "Schedule With " + doc.name;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDoctorModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  viewButtons.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openDoctorModal(btn.getAttribute("data-doctor"));
    });
  });

  closeBtn.addEventListener("click", closeDoctorModal);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeDoctorModal();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeDoctorModal();
    }
  });
});

/*
---------------end view details------------------
*/

/*
==============end second page===============
*/

/*
==============third page===============
*/

var STORAGE_KEY = "batasanClinicAppointments";
var SLIP_STORAGE_KEY = "selectedBookingSlip";

var clinicSlipMeta = {
  clinicName: "Batasan Hills Medical & Diagnostic Clinic",
  clinicAddress: "Batasan Hills, Quezon City"
};

var slipRoomAndFeeByIndex = {
  1: { serviceAndRoom: "General Medicine — Room 101", fee: "₱800" },
  2: { serviceAndRoom: "Pediatrics — Room 102", fee: "₱950" },
  3: { serviceAndRoom: "Dermatology — Room 103", fee: "₱1,200" },
  4: { serviceAndRoom: "Cardiology — Room 201", fee: "₱1,500" },
  5: { serviceAndRoom: "Dentistry — Room 202", fee: "₱700" },
  6: { serviceAndRoom: "Ophthalmology — Room 203", fee: "₱1,100" }
};

var doctorSlotsByIndex = {
  1: ["09:00 AM", "10:30 AM", "01:30 PM", "03:00 PM"],
  2: ["08:30 AM", "10:00 AM", "02:00 PM", "04:00 PM"],
  3: ["10:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"],
  4: ["09:00 AM", "11:00 AM", "01:00 PM", "03:30 PM"],
  5: ["08:00 AM", "09:30 AM", "01:30 PM"],
  6: ["09:30 AM", "11:00 AM", "02:00 PM", "03:30 PM"]
};

var form = document.getElementById("apptForm");
var pname = document.getElementById("pname");
var pemail = document.getElementById("pemail");
var pmobile = document.getElementById("pmobile");
var doctor = document.getElementById("doctor");
var dateInput = document.getElementById("date");
var slotSelect = document.getElementById("slot");
var notes = document.getElementById("notes");
var submitBtn = document.getElementById("submitBtn");
var cancelEditBtn = document.getElementById("cancelEditBtn");
var formTitle = document.getElementById("formTitle");
var statusEl = document.getElementById("status");
var confirmBanner = document.getElementById("confirmBanner");
var listEl = document.getElementById("list");
var countEl = document.getElementById("count");
var slipCardEl = document.getElementById("slip-card");
var slipStatusTag = document.getElementById("slipStatusTag");

var errors = {
  pname: document.getElementById("pnameError"),
  pemail: document.getElementById("pemailError"),
  pmobile: document.getElementById("pmobileError"),
  doctor: document.getElementById("doctorError"),
  date: document.getElementById("dateError"),
  slot: document.getElementById("slotError")
};

var appointments = [];
var editingId = null;

function saveAppointments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function loadAppointments() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    var parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveSelectedSlipRecord(appt) {
  if (!appt) {
    localStorage.removeItem(SLIP_STORAGE_KEY);
    return;
  }
  localStorage.setItem(SLIP_STORAGE_KEY, JSON.stringify(appt));
}

function loadSelectedSlipRecord() {
  var raw = localStorage.getItem(SLIP_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

function generateRefCode() {
  var randomNum = Math.floor(100000 + Math.random() * 900000);
  return "CP-" + randomNum;
}

function getTodayLocalISO() {
  var now = new Date();
  var year = now.getFullYear();
  var month = String(now.getMonth() + 1).padStart(2, "0");
  var day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

var setError = function (input, errEl, msg) {
  errEl.textContent = msg || "";
  if (msg) {
    if (input.className.indexOf("invalid") === -1) {
      input.className = (input.className + " invalid").trim();
    }
  } else {
    input.className = input.className.replace(/\binvalid\b/g, "").trim();
  }
  return !msg;
};

function clearAllErrors() {
  setError(pname, errors.pname, "");
  setError(pemail, errors.pemail, "");
  setError(pmobile, errors.pmobile, "");
  setError(doctor, errors.doctor, "");
  setError(dateInput, errors.date, "");
  setError(slotSelect, errors.slot, "");
  statusEl.textContent = "";
  statusEl.className = "status";
}

function populateSlots(docIndex, selectedSlot) {
  slotSelect.innerHTML = "";

  if (!docIndex || !doctorSlotsByIndex[docIndex]) {
    slotSelect.innerHTML = '<option value="">-- Select doctor first --</option>';
    return;
  }

  var optionsHtml = '<option value="">-- Select a time slot --</option>';
  var slots = doctorSlotsByIndex[docIndex];
  for (var i = 0; i < slots.length; i++) {
    var selectedAttr = slots[i] === selectedSlot ? " selected" : "";
    optionsHtml += '<option value="' + slots[i] + '"' + selectedAttr + ">" + slots[i] + "</option>";
  }
  slotSelect.innerHTML = optionsHtml;
}

function isDoubleBooked(docLabel, apptDate, timeSlot, ignoreId) {
  for (var i = 0; i < appointments.length; i++) {
    var item = appointments[i];
    if (
      item.id !== ignoreId &&
      item.doctorLabel === docLabel &&
      item.date === apptDate &&
      item.slot === timeSlot
    ) {
      return true;
    }
  }
  return false;
}

function validateForm() {
  clearAllErrors();
  var isValid = true;

  var nameVal = pname.value.trim();
  if (nameVal.length < 2) {
    isValid =
      setError(
        pname,
        errors.pname,
        "Please enter the patient's full name (at least 2 characters)."
      ) && isValid;
  }

  var emailVal = pemail.value.trim();
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailVal || !emailPattern.test(emailVal)) {
    isValid =
      setError(pemail, errors.pemail, "Please enter a valid email address.") &&
      isValid;
  }

  var mobileVal = pmobile.value.trim().replace(/\s+/g, "");
  var phPattern = /^(09\d{9}|\+639\d{9})$/;
  if (!phPattern.test(mobileVal)) {
    isValid =
      setError(
        pmobile,
        errors.pmobile,
        "Use PH format: 09XXXXXXXXXX or +639XXXXXXXXXX."
      ) && isValid;
  }

  if (!doctor.value) {
    isValid =
      setError(doctor, errors.doctor, "Please select a doctor.") && isValid;
  }

  var todayISO = getTodayLocalISO();
  if (!dateInput.value || dateInput.value < todayISO) {
    isValid =
      setError(
        dateInput,
        errors.date,
        "Appointment date cannot be in the past."
      ) && isValid;
  }

  if (!slotSelect.value) {
    isValid =
      setError(
        slotSelect,
        errors.slot,
        "Please select an available time slot."
      ) && isValid;
  }

  var docLabel = doctor.options[doctor.selectedIndex]
    ? doctor.options[doctor.selectedIndex].textContent.trim()
    : "";

  if (
    isValid &&
    isDoubleBooked(docLabel, dateInput.value, slotSelect.value, editingId)
  ) {
    isValid =
      setError(
        slotSelect,
        errors.slot,
        "This time slot is already booked for this doctor and date."
      ) && isValid;
  }

  if (!isValid) {
    statusEl.textContent = "Please complete all required fields properly.";
    statusEl.className = "status bad";
  }

  return isValid;
}

function showConfirmationBanner(appt) {
  if (!confirmBanner) return;
  confirmBanner.textContent =
    "Confirmed appointment " +
    appt.refCode +
    " for " +
    appt.name +
    " on " +
    appt.date +
    " at " +
    appt.slot +
    ".";
  confirmBanner.hidden = false;
}

function findAppointmentById(id) {
  for (var i = 0; i < appointments.length; i++) {
    if (appointments[i].id === id) {
      return appointments[i];
    }
  }
  return null;
}

function renderSideSlip(appt) {
  if (!slipCardEl) return;

  if (!appt || !appt.name) {
    if (slipStatusTag) {
      slipStatusTag.textContent = "Empty";
    }
    slipCardEl.className = "card";
    slipCardEl.innerHTML =
      "<h2>No Appointment Slip Available</h2>" +
      "<p>Click \"View Slip\" on any booking or save an appointment to see it here.</p>";
    return;
  }

  if (slipStatusTag) {
    slipStatusTag.textContent = appt.refCode;
  }

  var roomFee = slipRoomAndFeeByIndex[appt.doctorIndex] || {
    serviceAndRoom: appt.doctorLabel || "Clinic Consultation",
    fee: "₱800"
  };

  var notesText = appt.notes && appt.notes.trim() !== "" ? appt.notes : "None";

  slipCardEl.className = "card card-filled";
  slipCardEl.innerHTML =
    '<div class="slip-top">' +
    "<div>" +
    '<span class="reference">OFFICIAL CLINIC SLIP</span>' +
    '<p class="slip-clinic">' + clinicSlipMeta.clinicName + "</p>" +
    '<p class="slip-address">' + clinicSlipMeta.clinicAddress + "</p>" +
    "</div>" +
    '<div class="ref-box">' +
    '<span class="ref-label">Reference ID</span>' +
    '<span class="ref-code">' + appt.refCode + "</span>" +
    "</div>" +
    "</div>" +
    '<dl class="details">' +
    "<div><dt>Patient Name</dt><dd>" + appt.name + "</dd></div>" +
    "<div><dt>Contact Details</dt><dd>" + appt.mobile + " • " + appt.email + "</dd></div>" +
    "<div><dt>Assigned Doctor</dt><dd>" + appt.doctorLabel + "</dd></div>" +
    "<div><dt>Service &amp; Room</dt><dd>" + roomFee.serviceAndRoom + "</dd></div>" +
    "<div><dt>Date &amp; Time Slot</dt><dd>" + appt.date + " at " + appt.slot + "</dd></div>" +
    "<div><dt>Consultation Fee</dt><dd>" + roomFee.fee + "</dd></div>" +
    "<div><dt>Notes / Symptoms</dt><dd>" + notesText + "</dd></div>" +
    "</dl>" +
    '<div class="actions actions-left">' +
    '<button type="button" id="printSideSlipBtn" class="btn">Print / Save PDF</button>' +
    "</div>";

  var printBtn = document.getElementById("printSideSlipBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }
}

function startEdit(id) {
  var appt = findAppointmentById(id);
  if (!appt) return;

  clearAllErrors();
  editingId = id;
  pname.value = appt.name;
  pemail.value = appt.email;
  pmobile.value = appt.mobile;
  doctor.selectedIndex = appt.doctorIndex;
  dateInput.value = appt.date;
  populateSlots(appt.doctorIndex, appt.slot);
  notes.value = appt.notes;
  formTitle.textContent = "Edit Appointment";
  submitBtn.textContent = "Update Appointment";
  cancelEditBtn.hidden = false;
}

function deleteAppt(id) {
  var remaining = [];
  for (var i = 0; i < appointments.length; i++) {
    if (appointments[i].id !== id) {
      remaining.push(appointments[i]);
    }
  }
  appointments = remaining;
  saveAppointments();

  var currentSlip = loadSelectedSlipRecord();
  if (currentSlip && currentSlip.id === id) {
    var nextSlip = appointments.length > 0 ? appointments[appointments.length - 1] : null;
    saveSelectedSlipRecord(nextSlip);
    renderSideSlip(nextSlip);
  }

  if (editingId === id) {
    resetFormMode();
  }
  renderAppointments();
  statusEl.textContent = "Appointment slot cancelled.";
  statusEl.className = "status ok";
}

function viewSlip(id) {
  var appt = findAppointmentById(id);
  if (!appt) return;
  saveSelectedSlipRecord(appt);
  renderSideSlip(appt);
  if (slipCardEl) {
    slipCardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function resetFormMode() {
  editingId = null;
  form.reset();
  populateSlots(0, "");
  formTitle.textContent = "New Appointment Form";
  submitBtn.textContent = "Save Appointment";
  cancelEditBtn.hidden = true;
}

function renderAppointments() {
  countEl.textContent =
    appointments.length === 1 ? "1 booking" : appointments.length + " bookings";

  if (appointments.length === 0) {
    listEl.innerHTML =
      '<div class="empty">' +
      "<strong>No appointments saved yet.</strong>" +
      "<span>Use the form on the left to create your first clinic booking.</span>" +
      "</div>";
    return;
  }

  var html = "";
  for (var i = 0; i < appointments.length; i++) {
    var appt = appointments[i];
    html +=
      '<div class="appt">' +
      '<div class="appt-top">' +
      '<span class="chip">' + appt.refCode + "</span>" +
      '<span class="datetime">' + appt.date + " • " + appt.slot + "</span>" +
      "</div>" +
      "<h3>" + appt.name + "</h3>" +
      "<p>" + appt.doctorLabel + "</p>" +
      "<p>" + appt.mobile + " • " + appt.email + "</p>";

    if (appt.notes) {
      html += "<p><strong>Notes:</strong> " + appt.notes + "</p>";
    }

    html +=
      '<div class="appt-actions">' +
      '<button type="button" class="view-btn" data-action="slip" data-id="' + appt.id + '">View Slip</button>' +
      '<button type="button" class="edit-btn" data-action="edit" data-id="' + appt.id + '">Edit</button>' +
      '<button type="button" class="delete-btn" data-action="delete" data-id="' + appt.id + '">Delete</button>' +
      "</div>" +
      "</div>";
  }

  listEl.innerHTML = html;
}

listEl.addEventListener("click", function (event) {
  var target = event.target;
  var action = target.getAttribute("data-action");
  var id = target.getAttribute("data-id");
  if (!action || !id) return;

  if (action === "slip") {
    viewSlip(id);
  } else if (action === "edit") {
    startEdit(id);
  } else if (action === "delete") {
    deleteAppt(id);
  }
});

doctor.addEventListener("change", function () {
  setError(doctor, errors.doctor, "");
  populateSlots(doctor.selectedIndex, "");
});

cancelEditBtn.addEventListener("click", function () {
  clearAllErrors();
  resetFormMode();
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  if (!validateForm()) return;

  var existingAppt = editingId ? findAppointmentById(editingId) : null;
  var docLabel = doctor.options[doctor.selectedIndex].textContent.trim();

  var bookingRecord = {
    id: editingId || String(Date.now()),
    refCode: existingAppt && existingAppt.refCode ? existingAppt.refCode : generateRefCode(),
    name: pname.value.trim(),
    email: pemail.value.trim(),
    mobile: pmobile.value.trim().replace(/\s+/g, ""),
    doctorIndex: doctor.selectedIndex,
    doctorLabel: docLabel,
    date: dateInput.value,
    slot: slotSelect.value,
    notes: notes.value.trim()
  };

  if (editingId) {
    for (var i = 0; i < appointments.length; i++) {
      if (appointments[i].id === editingId) {
        appointments[i] = bookingRecord;
      }
    }
    statusEl.textContent = "Appointment updated!";
  } else {
    appointments.push(bookingRecord);
    statusEl.textContent = "Appointment saved to Booked Slots!";
  }

  saveAppointments();
  saveSelectedSlipRecord(bookingRecord);
  statusEl.className = "status ok";
  showConfirmationBanner(bookingRecord);
  resetFormMode();
  renderAppointments();
  renderSideSlip(bookingRecord);
});

appointments = loadAppointments();
populateSlots(0, "");
renderAppointments();

var initialSlip = loadSelectedSlipRecord();
if (!initialSlip && appointments.length > 0) {
  initialSlip = appointments[appointments.length - 1];
}
renderSideSlip(initialSlip);


/*
==============end third page==============
*/

/*
==============fifth page===============
*/

/*
==============end fifth page===============
*/

/*
==============sixth page===============
*/

/*
==============end sixth page===============
*/