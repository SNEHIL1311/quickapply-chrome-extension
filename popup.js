// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
  loadJobs();
  attachEventListeners();
});

// ================= EVENT LISTENERS =================
function attachEventListeners() {

  // Save Job
  document.getElementById("saveJob").addEventListener("click", () => {
    const title = document.getElementById("jobTitle").value.trim();
    if (!title) {
      alert("Please enter job title");
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const job = {
        title: title,
        url: tabs[0].url
      };

      chrome.storage.local.get(["jobs"], (result) => {
        const jobs = result.jobs || [];
        jobs.push(job);

        chrome.storage.local.set({ jobs: jobs }, () => {
          loadJobs();
        });
      });
    });
  });

  // ---------------- TOGGLE AUTOFILL ----------------
  const toggle = document.getElementById("toggleAutofill");

  // Save toggle state
  toggle.addEventListener("change", (e) => {
    chrome.storage.local.set({ autofillEnabled: e.target.checked });
  });

  // Load toggle state on popup open
  chrome.storage.local.get(["autofillEnabled"], (result) => {
    const enabled = result.autofillEnabled ?? true;
    toggle.checked = enabled;

    // Save default if not set
    if (result.autofillEnabled === undefined) {
      chrome.storage.local.set({ autofillEnabled: true });
    }
  });

  // Save Profile
  document.getElementById("saveProfile").addEventListener("click", () => {
    const name = document.getElementById("userName").value;
    const email = document.getElementById("userEmail").value;

    chrome.storage.local.set({ userProfile: { name, email } }, () => {
      alert("Profile Saved!");
    });
  });

  // Run Autofill (Manual Trigger)
  document.getElementById("runAutofill").addEventListener("click", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        files: ["content.js"]
      });
    });
  });
}

// ================= LOAD JOBS =================
function loadJobs() {
  chrome.storage.local.get(["jobs"], (result) => {
    const jobList = document.getElementById("jobList");
    jobList.innerHTML = "";

    (result.jobs || []).forEach((job, index) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <a href="${job.url}" target="_blank">${job.title}</a>
        <button data-index="${index}">X</button>
      `;

      jobList.appendChild(li);
    });

    attachDeleteListeners();
  });
}

// ================= DELETE JOB =================
function attachDeleteListeners() {
  document.querySelectorAll("button[data-index]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = e.target.getAttribute("data-index");

      chrome.storage.local.get(["jobs"], (result) => {
        const jobs = result.jobs || [];
        jobs.splice(index, 1);

        chrome.storage.local.set({ jobs: jobs }, () => {
          loadJobs();
        });
      });
    });
  });
}