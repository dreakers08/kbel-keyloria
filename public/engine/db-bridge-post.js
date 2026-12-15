(function () {
  var sess = window.__KK_SESSION;
  if (!sess || !sess.student) return;
  var st = sess.student;
  var cls = sess.classroom;
  var syncTimer = null;
  var lastSavedJson = "";

  function buildPayload() {
    var payload = S;
    try {
      if (window.KKS && window.KKS.cur && window.KKS.cur !== "typing" && typeof localBundle === "function") {
        var b = localBundle();
        if (b && b.saves && b.saves[st.id]) {
          payload = Object.assign({}, b.saves[st.id], { stream: window.KKS.cur, streams: S.streams });
        }
      }
    } catch (e) {}
    payload.name = st.firstName;
    return payload;
  }

  function pushSaveNow(keepalive) {
    try {
      var payload = buildPayload();
      var serialized = JSON.stringify(payload);
      if (serialized === lastSavedJson) return;
      lastSavedJson = serialized;
      try {
        window.parent.postMessage({ type: "kk-syncing" }, "*");
      } catch (e) {}
      fetch("/api/student/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ save: payload }),
        keepalive: !!keepalive
      })
        .then(function (r) {
          if (r.ok) {
            try {
              window.parent.postMessage({ type: "kk-saved" }, "*");
            } catch (e) {}
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  if (typeof save === "function") {
    var origSave = save;
    save = function () {
      try {
        if (typeof S !== "undefined" && S) {
          S.name = st.firstName;
        }
      } catch (e) {}
      var out = origSave.apply(this, arguments);
      clearTimeout(syncTimer);
      syncTimer = setTimeout(function () {
        pushSaveNow(false);
      }, 600);
      return out;
    };
  }

  if (typeof results === "function") {
    var origResults = results;
    results = function () {
      var out = origResults.apply(this, arguments);
      clearTimeout(syncTimer);
      setTimeout(function () {
        pushSaveNow(false);
      }, 250);
      return out;
    };
  }

  window.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      clearTimeout(syncTimer);
      pushSaveNow(true);
    }
  });

  if (typeof ACT === "object" && ACT) {
    var origAsgSubmit = ACT.asgSubmit;
    if (typeof origAsgSubmit === "function") {
      ACT.asgSubmit = function () {
        clearTimeout(syncTimer);
        pushSaveNow(false);
        return origAsgSubmit.apply(this, arguments);
      };
    }

    ACT.players = function () {
      try {
        window.parent.postMessage({ type: "kk-switch-student" }, "*");
      } catch (e) {}
    };
    ACT.newPlayer = ACT.players;
    ACT.clsLeave = function () {
      if (typeof toast === "function") {
        toast("Managed by your teacher (" + (cls ? cls.name : "Class") + ")");
      }
    };
  }

  try {
    if (typeof S !== "undefined" && S && cls) {
      S.name = st.firstName;
      S.cls = { code: cls.code, name: cls.name, lock: window.CLS_LOCK || {} };
      if (typeof applyPar === "function") applyPar();
      if (typeof renderHome === "function" && typeof screen !== "undefined" && screen === "home") {
        renderHome();
      }
    }
  } catch (e) {}

  /* Balanced zoomed-out wide layout on desktop: fits cleanly in one screen without sticky overlap */
  if (!document.getElementById("kl-widescreen")) {
    var ws = document.createElement("style");
    ws.id = "kl-widescreen";
    ws.textContent = [
      ".app{max-width:min(96%,1580px)!important;padding-inline:20px!important;padding-top:6px!important;padding-bottom:12px!important}",
      "#s-home{transform:none!important;margin-bottom:0!important;width:100%!important;zoom:0.78}",
      "#s-home>.topbar{position:static!important;margin-top:0!important;margin-bottom:8px!important;padding:4px 0!important;background:transparent!important}",
      "#s-home .clsban{max-width:100%!important;width:100%!important;margin:0 0 8px!important;padding:6px 14px!important}",
      "#s-home .pxlogo,#s-home.wide .pxlogo{width:clamp(200px,19vw,270px)!important;margin:0 auto 8px!important}",
      "#s-home .home-grid,#s-home.wide .home-grid{display:grid!important;grid-template-columns:minmax(320px,0.85fr) 1.65fr!important;gap:22px!important;align-items:start!important;width:100%!important}",
      "#s-home .hero-big,#s-home.wide .hero-big{padding-top:2px!important;width:100%!important}",
      "#s-home .hero-big .zk,#s-home.wide .hero-big .zk{width:min(195px,70%)!important}",
      "#s-home .hero-info,#s-home.wide .hero-info{max-width:100%!important;width:100%!important;padding:12px 16px!important;gap:6px!important}",
      "#s-home .tcard{width:100%!important;padding:12px 16px!important;gap:8px!important}",
      "#s-home .hbtns{gap:8px!important}",
      "#s-home .btn{font-size:clamp(18px,1.45vw,22px)!important;padding:8px 14px!important}",
      "#s-home .btn.big{font-size:clamp(19px,1.6vw,24px)!important;padding:10px 18px!important}",
      "@media (max-width:900px){#s-home{zoom:1!important}#s-home .home-grid,#s-home.wide .home-grid{grid-template-columns:1fr!important;gap:14px!important}.app{padding-inline:12px!important}}"
    ].join("\n");
    document.head.appendChild(ws);
  }

  if (typeof fitHome === "function") {
    fitHome = function () {
      var h = document.getElementById("s-home");
      if (!h) return;
      h.style.transform = "";
      h.style.marginBottom = "";
      if (window.innerWidth >= 900) {
        h.classList.add("wide");
        document.body.classList.add("homewide");
      } else {
        h.classList.remove("wide");
        document.body.classList.remove("homewide");
      }
    };
    fitHome();
  }
})();
