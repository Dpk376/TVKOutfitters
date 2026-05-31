/* ============================================================
   TVK OUTFITTERS — intro controller
   Timeline:
     0–3s     Elephants march in (walking legs, body bob)
     2.8–4s   Trunk trumpets! Sound waves + golden flash
     4–7.5s   Elephants part, Vijay rises heroically
     8–10.5s  Brand card → fade to website
   ============================================================ */
(function () {
  "use strict";

  var intro = document.getElementById("tvk-intro");
  if (!intro) return;

  var OUTRO_AT = 10800;  // begin dissolve
  var DONE_AT  = 11800;  // fully gone
  var template = intro.innerHTML;
  var timers = [];
  var labelTimer = null;
  var finished = false;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clearTimers() {
    timers.forEach(clearTimeout); timers = [];
    if (labelTimer) { clearInterval(labelTimer); labelTimer = null; }
  }

  function hideNow() {
    finished = true;
    clearTimers();
    intro.classList.add("intro--done");
    intro.classList.remove("intro--out");
    document.body.classList.remove("intro-active");
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimers();
    intro.classList.add("intro--out");
    document.body.classList.remove("intro-active");
    timers.push(setTimeout(function () {
      intro.classList.add("intro--done");
    }, 950));
  }

  function makeParticles() {
    var box = intro.querySelector(".intro-particles");
    if (!box) return;
    var isMobile = window.innerWidth < 600;
    var particleCount = isMobile ? 14 : 24;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < particleCount; i++) {
      var p = document.createElement("span");
      p.className = "p";
      var size = 2 + Math.random() * 3;
      p.style.left = (Math.random() * 100) + "%";
      p.style.width = p.style.height = size + "px";
      p.style.animationDuration = (6 + Math.random() * 7) + "s";
      p.style.animationDelay = (Math.random() * 5) + "s";
      frag.appendChild(p);
    }
    box.appendChild(frag);
  }

  function run() {
    finished = false;
    intro.classList.remove("intro--done", "intro--out");
    document.body.classList.add("intro-active");
    makeParticles();

    timers.push(setTimeout(finish, OUTRO_AT));
    timers.push(setTimeout(function () { intro.classList.add("intro--done"); }, DONE_AT));

    // timestamp label for review
    var startTime = Date.now();
    intro.setAttribute("data-screen-label", "intro 0s");
    labelTimer = setInterval(function () {
      var elapsedSeconds = Math.round((Date.now() - startTime) / 1000);
      intro.setAttribute("data-screen-label", "intro " + elapsedSeconds + "s");
    }, 1000);

    var skipButton = intro.querySelector(".intro-skip");
    if (skipButton) skipButton.addEventListener("click", finish);
  }

  function replay() {
    clearTimers();
    intro.innerHTML = template;
    intro.classList.remove("intro--done", "intro--out");
    void intro.offsetWidth;
    run();
  }

  window.tvkReplayIntro = replay;

  // ---- boot ----
  if (reduced) {
    hideNow();
  } else if (sessionStorage.getItem("tvk_intro_seen")) {
    hideNow();
  } else {
    sessionStorage.setItem("tvk_intro_seen", "1");
    run();
  }
})();
