function autofill(profile) {
  document.querySelectorAll("input").forEach((input) => {
    const nameAttr = (
      input.name ||
      input.id ||
      input.placeholder ||
      ""
    ).toLowerCase();

    if (nameAttr.includes("name")) {
      input.value = profile.name;
    }

    if (nameAttr.includes("email")) {
      input.value = profile.email;
    }
  });
}

// Run automatically
chrome.storage.local.get(["userProfile"], (result) => {
  const profile = result.userProfile;

  if (!profile) return;

  // Run immediately
  autofill(profile);

  // Run again after delay (for dynamic pages)
  setTimeout(() => autofill(profile), 2000);
});