/* Pursync website: navigation, interactive explainers and the contact form.
   No dependencies. Animations use transform/opacity, pause when off screen,
   and switch to static states for prefers-reduced-motion. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* Calls cb(true/false) as the element enters or leaves the viewport. */
  var onView = function (node, cb, threshold) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: threshold || 0.2 }).observe(node);
  };

  /* A small timeline: steps of {d: delay ms, fn}. Can pause (keeps the pending step) and resume. */
  function Player() { this.q = []; this.cur = null; this.timer = null; this.running = false; this.paused = false; }
  Player.prototype.play = function (steps, onend) { this.stop(); this.q = steps.slice(); this.onend = onend; this.running = true; this.paused = false; this._next(); };
  Player.prototype._next = function () {
    var self = this;
    if (!this.running || this.paused) return;
    var s = this.cur = this.q.shift();
    if (!s) { this.running = false; if (this.onend) this.onend(); return; }
    this.timer = setTimeout(function () { self.timer = null; self.cur = null; s.fn(); self._next(); }, RM ? 0 : s.d);
  };
  Player.prototype.pause = function () {
    this.paused = true;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; if (this.cur) { this.q.unshift(this.cur); this.cur = null; } }
  };
  Player.prototype.resume = function () { if (!this.paused) return; this.paused = false; if (this.running && !this.timer) this._next(); };
  Player.prototype.stop = function () { this.running = false; if (this.timer) clearTimeout(this.timer); this.timer = null; this.q = []; this.cur = null; };

  /* Types text into node; returns the time it takes. */
  var typeInto = function (node, text, speed) {
    if (RM) { node.textContent = text; return 0; }
    var i = 0; node.textContent = ""; node.classList.add("caret");
    var t = setInterval(function () {
      i += 2; node.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(t); node.classList.remove("caret"); }
    }, speed);
    return Math.ceil(text.length / 2) * speed;
  };
  var trim = function (box, keep) { while (box.children.length > keep) box.removeChild(box.firstChild); };

  /* ---------- header: solid on scroll, mobile menu ---------- */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    var btn = $(".menu-btn", header);
    var setOpen = function (open) {
      header.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    if (btn) btn.addEventListener("click", function () { setOpen(!header.classList.contains("open")); });
    $$(".nav-links a", header).forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && header.classList.contains("open")) { setOpen(false); btn.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && header.classList.contains("open")) setOpen(false); });
  }

  /* ---------- reveal on scroll ---------- */
  if (!RM && "IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach(function (n) { ro.observe(n); });
  } else { $$(".reveal").forEach(function (n) { n.classList.add("in"); }); }

  /* ---------- pointer glow on cards ---------- */
  $$(".gcard").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      c.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    });
  });

  /* ---------- hero: live call card ---------- */
  var LIVE = [
    { org: "City water helpline", hello: "Hello, you've reached the water helpline. How can I help?", caller: "Hi, I paid my water bill yesterday. Has it gone through?", intent: "Understood · payment status", act: "Checking the billing system", ai: "Yes, your payment came through. I've sent the receipt to your phone.", out: "Resolved on the call" },
    { org: "Hospital appointments", hello: "Hello, this is the appointments desk. How can I help?", caller: "Can I move my appointment with the cardiologist to Friday?", intent: "Understood · reschedule", act: "Checking the doctor's calendar", ai: "Friday morning is free. I've moved it and sent you a confirmation.", out: "Appointment moved" },
    { org: "Grievance line", hello: "Hello, this is the grievance line. What happened?", caller: "My connection was cut and nobody will tell me why. I don't know what to do.", intent: "Unclear request · caller upset", rule: "Rule: hand this to a person", ai: "I'm sorry. I'm connecting you to an officer now and passing on what you told me.", out: "Handed to staff with a summary", hand: true }
  ];
  $$("[data-live]").forEach(function (root) {
    var feed = $(".live-feed", root), wave = $(".wave", root), org = $("[data-org]", root), clock = $("[data-clock]", root);
    var steps = $$(".live-steps span", root), p = new Player(), idx = 0, sec = 0, tick = null;
    wave.innerHTML = new Array(29).join("<i></i>");
    $$("i", wave).forEach(function (b, i) { b.style.setProperty("--h", (0.25 + Math.abs(Math.sin(i * 1.7)) * 0.75).toFixed(2)); b.style.animationDelay = (i % 7) * -0.13 + "s"; });
    var stage = function (k) { steps.forEach(function (s, i) { s.classList.toggle("on", i <= k); }); };
    var say = function (who) { wave.className = "wave" + (who ? " " + who : ""); };
    var add = function (node) { feed.appendChild(node); trim(feed, 7); return node; };
    var bubble = function (who, label, text) {
      var b = add(el("div", "bub " + who, "<small>" + label + "</small><span></span>"));
      return typeInto($("span", b), text, who === "ai" ? 22 : 30);
    };
    var clockStart = function () { sec = 0; clearInterval(tick); clock.textContent = "00:00"; tick = setInterval(function () { sec++; clock.textContent = "00:" + (sec < 10 ? "0" : "") + sec; }, 1000); };
    var run = function () {
      var c = LIVE[idx % LIVE.length], t, actChip;
      idx++;
      var s = [
        { d: 0, fn: function () { feed.innerHTML = ""; stage(-1); say(""); org.textContent = c.org; root.classList.remove("on"); root.classList.add("ringing"); clock.textContent = "ringing"; clearInterval(tick); } },
        { d: 1500, fn: function () { root.classList.remove("ringing"); root.classList.add("on"); clockStart(); say("ai"); t = bubble("ai", "Pursync", c.hello); } },
        { d: 2600, fn: function () { say("caller"); stage(0); t = bubble("caller", "Caller", c.caller); } },
        { d: 2900, fn: function () { say(""); stage(1); add(el("div", "chip", esc(c.intent))); } }
      ];
      if (c.rule) s.push({ d: 1100, fn: function () { stage(2); add(el("div", "chip rule", esc(c.rule))); } });
      else s.push({ d: 1000, fn: function () { stage(2); actChip = add(el("div", "chip act", '<span class="spin"></span>' + esc(c.act))); } },
                  { d: 1500, fn: function () { actChip.classList.add("done"); } });
      s.push({ d: 700, fn: function () { say("ai"); t = bubble("ai", "Pursync", c.ai); } },
             { d: 3000, fn: function () { say(""); stage(3); clearInterval(tick); add(el("div", "result-pill" + (c.hand ? " hand" : ""), esc(c.out))); } },
             { d: 3600, fn: function () {} });
      p.play(s, function () { if (!RM) run(); });
    };
    run();
    if (!RM) onView(root, function (v) { if (v) p.resume(); else p.pause(); });
  });

  /* ---------- simulator ---------- */
  var STAGES = [["listen", "Listen"], ["understand", "Understand"], ["rules", "Check your rules"], ["act", "Act in your systems"], ["hand", "Hand to a person"], ["reply", "Reply"], ["log", "Write to the audit log"]];
  var SETS = {
    home: [
      { label: "Property tax receipt", outcome: "Resolved on the call", turns: [
        { who: "ai", text: "Hello, this is the municipal helpline's assistant. This call is recorded. Say “officer” at any time to reach a person. How can I help?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "I paid my property tax online on Monday, but I haven't received the receipt.", st: ["listen", "understand"], log: ["intent → tax receipt status", "confidence → high"] },
        { who: "ai", text: "I can check that. Could you tell me your property ID?", st: ["rules", "reply"], log: ["rule → handle on the call", "asking for → property ID"] },
        { who: "caller", text: "It's PT-0471-2209.", st: ["listen"], log: ["property ID → captured"] },
        { who: "ai", text: "Your payment was received on Monday. I've sent the receipt to your registered mobile number by SMS. Anything else?", st: ["act", "reply", "log"], log: ["records.lookup → payment found", "sms.send → receipt sent", "phone number → masked in log", { t: "outcome → resolved", c: "ok" }] }
      ] },
      { label: "Hospital appointment", outcome: "Appointment moved", turns: [
        { who: "ai", text: "Hello, this is the hospital's appointment assistant. This call is recorded. Say “reception” to reach a person. How can I help?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "I need to move my cardiology appointment from Thursday.", st: ["listen", "understand"], log: ["intent → reschedule appointment", "confidence → high"] },
        { who: "ai", text: "I can see your Thursday appointment. Friday morning, Friday afternoon or Monday morning are free. Which suits you?", st: ["rules", "act", "reply"], log: ["rule → handle on the call", "calendar.lookup → free slots found"] },
        { who: "caller", text: "Friday afternoon, please.", st: ["listen"], log: ["choice → Friday afternoon"] },
        { who: "ai", text: "Done. You're booked for Friday afternoon, and an SMS confirmation is on its way.", st: ["act", "reply", "log"], log: ["calendar.book → confirmed", "sms.send → confirmation", { t: "outcome → resolved", c: "ok" }] }
      ] },
      { label: "Upset caller", outcome: "Handed to staff with a summary", hand: true, turns: [
        { who: "ai", text: "Hello, this is the grievance line's assistant. This call is recorded. Say “officer” at any time to reach a person. What happened?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "My water connection was cut. The inspector said something about my neighbour's meter… I don't understand what I'm supposed to do.", st: ["listen", "understand"], log: ["intent → unclear", { t: "confidence → low", c: "warn" }, { t: "caller → distressed", c: "warn" }] },
        { who: "ai", text: "I'm sorry this happened. This needs someone from the water department. I'm connecting you now and passing on what you've told me, so you won't have to repeat it.", st: ["rules", "reply"], log: [{ t: "rule → unsure, so hand over", c: "warn" }] },
        { who: "system", text: "Transferred to the water grievance desk. The officer's screen shows: “Connection cut. Caller mentions a meter dispute with a neighbour. Caller is upset.”", st: ["hand", "log"], log: ["transfer → grievance desk", "summary → attached", { t: "outcome → handed to staff", c: "warn" }] }
      ] },
      { label: "After hours", outcome: "Callback booked for the morning", turns: [
        { who: "ai", text: "Hello, the office is closed right now, but I can still help. What do you need?", st: ["reply"], log: ["call started · after office hours"] },
        { who: "caller", text: "I wanted to ask what documents I need for a birth certificate.", st: ["listen", "understand"], log: ["intent → document checklist", "confidence → high"] },
        { who: "ai", text: "You'll need the hospital discharge summary and both parents' ID proof. I've sent the full list to you by SMS. Would you like an officer to call you back tomorrow as well?", st: ["rules", "act", "reply"], log: ["knowledge base → checklist found", "sms.send → checklist"] },
        { who: "caller", text: "Yes, please.", st: ["listen"], log: ["callback → requested"] },
        { who: "ai", text: "Done. An officer will call you back in the morning. Thank you for calling.", st: ["act", "reply", "log"], log: ["ticket.create → callback in the morning", { t: "outcome → resolved, callback booked", c: "ok" }] }
      ] }
    ],
    usecases: [
      { label: "Municipal services", outcome: "Complaint logged", turns: [
        { who: "ai", text: "Hello, this is the city helpline's assistant. This call is recorded. How can I help?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "The streetlight outside my house hasn't worked for a week.", st: ["listen", "understand"], log: ["intent → streetlight complaint", "confidence → high"] },
        { who: "ai", text: "I'll log that for you. What's the street name and a nearby landmark?", st: ["rules", "reply"], log: ["rule → handle on the call"] },
        { who: "caller", text: "Gandhi Road, opposite the post office.", st: ["listen"], log: ["location → captured"] },
        { who: "ai", text: "Logged. I've sent the complaint number to your phone, and you can call back any time to check on it.", st: ["act", "reply", "log"], log: ["grievance.create → complaint logged", "sms.send → complaint number", { t: "outcome → resolved", c: "ok" }] }
      ] },
      { label: "Hospitals", outcome: "Appointment booked", turns: [
        { who: "ai", text: "Hello, this is the hospital's appointment assistant. This call is recorded. How can I help?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "I'd like to see a dermatologist this week.", st: ["listen", "understand"], log: ["intent → new appointment", "department → dermatology"] },
        { who: "ai", text: "Wednesday afternoon and Saturday morning are free this week. Which would you like?", st: ["act", "reply"], log: ["calendar.lookup → free slots found"] },
        { who: "caller", text: "Saturday morning.", st: ["listen"], log: ["choice → Saturday morning"] },
        { who: "ai", text: "You're booked for Saturday morning. I've sent the details and directions to your phone.", st: ["act", "reply", "log"], log: ["calendar.book → confirmed", "sms.send → details", { t: "outcome → resolved", c: "ok" }] }
      ] },
      { label: "Electricity and water", outcome: "Outage reported", turns: [
        { who: "ai", text: "Hello, this is the power supply helpline's assistant. How can I help?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "There's no power in our whole street since this morning.", st: ["listen", "understand"], log: ["intent → outage report", "confidence → high"] },
        { who: "ai", text: "Thanks for telling us. There's already a known fault in your area, and the repair team is on it. I'll send you an SMS when power is back.", st: ["act", "reply"], log: ["outage.lookup → known fault in area", "subscribe → restore alert"] },
        { who: "caller", text: "Okay, thank you.", st: ["listen"], log: [] },
        { who: "ai", text: "You're welcome. Your report has been added to the fault so the team knows it affects your street too.", st: ["act", "reply", "log"], log: ["fault.update → street added", { t: "outcome → resolved", c: "ok" }] }
      ] },
      { label: "Colleges", outcome: "Application status shared", turns: [
        { who: "ai", text: "Hello, this is the admissions office assistant. How can I help?", st: ["reply"], log: ["call started · consent notice played"] },
        { who: "caller", text: "I applied for the B.Tech programme. Can you tell me the status of my application?", st: ["listen", "understand"], log: ["intent → application status", "confidence → high"] },
        { who: "ai", text: "Of course. What is your application number?", st: ["rules", "reply"], log: ["asking for → application number"] },
        { who: "caller", text: "It's ADM-2207.", st: ["listen"], log: ["application number → captured"] },
        { who: "ai", text: "Your documents have been verified, and the next step is counselling. You'll get the date by email and SMS.", st: ["act", "reply", "log"], log: ["admissions.lookup → documents verified", { t: "outcome → resolved", c: "ok" }] }
      ] },
      { label: "IT helpdesk", outcome: "Ticket raised for an engineer", hand: true, turns: [
        { who: "ai", text: "Hello, this is the IT helpdesk assistant. What's the problem?", st: ["reply"], log: ["call started"] },
        { who: "caller", text: "My laptop won't connect to the office VPN since this morning.", st: ["listen", "understand"], log: ["intent → VPN issue", "confidence → high"] },
        { who: "ai", text: "Let's try a quick fix first. Please restart the VPN app and sign in again. Did that work?", st: ["rules", "reply"], log: ["knowledge base → first-line fix"] },
        { who: "caller", text: "No, it still says connection failed.", st: ["listen", "understand"], log: [{ t: "first-line fix → failed", c: "warn" }] },
        { who: "ai", text: "Thanks for trying. I've raised a ticket with everything we tried, and an engineer will contact you shortly.", st: ["rules", "hand", "act", "log"], log: ["ticket.create → network team", "summary → steps already tried", { t: "outcome → handed to an engineer", c: "warn" }] }
      ] }
    ]
  };
  var WHO = { ai: "Pursync", caller: "Caller", system: "Handover" };
  var simAutostarted = [];
  $$("[data-sim]").forEach(function (root) {
    var set = SETS[root.getAttribute("data-sim")] || SETS.home;
    var tabs = $(".tabs", root), chat = $(".sim-chat", root), log = $(".log", root), list = $(".stages", root);
    var playBtn = $("[data-play-pause]", root), againBtn = $("[data-restart]", root), out = $(".outcome", root);
    var p = new Player(), cur = 0, visible = false, state = "idle", pend = [];
    list.innerHTML = STAGES.map(function (s) { return '<li data-st="' + s[0] + '"' + (s[0] === "hand" ? ' class="amber"' : "") + '><i></i>' + s[1] + "</li>"; }).join("");
    tabs.innerHTML = set.map(function (s, i) { return '<button class="tab" role="tab" type="button" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(s.label) + "</button>"; }).join("");
    var lights = function (st) {
      $$("li", list).forEach(function (li) {
        var on = st.indexOf(li.getAttribute("data-st")) > -1;
        if (li.classList.contains("on") && !on) li.classList.add("done");
        li.classList.toggle("on", on);
      });
    };
    var setBtn = function () { playBtn.textContent = state === "playing" ? "Pause" : (state === "done" ? "Play again" : (state === "paused" ? "Resume" : "Play")); };
    var load = function (i, autoplay) {
      cur = i; p.stop(); pend.forEach(clearTimeout); pend = []; chat.innerHTML = ""; log.innerHTML = ""; out.hidden = true;
      $$("li", list).forEach(function (li) { li.className = li.getAttribute("data-st") === "hand" ? "amber" : ""; });
      $$(".tab", tabs).forEach(function (t, k) { t.setAttribute("aria-selected", k === i ? "true" : "false"); t.tabIndex = k === i ? 0 : -1; });
      var sc = set[i], steps = [], wait = 400;
      sc.turns.forEach(function (t) {
        var dur = Math.ceil(t.text.length / 2) * (t.who === "caller" ? 26 : 20);
        steps.push({ d: wait, fn: function () {
          var b = el("div", "bub " + t.who, "<small>" + WHO[t.who] + "</small><span></span>"); chat.appendChild(b); trim(chat, 8);
          typeInto($("span", b), t.text, t.who === "caller" ? 26 : 20);
          lights(t.st);
          t.log.forEach(function (l, k) {
            pend.push(setTimeout(function () {
              var o = typeof l === "string" ? { t: l } : l;
              var d = el("div", o.c || "", esc(o.t)); log.appendChild(d); trim(log, 9);
            }, RM ? 0 : 250 + k * 380));
          });
        } });
        wait = RM ? 0 : dur + 1100;
      });
      steps.push({ d: wait, fn: function () {
        out.textContent = sc.outcome; out.classList.toggle("handoff", !!sc.hand); out.hidden = false;
        $$("li", list).forEach(function (li) { if (li.classList.contains("on")) { li.classList.remove("on"); li.classList.add("done"); } });
      } });
      if (autoplay) { state = "playing"; p.play(steps, function () { state = "done"; setBtn(); }); if (!visible) { p.pause(); state = "paused"; } }
      else { state = "idle"; root._steps = steps; }
      root._steps = steps; setBtn();
    };
    playBtn.addEventListener("click", function () {
      if (state === "playing") { p.pause(); state = "paused"; }
      else if (state === "paused") { p.resume(); state = "playing"; }
      else if (state === "done") { load(cur, true); return; }
      else { state = "playing"; p.play(root._steps, function () { state = "done"; setBtn(); }); }
      setBtn();
    });
    againBtn.addEventListener("click", function () { load(cur, true); });
    tabs.addEventListener("click", function (e) { var b = e.target.closest(".tab"); if (b) load($$(".tab", tabs).indexOf(b), true); });
    tabs.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var k = (cur + (e.key === "ArrowRight" ? 1 : set.length - 1)) % set.length; load(k, true); $$(".tab", tabs)[k].focus();
    });
    load(0, false);
    onView(root, function (v) {
      visible = v;
      if (v && state === "idle" && simAutostarted.indexOf(root) < 0) { simAutostarted.push(root); state = "playing"; p.play(root._steps, function () { state = "done"; setBtn(); }); setBtn(); }
      else if (!v && state === "playing") { p.pause(); state = "paused"; setBtn(); root._autoPaused = true; }
      else if (v && state === "paused" && root._autoPaused) { root._autoPaused = false; p.resume(); state = "playing"; setBtn(); }
    }, 0.35);
    root._load = function (i) { load(i, true); };
  });
  $$("[data-try]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var st = $("[data-story]"); if (st && st._play) { e.preventDefault(); st._play(); return; }
      var s = $("[data-sim]"); if (s && s._load) setTimeout(function () { s._load(0); }, 400);
    });
  });

  /* ---------- call path ---------- */
  $$("[data-flow]").forEach(function (root) {
    var items = $$("li", root), detail = $(".flow-detail", root), bar = $(".flow-progress i", root);
    var i = 0, timer = null, visible = false, user = false, DUR = 4200;
    var show = function (k) {
      i = k;
      items.forEach(function (li, j) { li.classList.toggle("on", j === k); $("button", li).setAttribute("aria-pressed", j === k ? "true" : "false"); });
      var li = items[k];
      if (detail) detail.innerHTML = '<div><p class="k">' + esc(li.getAttribute("data-n")) + "</p><h3>" + esc($(".nm", li).textContent) + "</h3></div><div><p>" + esc(li.getAttribute("data-d")) + "</p></div>";
      if (bar) { bar.classList.remove("run"); void bar.offsetWidth; if (!user && !RM) { bar.style.animationDuration = DUR + "ms"; bar.classList.add("run"); } }
    };
    var loop = function () { clearTimeout(timer); if (user || RM || !visible) return; timer = setTimeout(function () { show((i + 1) % items.length); loop(); }, DUR); };
    items.forEach(function (li, j) { $("button", li).addEventListener("click", function () { user = true; clearTimeout(timer); show(j); }); });
    show(0);
    onView(root, function (v) { visible = v; if (v) loop(); else clearTimeout(timer); });
  });

  /* ---------- call queue: without vs with (canvas) ---------- */
  $$("[data-queue]").forEach(function (root) {
    var cv = $("canvas", root), ctx = cv.getContext("2d"), mode = root.getAttribute("data-mode") || "without";
    var W = 0, H = 0, dpr = 1, calls = [], last = 0, spawnT = 0, running = false, raf = 0;
    var staff = [null, null], staffW = [null, null, null];
    var size = function () {
      var r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    var reset = function () { calls = []; staff = [null, null]; staffW = [null, null, null]; spawnT = 0; };
    var G = function () { return { midY: H * 0.5, desk: W * 0.52, aiX: W * 0.42, outX: W * 0.9, topY: H * 0.24, botY: H * 0.76 }; };
    var spawn = function () { var g = G(); calls.push({ x: -10, y: g.midY + (Math.random() - 0.5) * 30, tx: 0, ty: g.midY, st: "in", t: 0, a: 1, col: "#C9CBD3", pat: 4.5 + Math.random() * 3.5 }); };
    var step = function (dt) {
      var g = G(); spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = 0.42 + Math.random() * 0.45; }
      if (mode === "without") {
        var waiting = calls.filter(function (c) { return c.st === "wait" || c.st === "in"; });
        waiting.forEach(function (c, k) { c.tx = g.desk - 46 - k * 15; c.ty = g.midY; if (c.st === "in" && c.x > c.tx - 25) c.st = "wait"; });
        calls.forEach(function (c) {
          if (c.st === "wait") { c.t += dt; if (c.t > c.pat) { c.st = "miss"; c.col = "#F5A524"; c.tx = c.x - 10; c.ty = H + 30; } }
        });
        for (var s = 0; s < staff.length; s++) {
          var c = staff[s];
          if (c) { c.t += dt; if (c.t > c.dur) { c.st = "ans"; c.tx = g.outX; c.ty = g.midY; c.col = "#8B8D97"; staff[s] = null; } }
          else {
            var front = calls.filter(function (k) { return k.st === "wait"; })[0];
            if (front) { front.st = "busy"; front.t = 0; front.dur = 2.6 + Math.random() * 1.8; front.tx = g.desk + 8; front.ty = g.midY + (s ? 26 : -26); front.col = "#FFFFFF"; staff[s] = front; }
          }
        }
      } else {
        calls.forEach(function (c) {
          if (c.st === "in" || c.st === "wait") { c.st = "ai"; c.t = 0; c.dur = 1.1 + Math.random() * 1.2; var ang = Math.random() * Math.PI * 2; c.tx = g.aiX + Math.cos(ang) * 22; c.ty = g.midY + Math.sin(ang) * 22; }
          if (c.st === "ai") { c.t += dt; c.col = "#FF7B7B"; if (c.t > c.dur) {
            if (Math.random() < 0.8) { c.st = "res"; c.tx = g.outX; c.ty = g.topY + (Math.random() - 0.5) * 24; c.col = "#D52728"; }
            else { c.st = "hq"; c.tx = W * 0.7; c.ty = g.botY; c.col = "#F5A524"; }
          } }
        });
        for (var s2 = 0; s2 < staffW.length; s2++) {
          var h = staffW[s2];
          if (h) { h.t += dt; if (h.t > h.dur) { h.st = "done"; h.tx = g.outX; h.ty = g.botY; staffW[s2] = null; } }
          else { var q = calls.filter(function (k) { return k.st === "hq" && Math.abs(k.x - k.tx) < 8; })[0]; if (q) { q.st = "hs"; q.t = 0; q.dur = 1.6 + Math.random(); q.tx = W * 0.8; q.ty = g.botY + (s2 - 1) * 18; staffW[s2] = q; } }
        }
      }
      calls.forEach(function (c) {
        var k = c.st === "in" ? 0.035 : 0.07;
        c.x += (c.tx - c.x) * Math.min(1, k * dt * 60); c.y += (c.ty - c.y) * Math.min(1, k * dt * 60);
        if (c.st === "in") c.tx = Math.min(c.x + 140, mode === "without" ? c.tx || 9999 : 9999);
        if ((c.st === "ans" || c.st === "res" || c.st === "done") && Math.abs(c.x - c.tx) < 6) c.a -= dt * 2;
        if (c.st === "miss") c.a -= dt * 0.9;
      });
      calls = calls.filter(function (c) { return c.a > 0 && c.y < H + 20; });
    };
    var draw = function () {
      var g = G(); ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.lineWidth = 1; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(0, g.midY); ctx.lineTo(mode === "without" ? g.desk - 30 : g.aiX - 30, g.midY); ctx.stroke(); ctx.setLineDash([]);
      if (mode === "without") {
        ctx.fillStyle = "#15151B"; ctx.strokeStyle = "#34333B";
        [-26, 26].forEach(function (o) { ctx.beginPath(); ctx.rect(g.desk - 6, g.midY + o - 14, 30, 28); ctx.fill(); ctx.stroke(); });
      } else {
        var pulse = (performance.now() / 1000) % 1.6 / 1.6;
        ctx.beginPath(); ctx.arc(g.aiX, g.midY, 34 + pulse * 22, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,123,123," + (0.35 * (1 - pulse)).toFixed(3) + ")"; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(g.aiX, g.midY, 34, 0, Math.PI * 2); ctx.fillStyle = "rgba(213,39,40,.16)"; ctx.fill(); ctx.strokeStyle = "rgba(255,123,123,.6)"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.setLineDash([4, 6]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(g.aiX + 36, g.midY - 8); ctx.lineTo(g.outX, g.topY); ctx.moveTo(g.aiX + 36, g.midY + 8); ctx.lineTo(W * 0.8, g.botY); ctx.stroke(); ctx.setLineDash([]);
      }
      calls.forEach(function (c) {
        ctx.globalAlpha = Math.max(0, c.a) * 0.22; ctx.fillStyle = c.col; ctx.beginPath(); ctx.arc(c.x, c.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = Math.max(0, c.a); ctx.beginPath(); ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    var frame = function (now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      step(dt); draw(); raf = requestAnimationFrame(frame);
    };
    var start = function () { if (running || RM) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
    var stop = function () { running = false; cancelAnimationFrame(raf); };
    var still = function () { reset(); for (var k = 0; k < 600; k++) step(1 / 30); draw(); };
    var setMode = function (m) {
      mode = m; root.setAttribute("data-mode", m); reset();
      $$("[data-mode-btn]", root).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode-btn") === m ? "true" : "false"); });
      if (RM) still();
    };
    var userSet = false, flip = null;
    $$("[data-mode-btn]", root).forEach(function (b) { b.addEventListener("click", function () { userSet = true; clearInterval(flip); setMode(b.getAttribute("data-mode-btn")); }); });
    if (root.hasAttribute("data-auto")) onView(root, function (v) {
      clearInterval(flip);
      if (v && !userSet) flip = setInterval(function () { setMode(mode === "without" ? "with" : "without"); }, 9000);
    }, 0.3);
    size(); setMode(mode);
    window.addEventListener("resize", function () { size(); if (RM) still(); });
    if (RM) still(); else onView(root, function (v) { if (v) start(); else stop(); }, 0.1);
  });

  /* ---------- rules playground ---------- */
  $$("[data-rules]").forEach(function (root) {
    var out = $(".play-out", root), cfg = { unsure: "ask", after: "ticket" };
    var R = {
      unsure: {
        ask: { lines: [["caller", "It's about my connection…"], ["ai", "Is this about a new connection, a bill, or a fault?"], ["caller", "A fault. There's no water since morning."]], v: "Pursync logs a fault ticket and tells the caller what happens next." },
        hand: { lines: [["caller", "It's about my connection…"], ["ai", "I'll connect you to an officer who can help, and pass on what you've said."]], v: "Handed to the duty officer, with a summary on their screen.", amber: true }
      },
      after: {
        ring: { lines: [["caller", "It's 9:40 at night. I need help with a birth certificate."], ["ai", "I'm ringing the on-call officer for you now."]], v: "The on-call officer's phone rings, with the caller's request on screen.", amber: true },
        ticket: { lines: [["caller", "It's 9:40 at night. I need help with a birth certificate."], ["ai", "The office is closed, so I've booked a callback for the morning and sent you the document list by SMS."]], v: "A callback ticket is waiting in the morning queue." },
        msg: { lines: [["caller", "It's 9:40 at night. I need help with a birth certificate."], ["ai", "The office is closed. Please leave a message after the tone and the team will hear it first thing."]], v: "A voice message, transcribed, is waiting for the team in the morning." }
      }
    };
    var focus = "unsure";
    var render = function () {
      var r = R[focus][cfg[focus]];
      out.innerHTML = "<h4>" + (focus === "unsure" ? "Example · Pursync isn't sure what the caller needs" : "Example · a call after office hours") + "</h4>" +
        r.lines.map(function (l, k) { return '<div class="bub ' + l[0] + '" style="animation-delay:' + (k * 0.12) + 's"><small>' + WHO[l[0]] + "</small>" + esc(l[1]) + "</div>"; }).join("") +
        '<p class="verdict' + (r.amber ? " amber" : "") + '">' + esc(r.v) + "</p>";
    };
    $$("[data-rule]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-rule"), v = b.getAttribute("data-val");
        cfg[k] = v; focus = k;
        $$('[data-rule="' + k + '"]', root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        render();
      });
    });
    render();
  });

  /* ---------- deployment switcher ---------- */
  $$("[data-deploy]").forEach(function (root) {
    var M = {
      cloud: { yours: ["sys"], where: { tel: "Your phone line", eng: "Pursync cloud, India", rec: "Pursync cloud, India", sys: "Your premises" }, f: ["In a cloud region in India", "Managed by Pursync", "The quickest way to start"] },
      yourcloud: { yours: ["eng", "rec", "sys"], where: { tel: "Your phone line", eng: "Your cloud account", rec: "Your cloud account", sys: "Your premises" }, f: ["Your cloud account, your region", "Held in your key vault", "Organisations with a cloud policy"] },
      onprem: { yours: ["tel", "eng", "rec", "sys"], where: { tel: "Your phone system", eng: "Your servers", rec: "Your servers", sys: "Your premises" }, f: ["Your own servers. Can run without internet", "Held by you", "Government departments and regulated sectors"] }
    };
    var set = function (k) {
      var m = M[k];
      $$("[data-dep]", root).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-dep") === k ? "true" : "false"); });
      $$(".dbox", root).forEach(function (d) { var id = d.getAttribute("data-box"); d.classList.toggle("yours", m.yours.indexOf(id) > -1); $(".where", d).textContent = m.where[id]; });
      $$(".deploy-facts dd", root).forEach(function (dd, i) { dd.style.opacity = 0; setTimeout(function () { dd.textContent = m.f[i]; dd.style.opacity = 1; }, RM ? 0 : 160); });
    };
    $$("[data-dep]", root).forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-dep")); }); });
    set("cloud");
  });

  /* ---------- scroll story: one call, step by step, with optional sound ----------
     Sound is off until the visitor asks for it (browsers block audio before a tap).
     Voices come from the browser's own speech engine. To use recorded audio instead,
     put files at <data-audio>story-<step>-<line>.mp3 and set data-audio on [data-story]. */
  $$("[data-story]").forEach(function (root) {
    var stage = $(".stage", root), steps = $$(".s2", root), cards = $$(".st-card", stage), bubs = $$(".bub2", stage);
    var rail = $$(".st-rail li", stage), status = $(".st-status", stage), clock = $(".st-time", stage), soundBtn = $("[data-story-sound]", stage);
    var audioDir = root.getAttribute("data-audio");
    var LAST = steps.length - 1, cur = -1, sound = false, auto = false, autoScroll = 0, token = 0;
    var TIMES = ["00:00", "00:01", "00:06", "00:13", "00:15", "00:17", "00:24", "00:29", "00:04"];
    var STATUS = ["Incoming call", "Pursync on the call", "Pursync on the call", "Pursync on the call", "Pursync on the call", "Pursync on the call", "Resolved on the call", "Call logged", "Handed to an officer"];
    var LINES = {
      0: [{ s: "ring" }],
      1: [{ who: "ai", t: "Hello, this is Pursync, an automated assistant. This call is recorded. How can I help?" }],
      2: [{ who: "caller", t: "I paid my property tax online on Monday, but I never got the receipt." }],
      3: [{ who: "ai", t: "I can check that. What's your property ID?" }, { who: "caller", t: "P T, zero four seven one, two two zero nine." }],
      4: [{ s: "tick" }],
      5: [{ s: "blip" }],
      6: [{ who: "ai", t: "Your payment came through on Monday. I've sent the receipt to your phone by SMS." }, { s: "sms" }],
      7: [{ s: "tick" }],
      8: [{ who: "caller", t: "This is the third time I'm calling about the streetlight on my road!" }, { who: "ai", t: "I'm sorry. I'm connecting you to an officer now, and I've told them everything." }, { s: "transfer" }]
    };

    /* sound effects, made in the browser */
    var AC = null, bus = null;
    var ac = function () {
      if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); }
      if (AC && AC.state === "suspended") AC.resume();
      return AC;
    };
    var tone = function (freqs, at, dur, vol) {
      var a = ac(); if (!a) return;
      if (!bus) { bus = a.createGain(); bus.connect(a.destination); }
      var t0 = a.currentTime + at, g = a.createGain();
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      g.gain.setValueAtTime(vol, t0 + dur - 0.03); g.gain.linearRampToValueAtTime(0, t0 + dur); g.connect(bus);
      freqs.forEach(function (f) { var o = a.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(g); o.start(t0); o.stop(t0 + dur + 0.05); });
    };
    var SFX = {
      ring: function () { [0, 0.6, 2, 2.6].forEach(function (t) { tone([400, 450], t, 0.4, 0.07); }); return 3.3; },
      tick: function () { [0, 0.13, 0.26].forEach(function (t) { tone([1700], t, 0.04, 0.03); }); return 0.6; },
      blip: function () { tone([880], 0, 0.09, 0.05); tone([1320], 0.12, 0.1, 0.045); return 0.7; },
      sms: function () { tone([1046], 0, 0.12, 0.06); tone([1568], 0.15, 0.2, 0.05); return 0.6; },
      transfer: function () { tone([660], 0, 0.15, 0.05); tone([550], 0.2, 0.15, 0.05); tone([440], 0.4, 0.3, 0.05); return 1; }
    };
    var SFX_LEN = { ring: 3.3, tick: 0.6, blip: 0.7, sms: 0.6, transfer: 1 };

    /* voices */
    var synth = window.speechSynthesis || null, V = { ai: null, caller: null }, curAudio = null;
    var pick = function (list, re) { return list.filter(function (v) { return re.test(v.name); })[0]; };
    var loadVoices = function () {
      if (!synth) return;
      var vs = synth.getVoices(); if (!vs.length) return;
      var en = vs.filter(function (v) { return /^en/i.test(v.lang); }), inn = en.filter(function (v) { return /IN/.test(v.lang); });
      V.ai = pick(inn, /veena|isha|heera|neerja|female/i) || inn[0] || pick(en, /samantha|zira|aria|female|karen|moira/i) || en[0] || vs[0];
      V.caller = pick(inn, /rishi|ravi|prabhat|male/i) || inn.filter(function (v) { return v !== V.ai; })[0] || pick(en, /daniel|david|guy|male|alex|fred/i) || en.filter(function (v) { return v !== V.ai; })[0] || V.ai;
    };
    if (synth) { loadVoices(); if ("onvoiceschanged" in synth) synth.addEventListener("voiceschanged", loadVoices); }
    var tts = function (l, done) {
      if (!synth) { setTimeout(done, 900 + l.t.length * 55); return; }
      var u = new SpeechSynthesisUtterance(l.t), fin = false, guard;
      var end = function () { if (fin) return; fin = true; clearTimeout(guard); done(); };
      u.voice = V[l.who] || null; u.lang = (u.voice && u.voice.lang) || "en-IN";
      u.rate = l.who === "caller" ? 1.04 : 1; u.pitch = l.who === "caller" ? (V.caller === V.ai ? 0.75 : 1) : 1.08;
      u.onend = end; u.onerror = end; guard = setTimeout(end, 2000 + l.t.length * 90);
      synth.speak(u);
    };
    var say = function (l, step, idx, done) {
      if (!sound) { setTimeout(done, RM ? 600 : 900 + l.t.length * 55); return; }
      if (audioDir) {
        var a = curAudio = new Audio(audioDir + "story-" + step + "-" + idx + ".mp3"), fin = false;
        var end = function () { if (fin) return; fin = true; done(); };
        a.onended = end; a.onerror = function () { if (fin) return; fin = true; tts(l, done); };
        a.play().catch(function () { if (fin) return; fin = true; tts(l, done); });
        return;
      }
      tts(l, done);
    };
    var hush = function () {
      token++;
      if (synth) synth.cancel();
      if (curAudio) { curAudio.onended = curAudio.onerror = null; curAudio.pause(); curAudio = null; }
      if (bus) { bus.disconnect(); bus = null; }
      bubs.forEach(function (b) { b.classList.remove("speaking"); });
    };
    var playStep = function (n, after) {
      hush();
      var my = token, lines = LINES[n] || [], mine = bubs.filter(function (b) { return +b.getAttribute("data-from") === n; }), i = 0, bi = 0;
      var next = function () {
        if (my !== token) return;
        var l = lines[i], idx = i; i++;
        if (!l) { if (after) after(); return; }
        if (l.s) { var d = sound ? SFX[l.s]() : SFX_LEN[l.s]; setTimeout(next, d * 1000 + 150); return; }
        var b = mine[bi++]; if (b) b.classList.add("speaking");
        say(l, n, idx, function () { if (b) b.classList.remove("speaking"); setTimeout(next, 280); });
      };
      next();
    };

    /* what the stage shows */
    var show = function (n) {
      cur = n;
      stage.setAttribute("data-step", n);
      stage.setAttribute("data-state", n === 0 ? "ring" : n === LAST ? "hand" : "live");
      status.textContent = STATUS[n] || ""; clock.textContent = TIMES[n] || "";
      cards.forEach(function (c) { c.classList.toggle("on", +c.getAttribute("data-card") === n); });
      bubs.forEach(function (b) { var on = n >= +b.getAttribute("data-from") && n <= +b.getAttribute("data-to"); if (on !== b.classList.contains("on")) b.classList.toggle("on", on); });
      rail.forEach(function (r, k) { r.className = k < n ? "done" : k === n ? "cur" : ""; });
      steps.forEach(function (s, k) { s.classList.toggle("cur", k === n); });
    };
    var setStep = function (n) {
      if (n === cur) return;
      show(n);
      if (auto) playStep(n, advance);
      else if (sound) playStep(n, null);
      else hush();
    };

    /* scrolling */
    var mobile = function () { return window.matchMedia("(max-width: 900px)").matches; };
    var goTo = function (k) {
      var el = steps[k], top = el.getBoundingClientRect().top + window.pageYOffset;
      var y = mobile() ? top - window.innerHeight * 0.7 + 12 : top - (window.innerHeight - el.offsetHeight) / 2;
      autoScroll = Date.now();
      window.scrollTo({ top: Math.max(0, y), behavior: RM ? "auto" : "smooth" });
    };
    var advance = function () {
      if (!auto) return;
      if (cur >= LAST) { stopAuto(); return; }
      setTimeout(function () { if (!auto) return; var k = cur + 1; goTo(k); setStep(k); }, 700);
    };
    var playBtns = $$("[data-story-play]");
    var setPlayLabels = function () {
      playBtns.forEach(function (b) { if (!b._label) b._label = b.innerHTML; b.innerHTML = auto ? '<span class="pause" aria-hidden="true"></span>Stop the call' : b._label; });
    };
    var stopAuto = function () { if (!auto) return; auto = false; setPlayLabels(); };
    var setSound = function (on) {
      sound = on;
      soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
      $(".lbl", soundBtn).textContent = on ? "Sound on" : "Sound off";
      $(".spk", soundBtn).innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>' + (on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>') + "</svg>";
    };
    var unlock = function () {
      ac();
      if (synth) { loadVoices(); var u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); }
    };
    setSound(false);
    soundBtn.addEventListener("click", function () {
      if (!sound) { unlock(); setSound(true); if (cur >= 0) playStep(cur, auto ? advance : null); }
      else { setSound(false); hush(); if (auto) playStep(cur, advance); }
    });
    var startAuto = function () { unlock(); setSound(true); auto = true; setPlayLabels(); cur = -1; goTo(0); setStep(0); };
    root._play = startAuto;
    playBtns.forEach(function (b) {
      b.addEventListener("click", function () { if (auto) { stopAuto(); hush(); return; } startAuto(); });
    });
    ["wheel", "touchmove"].forEach(function (ev) { window.addEventListener(ev, function () { if (auto && Date.now() - autoScroll > 300) { stopAuto(); } }, { passive: true }); });
    window.addEventListener("keydown", function (e) { if (auto && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) stopAuto(); });

    /* which step is in the reading band */
    var io = null;
    var watch = function () {
      if (io) io.disconnect();
      if (!("IntersectionObserver" in window)) { show(0); return; }
      io = new IntersectionObserver(function (es) {
        if (auto && Date.now() - autoScroll < 1400) return;
        es.forEach(function (e) { if (e.isIntersecting) setStep(steps.indexOf(e.target)); });
      }, { rootMargin: mobile() ? "-70% 0px -18% 0px" : "-48% 0px -48% 0px" });
      steps.forEach(function (s) { io.observe(s); });
    };
    show(0); watch();
    var mq = window.matchMedia("(max-width: 900px)");
    if (mq.addEventListener) mq.addEventListener("change", watch);
    onView(root, function (v) { if (!v && !auto) hush(); }, 0);
    window.addEventListener("pagehide", hush);
  });

  /* ---------- language rotator ---------- */
  $$("[data-lang]").forEach(function (root) {
    var L = [
      ["English", "Hello! How can I help you today?", "ltr"],
      ["हिन्दी", "नमस्ते! आज मैं आपकी क्या मदद कर सकती हूँ?", "ltr"],
      ["తెలుగు", "నమస్కారం! ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?", "ltr"],
      ["தமிழ்", "வணக்கம்! இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?", "ltr"],
      ["ಕನ್ನಡ", "ನಮಸ್ಕಾರ! ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?", "ltr"],
      ["اردو", "السلام علیکم! آج میں آپ کی کیا مدد کر سکتی ہوں؟", "rtl"]
    ];
    var say = $(".say", root), who = $(".who", root), dots = $(".dots", root), i = 0, timer = null, visible = false, user = false;
    dots.innerHTML = L.map(function (l, k) { return '<button type="button" aria-pressed="' + (k === 0) + '" lang="">' + esc(l[0]) + "</button>"; }).join("");
    var show = function (k) {
      i = k; var l = L[k];
      who.textContent = "Pursync · " + l[0];
      say.innerHTML = '<span dir="' + l[2] + '">' + esc(l[1]) + "</span>";
      $$("button", dots).forEach(function (b, j) { b.setAttribute("aria-pressed", j === k ? "true" : "false"); });
    };
    var loop = function () { clearTimeout(timer); if (user || RM || !visible) return; timer = setTimeout(function () { show((i + 1) % L.length); loop(); }, 2600); };
    $$("button", dots).forEach(function (b, k) { b.addEventListener("click", function () { user = true; clearTimeout(timer); show(k); }); });
    show(0);
    onView(root, function (v) { visible = v; if (v) loop(); else clearTimeout(timer); });
  });

  /* ---------- masking demo ---------- */
  $$("[data-mask]").forEach(function (root) {
    $$("[data-mask-btn]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var m = b.getAttribute("data-mask-btn") === "stored";
        root.classList.toggle("masked", m);
        $$("[data-mask-btn]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
  });

  /* ---------- generic tabs (stepper, lifecycle) ---------- */
  $$("[data-tabs]").forEach(function (root) {
    var tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    var sel = function (k, focus) {
      tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === k ? "true" : "false"); t.tabIndex = j === k ? 0 : -1; });
      panels.forEach(function (p, j) { p.hidden = j !== k; });
      if (focus) tabs[k].focus();
    };
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { sel(k); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); sel((k + 1) % tabs.length, true); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); sel((k + tabs.length - 1) % tabs.length, true); }
      });
    });
    sel(0);
  });

  /* ---------- rush hour explorer (shapes are illustrative) ---------- */
  $$("[data-rush]").forEach(function (root) {
    var R = [
      { n: "Municipal services", h: "The due date brings everyone at once.", p: "Tax and bill questions pile up in the morning, and complaints carry on into the evening.", q: "Your complaint is logged. I've sent the number to your phone.", o: ["Payment status shared", "Complaints logged", "Documents listed by SMS", "Disputes sent to an officer"], open: [10, 17], v: [1,1,0,0,0,1,3,5,7,8,10,10,9,7,7,6,6,7,7,6,5,4,2,1] },
      { n: "Hospitals and clinics", h: "Everyone wants the first slot.", p: "Booking calls arrive before the desk opens. Anything urgent goes straight to staff.", q: "Saturday morning is free. Shall I book it for you?", o: ["Appointments booked", "Appointments moved", "Doctor timings shared", "Urgent calls put through"], open: [9, 18], v: [2,1,1,1,2,4,7,10,10,9,8,6,5,4,5,6,6,7,7,6,5,4,3,2] },
      { n: "Electricity and water", h: "One fault, and the whole street calls.", p: "Outages don't keep office hours. The evening is when people notice, and when they all ring.", q: "We know about the fault. I'll text you when power is back.", o: ["Outages reported", "Restore alerts set up", "Bill questions answered", "Hazards put through at once"], open: [10, 17], v: [3,2,2,1,2,3,4,5,5,5,5,5,4,4,4,5,6,7,9,10,10,9,7,5] },
      { n: "Colleges", h: "Results day fills every line.", p: "Students ask during the day. Parents call after work, when the office has closed.", q: "Your documents are verified. Counselling is the next step.", o: ["Application status shared", "Fee questions answered", "Dates and documents sent", "Special cases to the office"], open: [9, 16], v: [1,0,0,0,0,0,1,3,5,8,10,9,8,6,6,6,6,7,8,9,8,6,4,2] },
      { n: "IT helpdesks", h: "Monday, nine o'clock, nobody can log in.", p: "The same access problems open every day. Late shifts need help too.", q: "I've raised a ticket with the steps we already tried.", o: ["Access requests raised", "First fixes tried", "Ticket status shared", "Outages sent to engineers"], open: [9, 18], v: [2,2,1,1,1,2,3,6,9,10,9,7,5,6,7,6,5,4,4,3,3,3,3,2] }
    ];
    var tabs = $(".rush-tabs", root), chart = $(".rush-chart", root), panel = $(".rush-panel", root), cur = 0, timer = null, vis = false, user = false;
    tabs.innerHTML = R.map(function (r, i) { return '<button type="button" role="tab" id="rt' + i + '" aria-controls="rush-panel">' + esc(r.n) + "</button>"; }).join("");
    panel.id = "rush-panel";
    for (var k = 0; k < 24; k++) { var b = document.createElement("i"); b.style.transitionDelay = k * 14 + "ms"; chart.appendChild(b); }
    var bars = $$("i", chart), btns = $$("button", tabs);
    var show = function (i) {
      cur = i; var r = R[i];
      btns.forEach(function (x, j) { x.setAttribute("aria-selected", j === i ? "true" : "false"); x.tabIndex = j === i ? 0 : -1; });
      panel.setAttribute("aria-labelledby", "rt" + i);
      $("h3", root).textContent = r.h; $(".rush-p", root).textContent = r.p; $("blockquote p", root).textContent = "“" + r.q + "”";
      $(".rush-out", root).innerHTML = r.o.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("");
      bars.forEach(function (x, h) { x.style.height = 4 + r.v[h] * 9.6 + "%"; x.className = h >= r.open[0] && h < r.open[1] ? "" : "off"; });
      chart.setAttribute("aria-label", "Illustration of how calls to " + r.n.toLowerCase() + " could spread over a day. " + r.p);
    };
    var loop = function () { clearTimeout(timer); if (user || RM || !vis) return; timer = setTimeout(function () { show((cur + 1) % R.length); loop(); }, 5200); };
    btns.forEach(function (x, i) {
      x.addEventListener("click", function () { user = true; clearTimeout(timer); show(i); });
      x.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); user = true; clearTimeout(timer); show((i + d + R.length) % R.length); btns[cur].focus(); }
      });
    });
    show(0);
    onView(root, function (v) { vis = v; if (v) loop(); else clearTimeout(timer); });
  });

  /* ---------- contact form ---------- */
  var form = $("form[data-contact]");
  if (form) {
    var TOPICS = {
      demo: { hint: "Tell us what kind of calls your office gets and which languages your callers use. We'll show you how Pursync would handle them.", detail: "Your calls, languages and current setup" },
      it: { hint: "A short description of your current setup and what you want to change is enough to start.", detail: "Current setup and goals" },
      other: { hint: "Tell us which service you need, and we will get back to you.", detail: "Your message" }
    };
    var hint = $("[data-hint]", form), detailLabel = $("[data-detail-label]", form), status = $(".form-status", form.parentNode);
    var setTopic = function (k) { if (!hint) return; var t = TOPICS[k] || TOPICS.demo; hint.textContent = t.hint; detailLabel.textContent = t.detail; };
    $$('input[name="topic"]', form).forEach(function (r) { r.addEventListener("change", function () { setTopic(r.value); }); });
    var q = new URLSearchParams(location.search).get("topic");
    if (q && TOPICS[q]) { var r = $('input[name="topic"][value="' + q + '"]', form); if (r) r.checked = true; }
    setTopic(($('input[name="topic"]:checked', form) || {}).value);

    var rules = {
      name: function (v) { return v.trim().length >= 2 || "Please enter your name."; },
      org: function (v) { return v.trim().length >= 2 || "Please enter your department or company."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address."; },
      phone: function (v) { return (v.trim() === "" && !form.elements.phone.required) || /^[+()\d\s-]{8,20}$/.test(v.trim()) || "Please enter a valid phone number."; },
      detail: function (v) { return v.trim().length >= (hint ? 10 : 3) || "A sentence or two helps us reply with something useful."; }
    };
    Object.keys(rules).forEach(function (n) { if (!form.elements[n]) delete rules[n]; });
    var check = function (name) {
      var f0 = form.elements[name], f = f0.closest(".field"), msg = rules[name](f0.value), ok = msg === true;
      f.classList.toggle("invalid", !ok); f0.setAttribute("aria-invalid", ok ? "false" : "true");
      $(".err", f).textContent = ok ? "" : msg; return ok;
    };
    Object.keys(rules).forEach(function (n) { form.elements[n].addEventListener("blur", function () { if (form.elements[n].value) check(n); }); });
    var show = function (cls, html) { status.className = "form-status " + cls; status.innerHTML = html; status.hidden = false; status.focus(); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements.website && form.elements.website.value) return;           // honeypot
      var bad = Object.keys(rules).filter(function (n) { return !check(n); });
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      var data = new FormData(form); data.delete("website");
      var topic = $('input[name="topic"]:checked', form), topicLabel = topic ? topic.getAttribute("data-label") : "Enquiry";
      data.set("topic", topicLabel);
      var endpoint = form.getAttribute("data-endpoint"), b = $('button[type="submit"]', form);
      var to = form.getAttribute("data-mailto") || "hr@pursync.in";
      if (!endpoint) {
        var body = ["Topic: " + topicLabel, "Name: " + data.get("name"), data.has("org") ? "Department or company: " + data.get("org") : null, "Email: " + data.get("email"), "Phone: " + (data.get("phone") || "-"), "", data.get("detail")].filter(function (l) { return l !== null; }).join("\n");
        location.href = "mailto:" + to + "?subject=" + encodeURIComponent((form.getAttribute("data-subject") || "Website enquiry") + ": " + topicLabel) + "&body=" + encodeURIComponent(body);
        show("ok", "Your email app should open with the message filled in. If it doesn't, write to <a href=\"mailto:" + to + "\">" + to + "</a>.");
        return;
      }
      var label = b.textContent; b.disabled = true; b.textContent = "Sending…";
      fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r2) { if (!r2.ok) throw new Error(r2.status); form.reset(); setTopic("demo"); show("ok", "Thank you. Your message has reached us, and we'll get back to you soon."); })
        .catch(function () { show("bad", "Sorry, that didn't go through. Please try again, or email <a href=\"mailto:" + to + "\">" + to + "</a>."); })
        .then(function () { b.disabled = false; b.textContent = label; });
    });
  }

  /* ---------- footer year ---------- */
  $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
