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
  // Delegate migrated controls without canceling their native behavior.
  document.addEventListener("click", function (event) {
    var target = event.target;
    var closer = target && target.closest ? target.closest("[data-nx-close]") : null;
    if (closer) {
      var action = closer.getAttribute("data-nx-close");
      var selfOnly = closer.hasAttribute("data-nx-close-self");
      if (!selfOnly || event.target === closer) {
        if (action === "contact") {
          nxCloseContactModal();
          return;
        }
        if (action === "auth") {
          nxCloseAuthModal();
          return;
        }
        if (action === "checkout") {
          nxCloseCheckout();
          return;
        }
        if (action === "dialog") {
          nxCloseDialog();
          return;
        }
      }
    }
    var contact = target && target.closest ? target.closest("[data-nx-contact-category]") : null;
    if (contact) {
      var category = contact.getAttribute("data-nx-contact-category");
      if (category === "Technical Support" || category === "Teknik Destek") {
        event.preventDefault();
        nxOpenContactModal(category);
        return;
      }
    }
    var actionControl = target && target.closest ? target.closest("[data-nx-action]") : null;
    if (actionControl) {
      var actionName = actionControl.getAttribute("data-nx-action");
      if (actionName === "toggle-theme") {
        nxToggleTheme();
        return;
      }
      if (actionName === "open-auth") {
        nxOpenAuthModal();
        return;
      }
      if (actionName === "toggle-password") {
        nxTogglePwVisible();
        return;
      }
      if (actionName === "toggle-auth-mode") {
        nxToggleAuthMode();
        return;
      }
      if (actionName === "forgot-password") {
        nxForgotPassword();
        return;
      }
      if (actionName === "open-billing") {
        nxOpenBilling();
        return;
      }
      if (actionName === "cancel-billing") {
        nxLoadBilling("cancel");
        return;
      }
      if (actionName === "billing-monthly") {
        nxSetBilling("monthly");
        return;
      }
      if (actionName === "billing-yearly") {
        nxSetBilling("yearly");
        return;
      }
      if (actionName === "open-checkout") {
        nxOpenCheckout(event);
        return;
      }
      if (actionName === "open-contact") {
        nxOpenContactModal(actionControl.getAttribute("data-nx-contact-value"));
        return;
      }
      if (actionName === "google-login") {
        nxGoogleLogin();
        return;
      }
      if (actionName === "edit-profile-name") {
        nxEditProfileName();
        return;
      }
      if (actionName === "send-password-reset") {
        nxSendPasswordReset();
        return;
      }
      if (actionName === "change-email") {
        nxChangeEmailPrompt();
        return;
      }
      if (actionName === "sign-out") {
        nxSignOut();
        return;
      }
      if (actionName === "pick-avatar") {
        nxSitePickAvatar();
        return;
      }
      if (actionName === "revert-google-avatar") {
        nxSiteRevertGoogleAvatar();
        return;
      }
      if (actionName === "remove-avatar") {
        nxSiteRemoveAvatar();
        return;
      }
    }
    var faq = target && target.closest ? target.closest(".faq-q") : null;
    if (faq) {
      nxToggleFaq(faq);
      return;
    }
    var link = target && target.closest ? target.closest(".lang-btn[href][lang]") : null;
    var lang = link && link.getAttribute("lang");
    if (!lang) return;
    try {
      localStorage.setItem("nx-lang", lang);
    } catch (e) {}
  });
  // Delegate migrated change controls without canceling their native behavior.
  document.addEventListener("change", function (event) {
    var target = event.target;
    var changeControl = target && target.closest ? target.closest("[data-nx-change]") : null;
    if (changeControl) {
      var changeName = changeControl.getAttribute("data-nx-change");
      if (changeName === "avatar-file") {
        nxSiteAvatarFile(changeControl);
        return;
      }
    }
  });
  // Delegate migrated submits without canceling their native behavior.
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || form.tagName !== "FORM") return;
    var submitName = form.getAttribute("data-nx-submit");
    if (submitName === "auth") {
      nxSubmitAuth(event);
      return;
    }
    if (submitName === "contact") {
      nxSubmitContact(event);
      return;
    }
    if (submitName === "recovery") {
      nxSubmitRecovery(event);
      return;
    }
  });
  // Avatar error events do not bubble; capture them before the target.
  document.addEventListener(
    "error",
    function (event) {
      var image = event.target;
      if (!image || image.tagName !== "IMG" || !image.hasAttribute("data-nx-avatar-fallback"))
        return;
      image.outerHTML = nxUserSvgIcon;
    },
    true,
  );
})();
