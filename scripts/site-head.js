(function () {
  try {
    var d = "light",
      t = null;
    try {
      t = localStorage.getItem("nx-site-theme");
    } catch (e) {}
    if (t === "dark" || t === "light") d = t;
    else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
      d = "dark";
    document.documentElement.setAttribute("data-theme", d);
  } catch (e) {}
  try {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    var reload = nav && nav.type === "reload";
    if (reload) {
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      scrollTo(0, 0);
    } else if (location.hash) {
      document.addEventListener("DOMContentLoaded", function () {
        var id = location.hash.slice(1);
        var el = id && document.getElementById(id);
        if (el) el.scrollIntoView();
      });
    }
  } catch (e) {}
})();
