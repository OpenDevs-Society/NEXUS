(function () {
  var script = document.currentScript;
  var target = script && script.getAttribute("data-nx-target");
  // These static pages only link to the home or downloads section of a locale.
  var route = /^\/(?:([a-z]{2,3}(?:-[A-Za-z]{2,4})?)\/)?(#downloads)?$/.exec(target || "");
  if (!route || route[0] !== target) return;
  var path = "/" + (route[1] ? encodeURIComponent(route[1]) + "/" : "") + (route[2] ? "#downloads" : "");
  var delay = Number(script.getAttribute("data-nx-delay") || 0);
  var navigate = function () {
    location.replace(path);
  };
  if (delay > 0) setTimeout(navigate, delay);
  else navigate();
})();
