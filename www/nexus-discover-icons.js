lucide.createIcons();
// Ev adını gerçek veriden (nexusHousehold) senkronize et
(function () {
  var name = typeof window.getPrimaryHouseholdName === 'function' ? window.getPrimaryHouseholdName() : 'Evim';
  document.querySelectorAll('[data-bind="householdName"]').forEach(function (el) { el.textContent = name; });
})();
