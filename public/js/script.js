// ===================== BOOTSTRAP FORM VALIDATION =====================
(() => {
  "use strict";
  const forms = document.querySelectorAll(".needs-validation");
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      "submit",
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add("was-validated");
      },
      false
    );
  });
})();

// ===================== STAR RATING DISPLAY =====================
const ratingInput = document.getElementById("rating");
const ratingDisplay = document.getElementById("ratingDisplay");

if (ratingInput && ratingDisplay) {
  const updateStars = () => {
    const val = ratingInput.value;
    let stars = "";
    for (let i = 1; i <= 5; i++) {
      stars += i <= val ? "⭐" : "☆";
    }
    ratingDisplay.textContent = `${val} / 5 ${val >= 4 ? "⭐" : ""}`;
  };
  ratingInput.addEventListener("input", updateStars);
  updateStars();
}

// ===================== AUTO-DISMISS FLASH MESSAGES =====================
setTimeout(() => {
  document.querySelectorAll(".alert").forEach((alert) => {
    const bsAlert = new bootstrap.Alert(alert);
    bsAlert.close();
  });
}, 4000);
