document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("my_form");
  const submitBtn = document.getElementById("submitBtn");

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Disable button and show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const formData = new FormData(form);

    // Debug: log form data
    console.log("=== Form Data ===");
    for (const [key, value] of formData.entries()) {
      console.log(key, ":", value);
    }

    try {
      console.log("Submitting form…");
      const response = await fetch(
        "https://script.google.com/macros/s/AKfycbyPPG0aKkf43MrNAKZVeiC5A7zntyODm7SgcU3ER1bZqSNoRfpMSMVhCVYNqqNQit5jBA/exec",
        {
          method: "POST",
          body: formData
        }
      );
      
      console.log("Response received:", response);
      
      // Success state
      submitBtn.textContent = '✓ Submitted!';
      alert("Record added successfully. Reload the page to see your project on the map.");
      form.reset();
      
      // Reset button after 2 seconds
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
      }, 2000);
      
    } catch (err) {
      console.error("Submission error:", err);
      
      // Error state
      submitBtn.textContent = '✗ Error - Try Again';
      alert("Submission failed: " + err.message);
      
      // Reset button after 3 seconds
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
      }, 3000);
    }
  });
});