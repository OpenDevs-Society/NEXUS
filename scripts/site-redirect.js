(function () {
  var script = document.currentScript;
  var target = script && script.getAttribute("data-nx-target");
  if (!target) return;
  var delay = Number(script.getAttribute("data-nx-delay") || 0);
  var navigate = function () {
    location.replace(target);
  };
  if (delay > 0) setTimeout(navigate, delay);
  else navigate();
})();
