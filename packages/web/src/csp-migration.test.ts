import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const APP = join(ROOT, "src", "app");
const page = readFileSync(join(APP, "nexus-leave-home-summary.html"), "utf8");
const script = readFileSync(join(APP, "nexus-leave-home-summary-page.js"), "utf8");
const pairPage = readFileSync(join(APP, "nexus-pair.html"), "utf8");
const pairCoreScript = readFileSync(join(APP, "pair-page.js"), "utf8");
const pairPageScript = readFileSync(join(APP, "nexus-pair-page.js"), "utf8");
const accountSecurityPage = readFileSync(join(APP, "nexus-account-security.html"), "utf8");
const accountSecurityScript = readFileSync(join(APP, "nexus-account-security-page.js"), "utf8");
const householdPage = readFileSync(join(APP, "nexus-household.html"), "utf8");
const householdScript = readFileSync(join(APP, "household-page.js"), "utf8");
const chatPage = readFileSync(join(APP, "nexus-chat.html"), "utf8");
const chatScripts = [
  readFileSync(join(APP, "nexus-chat-config.js"), "utf8"),
  readFileSync(join(APP, "nexus-chat-page.js"), "utf8"),
];
const homePage = readFileSync(join(APP, "nexus-home.html"), "utf8");
const homeScripts = [
  readFileSync(join(APP, "nexus-home-hydrate.js"), "utf8"),
  readFileSync(join(APP, "nexus-home-page.js"), "utf8"),
];
const sharedDataScript = readFileSync(join(APP, "data.js"), "utf8");
const smartPage = readFileSync(join(APP, "nexus-smart.html"), "utf8");
const smartScripts = [
  readFileSync(join(APP, "nexus-smart-config.js"), "utf8"),
  readFileSync(join(APP, "nexus-smart-hydrate.js"), "utf8"),
  readFileSync(join(APP, "nexus-smart-page.js"), "utf8"),
];
const devicePage = readFileSync(join(APP, "nexus-device.html"), "utf8");
const deviceScript = readFileSync(join(APP, "nexus-device-page.js"), "utf8");
const scenePageNames = [
  "nexus-away-home.html",
  "nexus-good-morning.html",
  "nexus-leave-home.html",
  "nexus-night-security.html",
  "nexus-sleep-mode.html",
  "nexus-cleaning-start.html",
  "nexus-home-health.html",
  "nexus-privacy-mode.html",
  "nexus-room-comfort.html",
  "nexus-sleep-prep.html",
  "nexus-welcome-home.html",
];
const scenePages = scenePageNames.map((name) => readFileSync(join(APP, name), "utf8"));
const sceneScript = readFileSync(join(APP, "scene-page-icons.js"), "utf8");
const boardPage = readFileSync(join(APP, "nexus-board.html"), "utf8");
const boardScript = readFileSync(join(APP, "nexus-board-page.js"), "utf8");
const logsPage = readFileSync(join(APP, "nexus-logs.html"), "utf8");
const logsScript = readFileSync(join(APP, "nexus-logs-page.js"), "utf8");
const servicesPage = readFileSync(join(APP, "nexus-services.html"), "utf8");
const servicesScript = readFileSync(join(APP, "nexus-services-page.js"), "utf8");
const smartAppPage = readFileSync(join(APP, "nexus-smart-app-detail.html"), "utf8");
const smartAppScript = readFileSync(join(APP, "nexus-smart-app-detail-page.js"), "utf8");
const ordersPage = readFileSync(join(APP, "nexus-orders.html"), "utf8");
const ordersScript = readFileSync(join(APP, "nexus-orders-page.js"), "utf8");
const familyChatPage = readFileSync(join(APP, "nexus-family-chat.html"), "utf8");
const familyChatScript = readFileSync(join(APP, "family-chat-page.js"), "utf8");
const schedulePage = readFileSync(join(APP, "nexus-home-schedule.html"), "utf8");
const scheduleScript = readFileSync(join(APP, "nexus-home-schedule-page.js"), "utf8");
const moviePage = readFileSync(join(APP, "nexus-movie-mode.html"), "utf8");
const movieScript = readFileSync(join(APP, "nexus-movie-mode-page.js"), "utf8");
const airQualityPage = readFileSync(join(APP, "nexus-air-quality.html"), "utf8");
const airQualityScript = readFileSync(join(APP, "nexus-air-quality-page.js"), "utf8");
const carplayPage = readFileSync(join(APP, "nexus-carplay.html"), "utf8");
const carplayScript = readFileSync(join(APP, "nexus-carplay-page.js"), "utf8");
const aiProtectPage = readFileSync(join(APP, "nexus-ai-protect.html"), "utf8");
const aiProtectScript = readFileSync(join(APP, "nexus-ai-protect-page.js"), "utf8");
const guestPage = readFileSync(join(APP, "nexus-guest-mode.html"), "utf8");
const guestScript = readFileSync(join(APP, "nexus-guest-mode-page.js"), "utf8");
const networkPage = readFileSync(join(APP, "nexus-home-network.html"), "utf8");
const networkScript = readFileSync(join(APP, "nexus-home-network-page.js"), "utf8");
const cardsPage = readFileSync(join(APP, "nexus-cards.html"), "utf8");
const cardsScript = readFileSync(join(APP, "nexus-cards-page.js"), "utf8");
const forgotPasswordPage = readFileSync(join(APP, "nexus-forgot-password.html"), "utf8");
const forgotPasswordScript = readFileSync(join(APP, "nexus-forgot-password-page.js"), "utf8");
const energyDevicesPage = readFileSync(join(APP, "nexus-energy-devices.html"), "utf8");
const energyDevicesScript = readFileSync(join(APP, "nexus-energy-devices-page.js"), "utf8");
const dndPage = readFileSync(join(APP, "nexus-dnd.html"), "utf8");
const dndConfig = readFileSync(join(APP, "nexus-dnd-config.js"), "utf8");
const dndScript = readFileSync(join(APP, "nexus-dnd-page.js"), "utf8");
const menuPage = readFileSync(join(APP, "nexus-menu.html"), "utf8");
const menuConfig = readFileSync(join(APP, "nexus-menu-config.js"), "utf8");
const menuScript = readFileSync(join(APP, "nexus-menu-page.js"), "utf8");
const webPage = readFileSync(join(APP, "nexus-web.html"), "utf8");
const webGuard = readFileSync(join(APP, "nexus-web-guard.js"), "utf8");
const webScript = readFileSync(join(APP, "nexus-web-page.js"), "utf8");
const homekitPage = readFileSync(join(APP, "nexus-homekit.html"), "utf8");
const homekitScripts = [
  "nexus-homekit-platform.js",
  "nexus-homekit-desktop-bridge.js",
  "nexus-homekit-page.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const roomScenesPage = readFileSync(join(APP, "nexus-room-scenes.html"), "utf8");
const roomScenesScripts = [
  "nexus-room-scenes-storage.js",
  "nexus-room-scenes-page.js",
  "nexus-room-scenes-icons.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const feedbackPage = readFileSync(join(APP, "nexus-feedback.html"), "utf8");
const feedbackScript = readFileSync(join(APP, "nexus-feedback-page.js"), "utf8");
const instantNotificationsPage = readFileSync(
  join(APP, "nexus-instant-notifications.html"),
  "utf8",
);
const instantNotificationsScripts = [
  "nexus-instant-notifications-page.js",
  "nexus-instant-notifications-push.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const scenarioSettingsPage = readFileSync(join(APP, "nexus-scenario-settings.html"), "utf8");
const scenarioSettingsScripts = [
  "nexus-scenario-settings-compat.js",
  "nexus-scenario-settings-page.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const setupCodePage = readFileSync(join(APP, "nexus-setup-code.html"), "utf8");
const setupCodeScripts = ["nexus-setup-code-config.js", "nexus-setup-code-page.js"].map((file) =>
  readFileSync(join(APP, file), "utf8"),
);
const multiVideoPage = readFileSync(join(APP, "nexus-multi-video.html"), "utf8");
const multiVideoScripts = ["nexus-multi-video-page.js", "nexus-multi-video-icons.js"].map((file) =>
  readFileSync(join(APP, file), "utf8"),
);
const onboardingPage = readFileSync(join(APP, "nexus-onboarding.html"), "utf8");
const onboardingScripts = ["nexus-onboarding-page.js", "nexus-onboarding-mockups.js"].map((file) =>
  readFileSync(join(APP, file), "utf8"),
);
const billingPage = readFileSync(join(APP, "nexus-billing.html"), "utf8");
const billingScript = readFileSync(join(APP, "nexus-billing-page.js"), "utf8");
const messagesPage = readFileSync(join(APP, "nexus-messages.html"), "utf8");
const messagesScript = readFileSync(join(APP, "nexus-messages-page.js"), "utf8");
const deviceUpdatesPage = readFileSync(join(APP, "nexus-device-updates.html"), "utf8");
const deviceUpdatesScripts = ["nexus-device-updates-page.js", "nexus-device-updates-toast.js"].map(
  (file) => readFileSync(join(APP, file), "utf8"),
);
const mapPage = readFileSync(join(APP, "nexus-map.html"), "utf8");
const mapScript = readFileSync(join(APP, "nexus-map-page.js"), "utf8");
const discoverPage = readFileSync(join(APP, "nexus-discover.html"), "utf8");
const discoverScripts = [
  "nexus-discover-hydrate.js",
  "nexus-discover-icons.js",
  "nexus-discover-page.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const lightingPage = readFileSync(join(APP, "nexus-lighting-master.html"), "utf8");
const lightingScripts = ["nexus-lighting-master-page.js", "nexus-lighting-master-icons.js"].map(
  (file) => readFileSync(join(APP, file), "utf8"),
);
const siriPage = readFileSync(join(APP, "nexus-siri-shortcuts.html"), "utf8");
const siriScripts = [
  "nexus-siri-platform.js",
  "nexus-siri-storage.js",
  "nexus-siri-shortcuts-page.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const energyStrategyPage = readFileSync(join(APP, "nexus-energy-strategy.html"), "utf8");
const energyStrategyScript = readFileSync(join(APP, "nexus-energy-strategy-page.js"), "utf8");
const energyPage = readFileSync(join(APP, "nexus-energy.html"), "utf8");
const energyPageScripts = [
  readFileSync(join(APP, "nexus-energy-page.js"), "utf8"),
  readFileSync(join(APP, "nexus-energy-metrics.js"), "utf8"),
];
const energyPlanScript = readFileSync(join(APP, "nexus-energy-plan.js"), "utf8");
const sharedUiCss = readFileSync(join(ROOT, "css", "nexus-ui.css"), "utf8");
const registerPage = readFileSync(join(APP, "nexus-register.html"), "utf8");
const registerScripts = [
  "nexus-register-oauth.js",
  "nexus-register-icons.js",
  "nexus-register-password.js",
  "nexus-register-page.js",
].map((file) => readFileSync(join(APP, file), "utf8"));
const userInfoPage = readFileSync(join(APP, "nexus-user-info.html"), "utf8");
const userInfoScript = readFileSync(join(APP, "nexus-user-info-page.js"), "utf8");
const skillsPage = readFileSync(join(APP, "nexus-skills.html"), "utf8");
const skillsPageScript = readFileSync(join(APP, "nexus-skills-page.js"), "utf8");
const sharedSkillsScript = readFileSync(join(APP, "skills-page.js"), "utf8");
const plusPage = readFileSync(join(APP, "nexus-plus.html"), "utf8");
const plusScript = readFileSync(join(APP, "nexus-plus-page.js"), "utf8");
const integrationsPage = readFileSync(join(APP, "nexus-integrations.html"), "utf8");
const integrationsScript = readFileSync(join(APP, "integrations-page.js"), "utf8");
const scanPage = readFileSync(join(APP, "nexus-scan.html"), "utf8");
const scanScript = readFileSync(join(APP, "nexus-scan-page.js"), "utf8");
const programPage = readFileSync(join(APP, "nexus-program.html"), "utf8");
const programScript = readFileSync(join(APP, "nexus-program-page.js"), "utf8");
const sharedState = readFileSync(join(APP, "smart-card-detail-state.js"), "utf8");
const sharedScene = readFileSync(join(APP, "smart-scene-page.js"), "utf8");
const controls = readFileSync(join(APP, "device-controls.js"), "utf8");
const deviceRow = sharedState.slice(
  sharedState.indexOf("function deviceRow"),
  sharedState.indexOf("function sectionHtml"),
);

describe("leave-home summary CSP pilot", () => {
  it("allows only external scripts on the page", () => {
    expect(page).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(page).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(page).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(page).toContain('src="nexus-leave-home-summary-page.js"');
  });

  it("keeps the original back behavior and initializes icons externally", () => {
    expect(script).toContain('addEventListener("click"');
    expect(script).toContain("window.history.back()");
    expect(script).toContain("window.lucide.createIcons()");
  });

  it("keeps dynamically rendered device rows free of inline event handlers", () => {
    expect(deviceRow).toContain("data-image-fallback");
    expect(deviceRow).not.toMatch(/onerror\s*=/i);
    expect(sharedState).toMatch(/image\.addEventListener\(\s*["']error["']/);
    expect(sharedState).not.toMatch(/onerror\s*=\s*["']/i);
    expect(controls).toContain('data-image-fallback="display"');
    expect(controls).toContain('document.addEventListener("error"');
  });

  it("ships the page script in the web mirror", () => {
    expect(readFileSync(join(ROOT, "www", "nexus-leave-home-summary-page.js"), "utf8")).toBe(
      script,
    );
  });
});

describe("template scene CSP", () => {
  it("uses a strict script policy and external page code on every template scene", () => {
    for (const scenePage of scenePages) {
      expect(scenePage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
      expect(scenePage).not.toMatch(/\bon[a-z]+\s*=/i);
      expect(scenePage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
      expect(scenePage).toContain('src="scene-page-icons.js"');
      expect(scenePage).toMatch(/id="(?:back-link|nav-back-link|nav-back-btn)"/);
    }
    expect(sceneScript).toContain("window.lucide.createIcons()");
  });

  it("keeps shared scene image fallback outside HTML event attributes", () => {
    expect(sharedScene).toContain("data-image-fallback");
    expect(sharedScene).toContain("bindImageFallbacks");
    expect(sharedScene).not.toMatch(/onerror\s*=\s*["']/i);
    expect(controls).toContain("img[data-image-fallback]");
  });

  it("precaches strict-CSP page scripts for offline launch", () => {
    const sw = readFileSync(join(APP, "sw.js"), "utf8");
    expect(sw).toContain("nexus-leave-home-summary-page.js");
    expect(sw).toContain("scene-page-icons.js");
    expect(readFileSync(join(ROOT, "www", "scene-page-icons.js"), "utf8")).toBe(sceneScript);
  });
});

describe("household board CSP", () => {
  it("loads board interactions and back navigation from an external script", () => {
    expect(boardPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(boardPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(boardPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(boardPage).toContain('src="nexus-board-page.js"');
    expect(boardScript).toContain("nexusHouseholdCloud");
    expect(boardScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the board script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-board-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-board-page.js"), "utf8")).toBe(boardScript);
  });
});

describe("logs CSP", () => {
  it("loads log rendering and back navigation externally", () => {
    expect(logsPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(logsPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(logsPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(logsPage).toContain('src="nexus-logs-page.js"');
    expect(logsScript).toContain("nexusEvents");
    expect(logsScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the logs script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-logs-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-logs-page.js"), "utf8")).toBe(logsScript);
  });
});

describe("services CSP", () => {
  it("loads service rendering and back navigation externally", () => {
    expect(servicesPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(servicesPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(servicesPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(servicesPage).toContain('src="nexus-services-page.js"');
    expect(servicesScript).toContain("function render()");
    expect(servicesScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the services script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-services-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-services-page.js"), "utf8")).toBe(servicesScript);
  });
});

describe("smart app detail CSP", () => {
  it("loads detail rendering and back behavior externally", () => {
    expect(smartAppPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(smartAppPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(smartAppPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(smartAppPage).toContain('src="nexus-smart-app-detail-page.js"');
    expect(smartAppScript).toContain("getSmartPromptById");
    expect(smartAppScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the detail script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-smart-app-detail-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-smart-app-detail-page.js"), "utf8")).toBe(
      smartAppScript,
    );
  });
});

describe("orders CSP", () => {
  it("loads order rendering and back behavior externally", () => {
    expect(ordersPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(ordersPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(ordersPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(ordersPage).toContain('src="nexus-orders-page.js"');
    expect(ordersScript).toContain("renderPayments");
    expect(ordersScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the orders script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-orders-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-orders-page.js"), "utf8")).toBe(ordersScript);
  });
});

describe("family chat CSP", () => {
  it("uses delegated listeners for static and generated actions", () => {
    expect(familyChatPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(familyChatPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(familyChatPage).toContain('src="family-chat-page.js"');
    expect(familyChatScript).not.toMatch(/onclick\s*=\s*["']/i);
    expect(familyChatScript).toContain("data-family-action");
    expect(familyChatScript).toContain("data-family-avatar-fallback");
    expect(familyChatScript).toContain('summaryClose.addEventListener("click"');
  });
});

describe("home schedule CSP", () => {
  it("loads schedule rendering and back behavior externally", () => {
    expect(schedulePage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(schedulePage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(schedulePage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(schedulePage).toContain('src="nexus-home-schedule-page.js"');
    expect(scheduleScript).toContain("nexusGetItem");
    expect(scheduleScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the schedule script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-home-schedule-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-home-schedule-page.js"), "utf8")).toBe(
      scheduleScript,
    );
  });
});

describe("movie mode CSP", () => {
  it("loads Tailwind configuration and icon setup externally", () => {
    expect(moviePage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(moviePage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(moviePage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(moviePage).toContain('src="nexus-movie-mode-page.js"');
    expect(moviePage).toContain('src="scene-page-icons.js"');
    expect(movieScript).toContain("tailwind.config");
  });

  it("precaches and mirrors the movie mode script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-movie-mode-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-movie-mode-page.js"), "utf8")).toBe(movieScript);
  });
});

describe("air quality CSP", () => {
  it("loads sensor display and back behavior externally", () => {
    expect(airQualityPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(airQualityPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(airQualityPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(airQualityPage).toContain('src="nexus-air-quality-page.js"');
    expect(airQualityPage).toContain('src="scene-page-icons.js"');
    expect(airQualityScript).toContain("renderAirQualityState");
    expect(airQualityScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the air quality script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-air-quality-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-air-quality-page.js"), "utf8")).toBe(
      airQualityScript,
    );
  });
});

describe("CarPlay CSP", () => {
  it("loads the feature gate, back behavior, and icon setup externally", () => {
    expect(carplayPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(carplayPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(carplayPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(carplayPage).toContain('src="nexus-carplay-page.js"');
    expect(carplayScript).toContain("window.NEXUS_FEATURES.carplay");
    expect(carplayScript).toContain('back.addEventListener("click"');
    expect(carplayScript).toContain("setupCarplayPage");
  });

  it("precaches and mirrors the CarPlay script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-carplay-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-carplay-page.js"), "utf8")).toBe(carplayScript);
  });
});

describe("AI Protect CSP", () => {
  it("loads device scan and navigation externally", () => {
    expect(aiProtectPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(aiProtectPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(aiProtectPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(aiProtectPage).toContain('src="nexus-ai-protect-page.js"');
    expect(aiProtectPage).toContain('src="scene-page-icons.js"');
    expect(aiProtectScript).toContain("function renderScan");
    expect(aiProtectScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the AI protect script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-ai-protect-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-ai-protect-page.js"), "utf8")).toBe(
      aiProtectScript,
    );
  });
});

describe("guest mode CSP", () => {
  it("loads page configuration and icons externally", () => {
    expect(guestPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(guestPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(guestPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(guestPage).toContain('src="nexus-guest-mode-page.js"');
    expect(guestPage).toContain('src="scene-page-icons.js"');
    expect(guestScript).toContain("tailwind.config");
  });

  it("precaches and mirrors the guest mode script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-guest-mode-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-guest-mode-page.js"), "utf8")).toBe(guestScript);
  });
});

describe("home network CSP", () => {
  it("loads network scan and navigation externally", () => {
    expect(networkPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(networkPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(networkPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(networkPage).toContain('src="nexus-home-network-page.js"');
    expect(networkScript).toContain('checkAllButton.addEventListener("click", checkAll)');
    expect(networkScript).toContain('back.addEventListener("click"');
  });

  it("precaches and mirrors the home network script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-home-network-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-home-network-page.js"), "utf8")).toBe(
      networkScript,
    );
  });
});

describe("card picker CSP", () => {
  it("uses listeners for picker controls and dynamically rendered rows", () => {
    expect(cardsPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(cardsPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(cardsPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(cardsPage).toContain('src="nexus-cards-page.js"');
    expect(cardsScript).toContain('data-toggle="${encodeURIComponent(String(id))}"');
    expect(cardsScript).toContain("getElementById('picker-commit')");
    expect(cardsScript).toContain("getElementById('picker-cancel')");
    expect(cardsScript).toContain("pickerList.addEventListener('click'");
  });

  it("precaches and mirrors the card picker script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-cards-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-cards-page.js"), "utf8")).toBe(cardsScript);
  });
});

describe("forgot password CSP", () => {
  it("uses external script listeners for reset, save, and back actions", () => {
    expect(forgotPasswordPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(forgotPasswordPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(forgotPasswordPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(forgotPasswordPage).toContain('src="nexus-forgot-password-page.js"');
    expect(forgotPasswordScript).toContain("addEventListener('click', handleReset)");
    expect(forgotPasswordScript).toContain("addEventListener('click', saveNewPassword)");
    expect(forgotPasswordScript).toContain("getElementById('forgot-back')");
  });

  it("precaches and mirrors the page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-forgot-password-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-forgot-password-page.js"), "utf8")).toBe(
      forgotPasswordScript,
    );
  });
});

describe("energy devices CSP", () => {
  it("uses delegated listeners for selection and reset actions", () => {
    expect(energyDevicesPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(energyDevicesPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(energyDevicesPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(energyDevicesPage).toContain('src="nexus-energy-devices-page.js"');
    expect(energyDevicesScript).toContain('data-energy-toggle="true"');
    expect(energyDevicesScript).toContain("addEventListener('click', resetSelection)");
    expect(energyDevicesScript).toContain("closest('[data-energy-toggle]')");
  });

  it("precaches and mirrors the page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-energy-devices-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-energy-devices-page.js"), "utf8")).toBe(
      energyDevicesScript,
    );
  });
});

describe("do not disturb CSP", () => {
  it("uses external configuration and accessible delegated option listeners", () => {
    expect(dndPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(dndPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(dndPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(dndPage).toContain('src="nexus-dnd-config.js"');
    expect(dndPage).toContain('src="nexus-dnd-page.js"');
    expect(dndConfig).toContain("nexus-purple");
    expect(dndScript).toContain("closest('[data-dnd]')");
    expect(dndScript).toContain("event.key !== 'Enter'");
  });

  it("precaches and mirrors both page scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    expect(serviceWorker).toContain("nexus-dnd-config.js");
    expect(serviceWorker).toContain("nexus-dnd-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-dnd-config.js"), "utf8")).toBe(dndConfig);
    expect(readFileSync(join(ROOT, "www", "nexus-dnd-page.js"), "utf8")).toBe(dndScript);
  });
});

describe("menu CSP", () => {
  it("loads configuration and menu behavior externally", () => {
    expect(menuPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(menuPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(menuPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(menuPage).toContain('src="nexus-menu-config.js"');
    expect(menuPage).toContain('src="nexus-menu-page.js"');
    expect(menuConfig).toContain("tailwind.config");
    expect(menuScript).toContain("getElementById('back-button')");
  });

  it("precaches and mirrors menu scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    expect(serviceWorker).toContain("nexus-menu-config.js");
    expect(serviceWorker).toContain("nexus-menu-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-menu-config.js"), "utf8")).toBe(menuConfig);
    expect(readFileSync(join(ROOT, "www", "nexus-menu-page.js"), "utf8")).toBe(menuScript);
  });
});

describe("web link CSP", () => {
  it("uses external redirect and event listeners for back and copy", () => {
    expect(webPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(webPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(webPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(webPage).toContain('src="nexus-web-guard.js"');
    expect(webPage).toContain('src="nexus-web-page.js"');
    expect(webScript).toContain("addEventListener('click', copyUrl)");
    expect(webScript).toContain("getElementById('web-back')");
  });

  it("precaches and mirrors web scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    expect(serviceWorker).toContain("nexus-web-guard.js");
    expect(serviceWorker).toContain("nexus-web-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-web-guard.js"), "utf8")).toBe(webGuard);
    expect(readFileSync(join(ROOT, "www", "nexus-web-page.js"), "utf8")).toBe(webScript);
  });
});

describe("HomeKit CSP", () => {
  it("keeps platform, desktop bridge, and page interactions in external scripts", () => {
    expect(homekitPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(homekitPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(homekitPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(homekitPage).toContain('src="nexus-homekit-platform.js"');
    expect(homekitPage).toContain('src="nexus-homekit-desktop-bridge.js"');
    expect(homekitPage).toContain('src="nexus-homekit-page.js"');
    expect(homekitScripts[2]).toContain("getElementById('homekit-back')");
  });

  it("precaches and mirrors HomeKit scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    [
      "nexus-homekit-platform.js",
      "nexus-homekit-desktop-bridge.js",
      "nexus-homekit-page.js",
    ].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(homekitScripts[index]);
    });
  });
});

describe("room scenes CSP", () => {
  it("loads storage, scene rendering, and icons externally", () => {
    expect(roomScenesPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(roomScenesPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(roomScenesPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(roomScenesPage).toContain('id="room-scenes-back"');
    [
      "nexus-room-scenes-storage.js",
      "nexus-room-scenes-page.js",
      "nexus-room-scenes-icons.js",
    ].forEach((file) => expect(roomScenesPage).toContain(`src="${file}"`));
    expect(roomScenesScripts[2]).toContain("getElementById('room-scenes-back')");
  });

  it("precaches and mirrors room scene scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    [
      "nexus-room-scenes-storage.js",
      "nexus-room-scenes-page.js",
      "nexus-room-scenes-icons.js",
    ].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(roomScenesScripts[index]);
    });
  });
});

describe("feedback CSP", () => {
  it("uses listeners for FAQ, send, and back actions", () => {
    expect(feedbackPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(feedbackPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(feedbackPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(feedbackPage).toContain('src="nexus-feedback-page.js"');
    expect(feedbackPage).toContain('id="feedback-back"');
    expect(feedbackPage).toContain("data-faq-toggle");
    expect(feedbackPage).toContain('id="feedback-send"');
    expect(feedbackScript).toContain("addEventListener('click', sendFeedback)");
  });

  it("precaches and mirrors the feedback script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-feedback-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-feedback-page.js"), "utf8")).toBe(feedbackScript);
  });
});

describe("instant notifications CSP", () => {
  it("loads notification behavior and search externally", () => {
    expect(instantNotificationsPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(instantNotificationsPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(instantNotificationsPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(instantNotificationsPage).toContain('id="instant-notifications-back"');
    expect(instantNotificationsPage).toContain('src="nexus-instant-notifications-page.js"');
    expect(instantNotificationsPage).toContain('src="nexus-instant-notifications-push.js"');
    expect(instantNotificationsScripts[1]).toContain(
      "getElementById('instant-notifications-back')",
    );
  });

  it("precaches and mirrors both notification scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-instant-notifications-page.js", "nexus-instant-notifications-push.js"].forEach(
      (file, index) => {
        expect(serviceWorker).toContain(file);
        expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(
          instantNotificationsScripts[index],
        );
      },
    );
  });
});

describe("scenario settings CSP", () => {
  it("uses external compatibility helpers and action listeners", () => {
    expect(scenarioSettingsPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(scenarioSettingsPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(scenarioSettingsPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(scenarioSettingsPage).toContain('id="scenario-back"');
    expect(scenarioSettingsPage).toContain('id="scenario-save"');
    expect(scenarioSettingsPage).toContain('id="delete-scenario-button"');
    expect(scenarioSettingsScripts[0]).toContain("nexusGetItem");
    expect(scenarioSettingsScripts[1]).toContain("addEventListener('click', saveScenario)");
  });

  it("precaches and mirrors both scenario settings scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-scenario-settings-compat.js", "nexus-scenario-settings-page.js"].forEach(
      (file, index) => {
        expect(serviceWorker).toContain(file);
        expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(scenarioSettingsScripts[index]);
      },
    );
  });
});

describe("setup code CSP", () => {
  it("uses external setup code logic and delegated LAN pairing action", () => {
    expect(setupCodePage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(setupCodePage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(setupCodePage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(setupCodePage).toContain('id="setup-code-back"');
    expect(setupCodePage).toContain('id="verify-btn"');
    expect(setupCodeScripts[1]).toContain('data-setup-action="pair"');
    expect(setupCodeScripts[1]).toContain("addEventListener('click', confirmSetupCode)");
  });

  it("precaches and mirrors both setup code scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-setup-code-config.js", "nexus-setup-code-page.js"].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(setupCodeScripts[index]);
    });
  });
});

describe("multi video CSP", () => {
  it("loads camera rendering and navigation externally", () => {
    expect(multiVideoPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(multiVideoPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(multiVideoPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(multiVideoPage).toContain('id="multi-video-back"');
    expect(multiVideoPage).toContain('src="nexus-multi-video-page.js"');
    expect(multiVideoScripts[1]).toContain("getElementById('multi-video-back')");
  });

  it("precaches and mirrors both camera scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-multi-video-page.js", "nexus-multi-video-icons.js"].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(multiVideoScripts[index]);
    });
  });
});

describe("onboarding CSP", () => {
  it("loads slide and mockup interactions externally", () => {
    expect(onboardingPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(onboardingPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(onboardingPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(onboardingPage).toContain('src="nexus-onboarding-page.js"');
    expect(onboardingPage).toContain('src="nexus-onboarding-mockups.js"');
    expect(onboardingScripts[0]).toContain("addEventListener('click', nextSlide)");
    expect(onboardingScripts[0]).toContain("addEventListener('click', goToLogin)");
  });

  it("precaches and mirrors both onboarding scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-onboarding-page.js", "nexus-onboarding-mockups.js"].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(onboardingScripts[index]);
    });
  });
});

describe("billing CSP", () => {
  it("uses listeners for management and cancellation actions", () => {
    expect(billingPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(billingPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(billingPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    [
      "billing-back",
      "billing-manage",
      "cancel-sub-btn",
      "billing-confirm-cancel",
      "billing-dismiss-cancel",
    ].forEach((id) => expect(billingPage).toContain(`id="${id}"`));
    expect(billingScript).toContain("addEventListener('click', openSubscriptionManagement)");
    expect(billingScript).toContain("event.target === event.currentTarget");
  });

  it("precaches and mirrors the billing script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-billing-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-billing-page.js"), "utf8")).toBe(billingScript);
  });
});

describe("messages CSP", () => {
  it("uses delegated tab actions and an avatar fallback listener", () => {
    expect(messagesPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(messagesPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(messagesPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(messagesPage).toContain('src="nexus-messages-page.js"');
    expect(messagesPage).toContain('data-message-tab="tab-alerts"');
    expect(messagesScript).toContain("addEventListener('click', markAllRead)");
    expect(messagesScript).toContain("img[data-message-avatar-fallback]");
  });

  it("precaches and mirrors the messages script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-messages-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-messages-page.js"), "utf8")).toBe(messagesScript);
  });
});

describe("device updates CSP", () => {
  it("uses delegated firmware checks and image fallbacks", () => {
    expect(deviceUpdatesPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(deviceUpdatesPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(deviceUpdatesPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(deviceUpdatesPage).toContain('id="updates-back"');
    expect(deviceUpdatesPage).toContain('src="nexus-device-updates-page.js"');
    expect(deviceUpdatesScripts[0]).toContain('data-update-index="' + "' + index + '" + '"');
    expect(deviceUpdatesScripts[0]).not.toContain("onclick=");
    expect(deviceUpdatesScripts[0]).toContain("img[data-hide-on-error]");
  });

  it("precaches and mirrors both device updates scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-device-updates-page.js", "nexus-device-updates-toast.js"].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(deviceUpdatesScripts[index]);
    });
  });
});

describe("map CSP", () => {
  it("uses external map actions and event listeners", () => {
    expect(mapPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(mapPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(mapPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    ["map-clear-address", "map-discard-location", "map-save-location"].forEach((id) =>
      expect(mapPage).toContain(`id="${id}"`),
    );
    expect(mapScript).toContain("addEventListener('click', saveLocation)");
    expect(mapScript).toContain("addEventListener('click', discardLocation)");
  });

  it("precaches and mirrors the map script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-map-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-map-page.js"), "utf8")).toBe(mapScript);
  });
});

describe("discover CSP", () => {
  it("keeps early hydration, icons, and sheet/search actions external", () => {
    expect(discoverPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(discoverPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(discoverPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    ["nexus-discover-hydrate.js", "nexus-discover-icons.js", "nexus-discover-page.js"].forEach(
      (file) => expect(discoverPage).toContain(`src="${file}"`),
    );
    expect(discoverScripts[0]).toContain("nxHydrateEarly");
    expect(discoverScripts[2]).toContain("getElementById('home-selector-close')");
    expect(discoverScripts[2]).toContain("getElementById('discover-search')");
  });

  it("precaches and mirrors discover scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-discover-hydrate.js", "nexus-discover-icons.js", "nexus-discover-page.js"].forEach(
      (file, index) => {
        expect(serviceWorker).toContain(file);
        expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(discoverScripts[index]);
      },
    );
  });
});

describe("lighting master CSP", () => {
  it("uses delegated room, color, and scene actions with strict script policy", () => {
    expect(lightingPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(lightingPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(lightingPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    ["lighting-back", "lighting-home", "room-chips", "accent-colors", "scene-grid"].forEach((id) =>
      expect(lightingPage).toContain(`id="${id}"`),
    );
    expect(lightingScripts[0]).toContain('data-lighting-action="room"');
    expect(lightingScripts[0]).toContain("addEventListener('click', handleLightingAction)");
    expect(lightingScripts[0]).toContain("escapeLightingHtml(room.title)");
    expect(lightingScripts[0]).toContain("/light|lamp|lamb|ampul|isik|ayd/");
    expect(lightingScripts[0]).not.toContain("onclick=");
  });

  it("precaches and mirrors both lighting scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-lighting-master-page.js", "nexus-lighting-master-icons.js"].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(lightingScripts[index]);
    });
  });
});

describe("Siri shortcuts CSP", () => {
  it("uses external platform, storage, guide, and fallback listeners", () => {
    expect(siriPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(siriPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(siriPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    ["siri-back", "siri-guide", "siri-guide-panel", "siri-copy-btn"].forEach((id) =>
      expect(siriPage).toContain(`id="${id}"`),
    );
    expect(siriPage).toContain("data-siri-logo-fallback");
    expect(siriScripts[0]).toContain("location.replace('nexus-smart.html')");
    expect(siriScripts[2]).toContain("scenarioElement.addEventListener('click'");
    expect(siriScripts[2]).toContain("img[data-siri-logo-fallback]");
    expect(siriScripts[2]).not.toContain(".onclick =");
    expect(siriScripts[2]).not.toContain(".onkeydown =");
  });

  it("precaches and mirrors all Siri scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-siri-platform.js", "nexus-siri-storage.js", "nexus-siri-shortcuts-page.js"].forEach(
      (file, index) => {
        expect(serviceWorker).toContain(file);
        expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(siriScripts[index]);
      },
    );
  });
});

describe("energy strategy CSP", () => {
  it("uses external handlers for strategy and settings sheets", () => {
    expect(energyStrategyPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(energyStrategyPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(energyStrategyPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    [
      "energy-strategy-back",
      "strategy-menu-open",
      "strategy-enabled",
      "sheet-backdrop",
      "save-settings-btn",
    ].forEach((id) => expect(energyStrategyPage).toContain(`id="${id}"`));
    expect(energyStrategyPage).toContain('data-strategy-action="settings"');
    expect(energyStrategyScript).toContain("addEventListener('click', closeSheets)");
    expect(energyStrategyScript).toContain("addEventListener('click', saveSettings)");
  });

  it("precaches and mirrors the energy strategy script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-energy-strategy-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-energy-strategy-page.js"), "utf8")).toBe(
      energyStrategyScript,
    );
  });
});

describe("energy dashboard CSP", () => {
  it("uses external page logic and delegated plan controls", () => {
    expect(energyPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(energyPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(energyPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    ["energy-page-back", "energy-menu-open", "sheet-backdrop", "plan-back", "plan-next"].forEach(
      (id) => expect(energyPage).toContain(`id="${id}"`),
    );
    expect(energyPage).toContain('src="nexus-energy-page.js"');
    expect(energyPage).toContain('src="nexus-energy-metrics.js"');
    expect(energyPageScripts[0]).toContain(
      "addEventListener('click', function () { window.nexusEnergyPlan.next(); })",
    );
    expect(energyPlanScript).toContain('data-plan-action="open"');
    expect(energyPlanScript).toContain('data-plan-action="devices"');
    expect(energyPlanScript).toContain('event.target.closest("[data-plan-action]")');
    expect(energyPlanScript).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors both energy dashboard scripts", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    ["nexus-energy-page.js", "nexus-energy-metrics.js"].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(energyPageScripts[index]);
    });
  });
});

describe("smart tab narrow layout", () => {
  it("keeps long tab labels on one line inside a horizontal scroll area", () => {
    expect(sharedUiCss).toContain('html[data-nx-page="smart"] nav[data-purpose="tabs"]');
    expect(sharedUiCss).toContain("overscroll-behavior-x: contain");
    expect(sharedUiCss).toContain("white-space: nowrap");
    expect(sharedUiCss).toContain("flex: 0 0 auto");
  });
});

describe("registration CSP", () => {
  it("keeps password strength, OAuth, submit, and navigation on external listeners", () => {
    expect(registerPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(registerPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(registerPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    ["register-back", "register-password", "register-submit", "google-login-btn"].forEach((id) =>
      expect(registerPage).toContain(`id="${id}"`),
    );
    expect(registerScripts[0]).toContain("addEventListener('click', googleLogin)");
    expect(registerScripts[2]).toContain("addEventListener('input'");
    expect(registerScripts[3]).toContain("addEventListener('click', doRegister)");
    expect(registerScripts[3]).toContain("getElementById('register-submit')");
  });

  it("precaches and mirrors every registration script", () => {
    const serviceWorker = readFileSync(join(APP, "sw.js"), "utf8");
    [
      "nexus-register-oauth.js",
      "nexus-register-icons.js",
      "nexus-register-password.js",
      "nexus-register-page.js",
    ].forEach((file, index) => {
      expect(serviceWorker).toContain(file);
      expect(readFileSync(join(ROOT, "www", file), "utf8")).toBe(registerScripts[index]);
    });
  });
});

describe("user information CSP", () => {
  it("uses listeners for profile, avatar, and timezone controls", () => {
    expect(userInfoPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(userInfoPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(userInfoPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    [
      "userinfo-back",
      "userinfo-avatar-open",
      "userinfo-name-open",
      "userinfo-timezone-open",
      "avatar-input",
      "tz-search",
    ].forEach((id) => expect(userInfoPage).toContain(`id="${id}"`));
    expect(userInfoScript).toContain("btn.addEventListener('click'");
    expect(userInfoScript).toContain("addEventListener('input', function (event) { renderTzList");
    expect(userInfoScript).toContain("addEventListener('change', function (event) { changeAvatar");
    expect(userInfoScript).not.toContain(".onclick =");
    expect(userInfoScript).not.toContain("img.onload =");
    expect(userInfoScript).not.toContain("img.onerror =");
  });

  it("precaches and mirrors the user information script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-user-info-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-user-info-page.js"), "utf8")).toBe(userInfoScript);
  });
});

describe("skills page CSP", () => {
  it("uses external controls for trigger configuration and quick creation", () => {
    expect(skillsPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(skillsPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(skillsPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    [
      "skills-back",
      "skills-settings",
      "quick-create-card",
      "configure-screen-back",
      "config-save",
      "quick-create-screen-back",
    ].forEach((id) => expect(skillsPage).toContain(`id="${id}"`));
    expect(sharedSkillsScript).toContain("window.openConfigureSheet");
    expect(sharedSkillsScript).not.toMatch(/onclick\s*=/i);
    expect(skillsPageScript).toContain("window.confirmAddAutomation");
    expect(skillsPageScript).toContain("window.toggleQuickCreate");
  });

  it("precaches and mirrors the skills page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-skills-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-skills-page.js"), "utf8")).toBe(skillsPageScript);
  });
});

describe("NEXUS Plus CSP", () => {
  it("keeps plan selection and checkout controls on external listeners", () => {
    expect(plusPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(plusPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(plusPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(plusPage).toContain('src="nexus-plus-page.js"');
    ["plan-annual", "plan-monthly", "checkout-sheet", "checkout-embed", "checkout-confirm"].forEach(
      (id) => expect(plusPage).toContain(`id="${id}"`),
    );
    expect(plusScript).toContain("addEventListener('keydown'");
    expect(plusScript).toContain("aria-pressed");
    expect(plusScript).toContain("showModal(document.getElementById('checkout-sheet')");
    expect(plusScript).toContain("event.target.closest('[data-plus-action]')");
    expect(plusScript).toContain("event.stopPropagation();\n      closeCheckout();");
  });

  it("precaches and mirrors the Plus page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-plus-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-plus-page.js"), "utf8")).toBe(plusScript);
  });
});

describe("device catalog CSP", () => {
  it("uses delegated controls and image fallback without inline handlers", () => {
    expect(integrationsPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(integrationsPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(integrationsPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(integrationsPage).toContain('src="integrations-page.js"');
    expect(integrationsPage).toContain('data-integration-action="focus-search"');
    expect(integrationsPage).toContain('data-integration-action="setup-code"');
    expect(integrationsScript).toContain('data-catalog-action="pair"');
    expect(integrationsScript).toContain("data-image-fallback=");
    expect(integrationsScript).toContain('closest("[data-integration-action]")');
    expect(integrationsScript).not.toMatch(/onclick\s*=/i);
    expect(integrationsScript).not.toMatch(/onerror\s*=/i);
  });

  it("precaches and mirrors the catalog script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("integrations-page.js");
    expect(readFileSync(join(ROOT, "www", "integrations-page.js"), "utf8")).toBe(
      integrationsScript,
    );
  });
});

describe("QR scanner CSP", () => {
  it("uses external controls and keeps the help dialog keyboard accessible", () => {
    expect(scanPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(scanPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(scanPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(scanPage).toContain('src="nexus-scan-page.js"');
    expect(scanPage).toContain('aria-labelledby="scan-help-title"');
    expect(scanScript).toContain("getUserMedia");
    expect(scanScript).toContain('data-scan-action="lan-pair"');
    expect(scanScript).toContain("event.stopPropagation();\n        toggleScanHelp(false);");
    expect(scanScript).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors the scanner page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-scan-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-scan-page.js"), "utf8")).toBe(scanScript);
  });
});

describe("program schedule CSP", () => {
  it("keeps wheel, repeat, device, and save actions external", () => {
    expect(programPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(programPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(programPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(programPage).toContain('src="nexus-program-page.js"');
    expect(programPage).toContain('data-program-action="quick-repeat"');
    expect(programPage).toContain('data-program-action="toggle-day"');
    expect(programScript).toContain("function buildWheel");
    expect(programScript).toContain("escapeProgramHtml");
    expect(programScript).toContain("data-hide-on-error");
    expect(programScript).toContain(
      "event.target.closest ? event.target.closest('[data-program-action]')",
    );
  });

  it("precaches and mirrors the schedule page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-program-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-program-page.js"), "utf8")).toBe(programScript);
  });
});

describe("device pairing CSP", () => {
  it("keeps pairing, help, and platform-specific scan controls on external listeners", () => {
    expect(pairPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(pairPage).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(pairPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(pairPage).toContain('src="nexus-pair-page.js"');
    expect(pairPage).toContain('id="pair-back"');
    expect(pairPage).toContain('id="pair-manual-catalog-btn"');
    expect(pairPageScript).toContain('addEventListener("click", openHelp)');
    expect(pairPageScript).toContain("usingNativeTransport");
    expect(pairCoreScript).toContain('closest("[data-pair-action]")');
    [
      "add-scanned-device",
      "hue-pair",
      "connect-home-assistant",
      "add-all-ha-entities",
      "add-ha-entity",
      "add-wol-device",
      "connect-tapo",
      "connect-tuya",
      "list-mqtt-devices",
      "add-mqtt-device",
      "add-subnet-finding",
      "connect-secure-candidate",
    ].forEach((action) => expect(pairCoreScript).toContain('data-pair-action="' + action + '"'));
    expect(pairCoreScript).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors the pair page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-pair-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-pair-page.js"), "utf8")).toBe(pairPageScript);
  });
});

describe("account security CSP", () => {
  it("uses delegated handlers for password, email, sessions, and two-factor actions", () => {
    expect(accountSecurityPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(accountSecurityPage).not.toMatch(/\son[a-z]+\s*=/i);
    expect(accountSecurityPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(accountSecurityPage).toContain('src="nexus-account-security-page.js"');
    expect(accountSecurityPage).toContain('id="security-back"');
    expect(accountSecurityScript).toContain('closest("[data-security-action]")');
    expect(accountSecurityScript).toContain('data-security-action="remove-session"');
    expect(accountSecurityScript).toContain('getElementById("password-save-btn")');
    expect(accountSecurityScript).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors the account security script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-account-security-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-account-security-page.js"), "utf8")).toBe(
      accountSecurityScript,
    );
  });
});

describe("household management CSP", () => {
  it("uses delegated handlers for static and dynamic household actions", () => {
    expect(householdPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(householdPage).not.toMatch(/\son[a-z]+\s*=/i);
    expect(householdPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(householdScript).toContain('closest("[data-household-action]")');
    expect(householdScript).toContain('data-household-action="toggle-permission"');
    expect(householdScript).toContain('data-household-action="toggle-member-room"');
    expect(householdScript).toContain("data-household-avatar-fallback=");
    expect(householdScript).not.toMatch(/onclick\s*=/i);
    expect(householdScript).not.toMatch(/onerror\s*=/i);
  });

  it("precaches and mirrors the household page script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("household-page.js");
    expect(readFileSync(join(ROOT, "www", "household-page.js"), "utf8")).toBe(householdScript);
  });
});

describe("AI chat CSP", () => {
  it("loads chat logic externally and delegates quick, voice, and attachment actions", () => {
    expect(chatPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(chatPage).not.toMatch(/\son[a-z]+\s*=/i);
    expect(chatPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(chatPage).toContain('src="nexus-chat-config.js"');
    expect(chatPage).toContain('src="nexus-chat-page.js"');
    expect(chatScripts[1]).toContain("data-chat-action");
    expect(chatScripts.join("\n")).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors both chat scripts", () => {
    const sw = readFileSync(join(APP, "sw.js"), "utf8");
    expect(sw).toContain("nexus-chat-config.js");
    expect(sw).toContain("nexus-chat-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-chat-config.js"), "utf8")).toBe(chatScripts[0]);
    expect(readFileSync(join(ROOT, "www", "nexus-chat-page.js"), "utf8")).toBe(chatScripts[1]);
  });
});

describe("home dashboard CSP", () => {
  it("keeps early hydration external and delegates dashboard controls", () => {
    expect(homePage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(homePage).not.toMatch(/\son[a-z]+\s*=/i);
    expect(homePage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(homePage).toContain('src="nexus-home-hydrate.js"');
    expect(homePage).toContain('src="nexus-home-page.js"');
    expect(homeScripts[1]).toContain("data-home-action");
    expect(homeScripts.join("\n")).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors both dashboard scripts", () => {
    const sw = readFileSync(join(APP, "sw.js"), "utf8");
    expect(sw).toContain("nexus-home-hydrate.js");
    expect(sw).toContain("nexus-home-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-home-hydrate.js"), "utf8")).toBe(homeScripts[0]);
    expect(readFileSync(join(ROOT, "www", "nexus-home-page.js"), "utf8")).toBe(homeScripts[1]);
  });
});

describe("shared dynamic device renderer CSP", () => {
  it("delegates the demo action and product image fallback", () => {
    expect(sharedDataScript).toContain('data-nx-empty-action="demo-home"');
    expect(sharedDataScript).toContain(
      'data-image-fallback="assets/products/generic-smart-hub.png"',
    );
    expect(sharedDataScript).not.toMatch(/onclick\s*=/i);
    expect(sharedDataScript).not.toMatch(/onerror\s*=/i);
  });
});

describe("smart dashboard CSP", () => {
  it("delegates tab, AI, sheet, and stored scenario actions", () => {
    expect(smartPage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(smartPage).not.toMatch(/\son[a-z]+\s*=/i);
    expect(smartPage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(smartPage).toContain('src="nexus-smart-config.js"');
    expect(smartPage).toContain('src="nexus-smart-hydrate.js"');
    expect(smartPage).toContain('src="nexus-smart-page.js"');
    expect(smartScripts[2]).toContain('data-smart-action="delete-scenario"');
    expect(smartScripts.join("\n")).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors all smart page scripts", () => {
    const sw = readFileSync(join(APP, "sw.js"), "utf8");
    for (const file of ["nexus-smart-config.js", "nexus-smart-hydrate.js", "nexus-smart-page.js"]) {
      expect(sw).toContain(file);
    }
    expect(readFileSync(join(ROOT, "www", "nexus-smart-config.js"), "utf8")).toBe(smartScripts[0]);
    expect(readFileSync(join(ROOT, "www", "nexus-smart-hydrate.js"), "utf8")).toBe(smartScripts[1]);
    expect(readFileSync(join(ROOT, "www", "nexus-smart-page.js"), "utf8")).toBe(smartScripts[2]);
  });
});

describe("device detail CSP", () => {
  it("delegates device controls, info actions, and photo handling", () => {
    expect(devicePage).toMatch(/script-src 'self'(?![^;]*'unsafe-inline')/);
    expect(devicePage).not.toMatch(/\son[a-z]+\s*=/i);
    expect(devicePage).not.toMatch(/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i);
    expect(devicePage).toContain('src="nexus-device-page.js"');
    expect(deviceScript).toContain('data-device-action="set"');
    expect(deviceScript).toContain('data-device-action="photo-picked"');
    expect(deviceScript).toContain('data-device-action="open-photo-flow"');
    expect(deviceScript).not.toMatch(/onclick\s*=/i);
  });

  it("precaches and mirrors the device detail script", () => {
    expect(readFileSync(join(APP, "sw.js"), "utf8")).toContain("nexus-device-page.js");
    expect(readFileSync(join(ROOT, "www", "nexus-device-page.js"), "utf8")).toBe(deviceScript);
  });
});
