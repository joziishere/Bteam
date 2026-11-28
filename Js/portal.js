/* Set the production portal URL and form key here after the Django app is hosted.
   The form key is public: it only filters casual spam. Real secrets (SMTP,
   SECRET_KEY, payment or AI keys) stay on the server and never go in this file. */
(() => {
  const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  const portal = local ? "http://127.0.0.1:8000/" : "https://portal.example.com/";
  const intakeToken = local ? "dev-intake-token" : "PASTE_PORTAL_INTAKE_TOKEN";

  window.BTEAM = Object.assign(window.BTEAM || {}, {
    portalBase: portal,
    intakeToken
  });
  document.querySelectorAll("[data-client-link]").forEach((link) => {
    link.href = portal + "account/";
  });
  document.querySelectorAll("[data-team-link]").forEach((link) => {
    link.href = portal;
  });
})();
