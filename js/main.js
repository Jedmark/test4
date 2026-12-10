/* 
----------dark mode------------
*/
document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("batasanClinicTheme");

  //Apply saved
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    if (themeToggle) themeToggle.textContent = "Light Mode";
  } else {
    document.body.classList.remove("dark-mode");
    if (themeToggle) themeToggle.textContent = "Dark Mode";
  }

  //Save is clicked on all web pages
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark-mode");
      localStorage.setItem("batasanClinicTheme", isDark ? "dark" : "light");
      themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
    });
  }
});

/* highlighted navigators */
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav a");
  const currentPath = decodeURIComponent(window.location.pathname).toLowerCase();

  navLinks.forEach((link) => {
    const hrefAttr = link.getAttribute("href") || "";
    const normalizedHref = decodeURIComponent(hrefAttr)
      .replace(/\\/g, "/")
      .toLowerCase();
    const fileName = normalizedHref.split("/").pop();

    //Highlight link matching the currently opened page
    if (fileName && currentPath.endsWith(fileName)) {
      link.classList.add("active");
      const li = link.querySelector("li");
      if (li) li.classList.add("active");
    }

    //Highlight when clicked
    link.addEventListener("click", () => {
      navLinks.forEach((item) => {
        item.classList.remove("active");
        const itemLi = item.querySelector("li");
        if (itemLi) itemLi.classList.remove("active");
      });

      link.classList.add("active");
      const li = link.querySelector("li");
      if (li) li.classList.add("active");
    });
  });
});