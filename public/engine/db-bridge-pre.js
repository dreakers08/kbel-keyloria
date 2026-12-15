(function () {
  var sess = window.__KK_SESSION;
  if (!sess || !sess.student) return;
  var st = sess.student;
  var cls = sess.classroom;
  var saveObj = sess.save && typeof sess.save === "object" ? sess.save : {};

  saveObj.name = st.firstName;
  if (!saveObj.hero) saveObj.hero = st.avatar || "pop";

  var lock = {
    math: cls && cls.allowMath === false ? 0 : 1,
    spell: cls && cls.allowSpell === false ? 0 : 1
  };
  if (cls && cls.focusMode) {
    lock.arc = 0;
    lock.shop = 0;
    lock.roam = 0;
    lock.fx = 0;
  }

  if (cls) {
    saveObj.cls = {
      code: cls.code,
      name: cls.name,
      lock: lock
    };
    window.CLS_LOCK = lock;
  }

  try {
    localStorage.setItem("kk-profiles", JSON.stringify({ list: [st.id], cur: st.id }));
    localStorage.setItem("keyling-quest-v1-" + st.id, JSON.stringify(saveObj));
  } catch (e) {
    console.warn("[db-bridge-pre]", e);
  }
})();
