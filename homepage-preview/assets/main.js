/* 익사이팅에듀 — 공통 스크립트 (의존성 없음) */
(function () {
  "use strict";

  /* ---------- 모바일 메뉴 ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.getElementById("mobile-drawer");
  if (toggle && drawer) {
    var setOpen = function (open) {
      drawer.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.documentElement.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setOpen(false);
    });
  }

  /* ---------- 프로그램 카탈로그 필터 ---------- */
  var catRoot = document.querySelector("[data-catalog]");
  if (catRoot) {
    var input = catRoot.querySelector(".cat-search input");
    var chips = Array.prototype.slice.call(catRoot.querySelectorAll(".chip"));
    var groups = Array.prototype.slice.call(catRoot.querySelectorAll(".cat-group"));
    var items = Array.prototype.slice.call(catRoot.querySelectorAll(".cat-item"));
    var empty = catRoot.querySelector(".cat-empty");
    var cat = "all";

    var apply = function () {
      var q = (input ? input.value : "").trim().toLowerCase();
      items.forEach(function (item) {
        var okCat = cat === "all" || item.getAttribute("data-cat") === cat;
        var okText = !q || (item.getAttribute("data-text") || "").toLowerCase().indexOf(q) !== -1;
        item.hidden = !(okCat && okText);
      });
      var shown = 0;
      groups.forEach(function (g) {
        var n = g.querySelectorAll(".cat-item:not([hidden])").length;
        g.hidden = n === 0;
        shown += n;
        var badge = g.querySelector(".cnt");
        if (badge) badge.textContent = n;
      });
      if (empty) empty.hidden = shown !== 0;
    };

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        cat = chip.getAttribute("data-cat");
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", c === chip ? "true" : "false");
        });
        apply();
      });
    });
    if (input) input.addEventListener("input", apply);
  }

  /* ---------- 문의 요청서 ---------- */
  var form = document.getElementById("request-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var select = form.querySelector("#f-program");
    var params = new URLSearchParams(window.location.search);
    if (select && params.get("program")) {
      Array.prototype.forEach.call(select.options, function (o) {
        if (o.value === params.get("program")) select.value = o.value;
      });
    }

    var value = function (id) {
      var el = form.querySelector("#" + id);
      return el && el.value ? el.value.trim() : "";
    };
    var summary = function () {
      var lines = [
        "[익사이팅에듀 강의 문의]",
        "기관명: " + (value("f-org") || "-"),
        "담당자: " + (value("f-name") || "-"),
        "연락처: " + (value("f-tel") || "-"),
        "대상·인원: " + (value("f-target") || "-"),
        "희망 프로그램: " + (select ? select.value : "-"),
        "희망 일시: " + (value("f-date") || "-"),
        "문의 내용: " + (value("f-msg") || "-")
      ];
      return lines.join("\n");
    };
    var ready = function () {
      return value("f-org") || value("f-tel") || value("f-msg");
    };

    var mail = form.querySelector("[data-mail]");
    if (mail) {
      mail.addEventListener("click", function (e) {
        if (!ready()) {
          e.preventDefault();
          status.textContent = "기관명·연락처·문의 내용 중 한 가지 이상 적어 주세요.";
          form.querySelector("#f-org").focus();
          return;
        }
        mail.href =
          "mailto:excitingedu@naver.com?subject=" +
          encodeURIComponent("[강의 문의] " + (value("f-org") || "기관 문의")) +
          "&body=" + encodeURIComponent(summary());
      });
    }

    var copy = form.querySelector("[data-copy]");
    if (copy) {
      copy.addEventListener("click", function () {
        var text = summary();
        var done = function () {
          status.textContent = "문의 내용을 복사했습니다. 구글폼이나 카카오톡에 붙여 넣어 주세요.";
        };
        var fallback = function () {
          var box = form.querySelector(".copy-fallback");
          if (!box) {
            box = document.createElement("textarea");
            box.className = "copy-fallback";
            box.readOnly = true;
            form.appendChild(box);
          }
          box.value = text;
          box.hidden = false;
          box.focus();
          box.select();
          status.textContent = "브라우저가 복사를 막았습니다. 아래 내용을 선택해 복사해 주세요.";
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
          document.body.removeChild(ta);
          if (ok) { done(); } else { fallback(); }
        }
      });
    }
  }

  /* ---------- 스크롤 상태: 헤더 그림자 · 모바일 하단 CTA ---------- */
  var ticking = false;
  var siteHeader = document.querySelector(".site-header");
  var onScroll = function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      document.body.classList.toggle("is-scrolled", window.scrollY > 420);
      if (siteHeader) siteHeader.classList.toggle("is-stuck", window.scrollY > 8);
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 연도 ---------- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());

  /* =========================================================
     릴스 스타일 인터랙션 (2026-12-20)
     - 스포트라이트/틸트, 마그네틱·리플 버튼, FAQ 아코디언 전환
     - GSAP + ScrollTrigger: 히어로 스태거, 섹션 리빌, 패럴랙스, 카운트업
       (GSAP 로드 실패·리듀스드 모션에서도 콘텐츠는 항상 보임)
     ========================================================= */
  var mqReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var mqFine = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;
  var reduceMotion = function () { return !!(mqReduce && mqReduce.matches); };
  var finePointer = function () { return !!(mqFine && mqFine.matches); };

  /* ---------- 스포트라이트 + 미세 틸트 ---------- */
  var glowCards = document.querySelectorAll(
    ".pcard, .icard, .case-card, .mini-card, .net-item, .channel, .stat, .step, .reqform, .promo-panel, .net-card-logo, .figure"
  );
  if (glowCards.length && finePointer()) {
    Array.prototype.forEach.call(glowCards, function (card) {
      var raf = 0, mx = 0, my = 0, w = 1, h = 1;
      var paint = function () {
        raf = 0;
        card.style.setProperty("--mx", mx + "px");
        card.style.setProperty("--my", my + "px");
        if (card.classList.contains("pcard") && !reduceMotion()) {
          card.style.setProperty("--rx", ((0.5 - my / h) * 2.2).toFixed(2) + "deg");
          card.style.setProperty("--ry", ((mx / w - 0.5) * 2.2).toFixed(2) + "deg");
        }
      };
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var r = card.getBoundingClientRect();
        w = r.width || 1; h = r.height || 1;
        mx = e.clientX - r.left; my = e.clientY - r.top;
        if (card.classList.contains("pcard")) card.classList.add("is-tilting");
        if (!raf) raf = window.requestAnimationFrame(paint);
      });
      card.addEventListener("pointerleave", function () {
        if (card.classList.contains("pcard")) {
          card.classList.remove("is-tilting");
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        }
      });
    });
  }

  /* ---------- 마그네틱 버튼 ---------- */
  var magnetics = document.querySelectorAll(".hero-actions .btn, .cta-band .btn, .header-actions .btn-primary");
  if (magnetics.length && finePointer()) {
    Array.prototype.forEach.call(magnetics, function (btn) {
      btn.addEventListener("pointermove", function (e) {
        if (reduceMotion() || (e.pointerType && e.pointerType !== "mouse")) return;
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        var tx = Math.max(-4, Math.min(4, dx * 0.12));
        var ty = Math.max(-3, Math.min(3, dy * 0.2));
        btn.classList.add("is-magnetic");
        btn.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.classList.remove("is-magnetic");
        btn.style.transform = "";
      });
      btn.addEventListener("blur", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- 버튼 리플 ---------- */
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest(".btn") : null;
    if (!btn || reduceMotion()) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 1.1;
    var span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left = (e.clientX - r.left - size / 2) + "px";
    span.style.top = (e.clientY - r.top - size / 2) + "px";
    btn.appendChild(span);
    var drop = function () { if (span.parentNode) span.parentNode.removeChild(span); };
    span.addEventListener("animationend", drop);
    window.setTimeout(drop, 900);
  });

  /* ---------- FAQ 아코디언 부드러운 전환 ---------- */
  var faqEls = document.querySelectorAll(".faq details");
  if (faqEls.length) {
    Array.prototype.forEach.call(faqEls, function (d) {
      var sum = d.querySelector("summary");
      var ans = d.querySelector(".a");
      if (!sum || !ans || !ans.animate) return;
      var busy = false;
      sum.addEventListener("click", function (e) {
        if (reduceMotion()) return;
        e.preventDefault();
        if (busy) return;
        busy = true;
        ans.style.overflow = "hidden";
        var done = function () { ans.style.overflow = ""; busy = false; };
        if (d.open) {
          var ch = ans.scrollHeight;
          var closeAnim = ans.animate(
            [{ height: ch + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
            { duration: 240, easing: "cubic-bezier(.4,0,.2,1)" }
          );
          closeAnim.onfinish = function () { d.open = false; done(); };
          closeAnim.oncancel = done;
        } else {
          d.open = true;
          var oh = ans.scrollHeight;
          var openAnim = ans.animate(
            [{ height: "0px", opacity: 0 }, { height: oh + "px", opacity: 1 }],
            { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" }
          );
          openAnim.onfinish = done;
          openAnim.oncancel = done;
        }
      });
    });
  }

  /* ---------- GSAP 스크롤 모션 (점진적 향상) ---------- */
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap && !reduceMotion()) {
    try {
      var gsap = window.gsap;
      var ST = window.ScrollTrigger;
      gsap.registerPlugin(ST);
      document.documentElement.classList.add("has-motion");

      /* 1) 히어로 요소 스태거 등장 */
      var hero = document.querySelector(".hero");
      if (hero) {
        var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        var add = function (sel, vars, pos) {
          var el = hero.querySelector(sel);
          if (el) tl.from(el, vars, pos);
        };
        add(".hero-kicker", { y: 10, opacity: 0, duration: 0.55 }, 0);
        add(".eyebrow", { y: 14, opacity: 0, duration: 0.6 }, 0.06);
        add("h1", { y: 30, opacity: 0, duration: 0.95 }, "-=.36");
        add(".hero-lead", { y: 20, opacity: 0, duration: 0.8 }, "-=.62");
        add(".hero-actions", { y: 16, opacity: 0, duration: 0.7 }, "-=.62");
        add(".hero-note", { y: 10, opacity: 0, duration: 0.55 }, "-=.55");
        add(".hero-figure .frame", { y: 34, opacity: 0, scale: 0.98, duration: 1.15, clearProps: "transform" }, "-=.98");
        add(".hero-figure figcaption", { y: 10, opacity: 0, duration: 0.55 }, "-=.6");
      }

      /* 2) 섹션·카드 스크롤 등장 */
      var revealSel = ".page-head .inner, .section-head, .statement, .pcard, .icard, .case-card, .mini-card, .step, .net-item, .net-card, .type-block, .figure, .channel, .reqform, .callout, .faq details, .notice-item, .promo-panel, .stat, .cta-inner > div";
      var revealEls = Array.prototype.slice.call(document.querySelectorAll(revealSel));
      revealEls = revealEls.filter(function (el, i) { return revealEls.indexOf(el) === i; });
      if (revealEls.length) {
        gsap.set(revealEls, { opacity: 0, y: 24 });
        ST.batch(revealEls, {
          start: "top 90%",
          once: true,
          interval: 0.09,
          batchMax: 6,
          onEnter: function (batch) {
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true });
          }
        });
      }

      /* 3) 이미지마다 다른 속도의 스크롤 패럴랙스 */
      var prlx = Array.prototype.slice.call(
        document.querySelectorAll(".hero-figure img, .pcard .thumb img, .case-card .thumb img, .figure img")
      );
      var speeds = [4, 7, 3, 5];
      prlx.forEach(function (img, i) {
        var host = img.closest(".thumb, .frame, .figure");
        if (!host) return;
        var sp = speeds[i % speeds.length];
        gsap.set(img, { scale: 1.12, transformOrigin: "50% 50%" });
        gsap.fromTo(img,
          { yPercent: -sp },
          { yPercent: sp, ease: "none",
            scrollTrigger: { trigger: host, start: "top bottom", end: "bottom top", scrub: true } });
      });

      /* 4) 핵심 수치 카운트업 */
      var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
      counters.forEach(function (el) {
        var target = parseInt(el.getAttribute("data-count"), 10);
        if (isNaN(target)) return;
        var start = target > 1900 ? target - 12 : Math.max(0, Math.round(target * 0.5));
        var obj = { v: start };
        el.textContent = String(start);
        ST.create({
          trigger: el, start: "top 94%", once: true,
          onEnter: function () {
            gsap.to(obj, {
              v: target, duration: 1.8, ease: "power3.out",
              onUpdate: function () { el.textContent = String(Math.round(obj.v)); },
              onComplete: function () { el.textContent = String(target); }
            });
          }
        });
      });

      window.addEventListener("load", function () { ST.refresh(); });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { ST.refresh(); });
      }
    } catch (err) {
      /* 모션 초기화에 실패해도 콘텐츠가 숨겨진 채 남지 않도록 해제한다. */
      try {
        window.gsap.set(
          ".page-head .inner, .section-head, .statement, .pcard, .icard, .case-card, .mini-card, .step, .net-item, .net-card, .type-block, .figure, .channel, .reqform, .callout, .faq details, .notice-item, .promo-panel, .stat, .cta-inner > div, .hero .hero-kicker, .hero .eyebrow, .hero h1, .hero-lead, .hero-actions, .hero-note, .hero-figure .frame, .hero-figure figcaption",
          { clearProps: "all" }
        );
      } catch (e2) {}
    }
  }
})();
