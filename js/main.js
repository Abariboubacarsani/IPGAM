/* I.P.G.A.M — interactions globales */
(function () {
  "use strict";

  // Menu mobile
  var burger = document.querySelector(".burger");
  var navMobile = document.querySelector(".nav-mobile");
  if (burger && navMobile) {
    burger.addEventListener("click", function () {
      var open = navMobile.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.innerHTML = open ? "&#10005;" : "&#9776;";
    });
    navMobile.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navMobile.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.innerHTML = "&#9776;";
      }
    });
  }

  // Lien actif
  var page = document.body.getAttribute("data-page");
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    if (a.getAttribute("data-nav") === page) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  // Année dans le pied de page
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Apparition au défilement
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("visible"); });
  }
})();
