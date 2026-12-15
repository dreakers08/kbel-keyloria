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
})();
