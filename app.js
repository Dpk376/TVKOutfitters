/* ============================================================
   TVK OUTFITTERS — interactions
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- NAV: solid on scroll ---------- */
  var nav = document.getElementById("nav");
  function onNavScroll() {
    if (window.scrollY > 40) nav.classList.add("solid");
    else nav.classList.remove("solid");
  }
  window.addEventListener("scroll", onNavScroll, { passive: true });
  onNavScroll();

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById("hamburger");
  var menu = document.getElementById("mobileMenu");
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle("open", open);
    burger.classList.toggle("active", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      setMenu(!menu.classList.contains("open"));
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
  }

  /* ---------- Hero staggered word reveal ---------- */
  var words = document.querySelectorAll(".hero h1 .word");
  words.forEach(function (w, i) {
    w.style.opacity = "0";
    w.style.transform = "translateY(28px)";
    w.style.transition = "opacity .8s cubic-bezier(.22,.61,.36,1), transform .8s cubic-bezier(.22,.61,.36,1)";
    w.style.transitionDelay = (0.45 + i * 0.1) + "s";
  });
  window.addEventListener("load", function () {
    requestAnimationFrame(function () {
      words.forEach(function (w) { w.style.opacity = "1"; w.style.transform = "none"; });
    });
  });
  // also trigger immediately in case load already fired
  requestAnimationFrame(function () {
    setTimeout(function () {
      words.forEach(function (w) { w.style.opacity = "1"; w.style.transform = "none"; });
    }, 120);
  });

  /* ---------- Scroll reveals ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (prefersReduced) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Parallax (foreground vs slow background) ---------- */
  var parallaxEls = document.querySelectorAll("[data-parallax]");
  var heroPhoto = document.getElementById("heroPhoto");
  var heroWatermark = document.getElementById("heroWatermark");

  function onParallax() {
    if (prefersReduced) return;
    var y = window.scrollY;
    if (heroWatermark) heroWatermark.style.transform = "translateY(" + (y * 0.18) + "px)";
    if (heroPhoto && y < window.innerHeight) heroPhoto.style.transform = "scale(1) translateY(" + (y * 0.08) + "px)";
    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var center = rect.top + rect.height / 2 - window.innerHeight / 2;
      var amt = parseFloat(el.getAttribute("data-parallax")) || 0.05;
      el.style.transform = "translateY(" + (center * -amt) + "px)";
    });
  }

  /* ---------- Vertical legacy timeline rail fill ---------- */
  var vtimeline = document.querySelector(".vtimeline");
  var vlineFill = document.getElementById("vlineFill");

  function onTimelineScroll() {
    if (!vtimeline || !vlineFill) return;
    var rect = vtimeline.getBoundingClientRect();
    var start = window.innerHeight * 0.62;
    var p = (start - rect.top) / rect.height;
    p = Math.max(0, Math.min(1, p));
    vlineFill.style.height = (p * 100) + "%";
  }

  /* ---------- Unified scroll loop ---------- */
  var ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        onParallax();
        onTimelineScroll();
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    onTimelineScroll();
  });
  onScroll();

  /* ---------- Static pre-order enquiry panel ---------- */
  var orderPanel = document.getElementById("orderPanel");
  var orderProduct = document.getElementById("orderProduct");
  var orderSize = document.getElementById("orderSize");
  var orderQty = document.getElementById("orderQty");
  var orderTotal = document.getElementById("orderTotal");
  var orderWhatsApp = document.getElementById("orderWhatsApp");
  var orderEmail = document.getElementById("orderEmail");
  var lastOrderTrigger = null;
  var currentOrder = { product: "TVK Founder’s Linen Box", price: 0 };
  var rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  function cleanQty() {
    var qty = parseInt(orderQty && orderQty.value, 10);
    return Number.isFinite(qty) && qty > 0 ? qty : 1;
  }

  function orderMessage() {
    var qty = cleanQty();
    var size = orderSize ? orderSize.value : "M";
    var total = currentOrder.price * qty;
    return [
      "Pre-order enquiry for TVK Outfitters",
      "Product: " + currentOrder.product,
      "Size: " + size,
      "Quantity: " + qty,
      "Estimated total: " + rupees.format(total),
      "Please share availability, delivery timeline, and payment details."
    ].join("\n");
  }

  function syncOrderLinks() {
    if (!orderWhatsApp || !orderEmail || !orderTotal) return;
    var qty = cleanQty();
    var total = currentOrder.price * qty;
    orderTotal.textContent = rupees.format(total);
    var msg = orderMessage();
    orderWhatsApp.href = "https://wa.me/?text=" + encodeURIComponent(msg);
    orderEmail.href = "mailto:orders@tvkoutfitters.com?subject=" + encodeURIComponent("TVK Outfitters Pre-order") + "&body=" + encodeURIComponent(msg);
  }

  function openOrder(btn) {
    if (!orderPanel || !orderProduct || !orderSize || !orderQty) return;
    lastOrderTrigger = btn;
    currentOrder = {
      product: btn.getAttribute("data-product") || "TVK Founder’s Linen Box",
      price: parseInt(btn.getAttribute("data-price"), 10) || 0
    };
    orderProduct.textContent = currentOrder.product + " · " + rupees.format(currentOrder.price);
    orderQty.value = "1";
    syncOrderLinks();
    orderPanel.classList.add("open");
    orderPanel.setAttribute("aria-hidden", "false");
    document.body.classList.add("order-open");
    orderSize.focus();
  }

  function closeOrder() {
    if (!orderPanel) return;
    orderPanel.classList.remove("open");
    orderPanel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("order-open");
    if (lastOrderTrigger) lastOrderTrigger.focus();
  }

  document.querySelectorAll(".add[data-product]").forEach(function (btn) {
    btn.addEventListener("click", function () { openOrder(btn); });
  });
  document.querySelectorAll("[data-order-close]").forEach(function (btn) {
    btn.addEventListener("click", closeOrder);
  });
  if (orderSize) orderSize.addEventListener("change", syncOrderLinks);
  if (orderQty) orderQty.addEventListener("input", syncOrderLinks);
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setMenu(false);
      closeOrder();
    }
  });

  /* ---------- Newsletter ---------- */
  var form = document.getElementById("subForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var btn = form.querySelector("button");
      if (!input.value) return;
      btn.textContent = "Welcome ✓";
      input.value = "";
      input.placeholder = "You're in. The legacy continues.";
      setTimeout(function () { btn.textContent = "Join Now"; }, 2200);
    });
  }
})();
