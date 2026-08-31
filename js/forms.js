/* I.P.G.A.M — formulaires (validation, pré-inscription, paiement, contact) */
(function () {
  "use strict";

  var ECOLE_WHATSAPP = "22796412344";

  function showError(input, message) {
    var field = input.closest(".field");
    if (!field) return;
    var el = field.querySelector(".error");
    if (!el) {
      el = document.createElement("span");
      el.className = "error";
      field.appendChild(el);
    }
    el.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validate(scope) {
    var ok = true;
    scope.querySelectorAll("input, select, textarea").forEach(function (input) {
      if (input.type === "file" || input.disabled) return;
      var value = (input.value || "").trim();
      var msg = "";
      if (input.required && !value) msg = "Ce champ est obligatoire.";
      else if (value && input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) msg = "Adresse email invalide.";
      else if (value && input.type === "tel" && value.replace(/[^0-9]/g, "").length < 8) msg = "Numéro de téléphone invalide (8 chiffres minimum).";
      else if (value && input.minLength > 0 && value.length < input.minLength) msg = "Minimum " + input.minLength + " caractères.";
      if (msg) ok = false;
      showError(input, msg);
    });
    return ok;
  }

  function loading(btn, on, labelOn) {
    if (!btn) return;
    if (on) {
      btn.dataset.label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> ' + (labelOn || "Traitement…");
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.label || btn.innerHTML;
    }
  }

  function money(n) {
    return new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
  }

  /* ---------- Pré-inscription multi-étapes ---------- */
  var preForm = document.getElementById("pre-form");
  if (preForm) {
    var steps = Array.prototype.slice.call(preForm.querySelectorAll("[data-step]"));
    var bars = Array.prototype.slice.call(document.querySelectorAll(".steps .step"));
    var current = 0;
    var btnPrev = document.getElementById("pre-prev");
    var btnNext = document.getElementById("pre-next");
    var btnSubmit = document.getElementById("pre-submit");

    function render() {
      steps.forEach(function (s, i) { s.classList.toggle("hidden", i !== current); });
      bars.forEach(function (b, i) { b.classList.toggle("done", i <= current); });
      btnPrev.classList.toggle("hidden", current === 0);
      btnNext.classList.toggle("hidden", current === steps.length - 1);
      btnSubmit.classList.toggle("hidden", current !== steps.length - 1);
      window.scrollTo({ top: preForm.offsetTop - 100, behavior: "smooth" });
    }

    btnNext.addEventListener("click", function () {
      if (!validate(steps[current])) return;
      current = Math.min(current + 1, steps.length - 1);
      render();
    });
    btnPrev.addEventListener("click", function () {
      current = Math.max(current - 1, 0);
      render();
    });

    preForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(preForm)) return;
      loading(btnSubmit, true, "Envoi du dossier…");
      var data = Object.fromEntries(new FormData(preForm).entries());
      setTimeout(function () {
        loading(btnSubmit, false);
        var ref = "PRE-" + Date.now().toString().slice(-6);
        try {
          var all = JSON.parse(localStorage.getItem("ipgam_preinscriptions") || "[]");
          all.push({ ref: ref, date: new Date().toISOString(), data: data });
          localStorage.setItem("ipgam_preinscriptions", JSON.stringify(all));
        } catch (err) { /* stockage indisponible */ }

        preForm.classList.add("hidden");
        document.querySelector(".steps").classList.add("hidden");
        var okBox = document.getElementById("pre-success");
        okBox.classList.remove("hidden");
        document.getElementById("pre-ref").textContent = ref;
        var msg =
          "Bonjour I.P.G.A.M, nouvelle pré-inscription (" + ref + ") : " +
          (data.prenom || "") + " " + (data.nom || "") +
          " — Filière : " + (data.filiere || "") + " — Niveau : " + (data.niveau || "") +
          " — Tél : " + (data.telephone || "");
        document.getElementById("pre-whatsapp").href =
          "https://wa.me/" + ECOLE_WHATSAPP + "?text=" + encodeURIComponent(msg);
      }, 1400);
    });

    render();
  }

  /* ---------- Paiement (mode démonstration) ---------- */
  var payForm = document.getElementById("pay-form");
  if (payForm) {
    var operateur = "";
    document.querySelectorAll(".op").forEach(function (op) {
      op.addEventListener("click", function () {
        document.querySelectorAll(".op").forEach(function (o) {
          o.classList.remove("selected");
          o.setAttribute("aria-pressed", "false");
        });
        op.classList.add("selected");
        op.setAttribute("aria-pressed", "true");
        operateur = op.getAttribute("data-op");
        document.getElementById("op-error").textContent = "";
      });
    });

    payForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!operateur) {
        document.getElementById("op-error").textContent = "Choisissez un opérateur de paiement.";
        return;
      }
      if (!validate(payForm)) return;
      var btn = document.getElementById("pay-submit");
      loading(btn, true, "Paiement en cours…");
      var d = Object.fromEntries(new FormData(payForm).entries());
      setTimeout(function () {
        loading(btn, false);
        payForm.classList.add("hidden");
        var ok = document.getElementById("pay-success");
        ok.classList.remove("hidden");
        document.getElementById("pay-ref").textContent =
          (operateur === "amana" ? "AMN-" : "NIT-") + Math.random().toString(36).slice(2, 8).toUpperCase();
        document.getElementById("pay-recap").textContent =
          (operateur === "amana" ? "AMANA" : "MyNita") + " · " + (d.etudiant || "") +
          " · " + (d.telephone || "") + " · " + money(Number(d.montant || 0));
      }, 2200);
    });
  }

  /* ---------- Contact (envoi via WhatsApp / email) ---------- */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(contactForm)) return;
      var btn = document.getElementById("contact-submit");
      loading(btn, true, "Préparation…");
      var d = Object.fromEntries(new FormData(contactForm).entries());
      var texte =
        "Bonjour I.P.G.A.M,%0A%0ANom : " + encodeURIComponent(d.nom || "") +
        "%0AEmail : " + encodeURIComponent(d.email || "") +
        "%0ATéléphone : " + encodeURIComponent(d.telephone || "") +
        "%0A%0AMessage : " + encodeURIComponent(d.message || "");
      setTimeout(function () {
        loading(btn, false);
        contactForm.reset();
        var ok = document.getElementById("contact-success");
        ok.classList.remove("hidden");
        document.getElementById("contact-wa").href = "https://wa.me/" + ECOLE_WHATSAPP + "?text=" + texte;
        document.getElementById("contact-mail").href =
          "mailto:institut.ipgam@gmail.com?subject=" + encodeURIComponent("Message du site — " + (d.nom || "")) + "&body=" + texte;
      }, 700);
    });
  }
})();
