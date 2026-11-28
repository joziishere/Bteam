/* Contact form -> B Team portal intake API.
   The form key comes from Js/portal.js. It is public and only filters casual
   spam; the portal's rate limit and validation do the real work. */
(() => {
  const TOKEN = (window.BTEAM && window.BTEAM.intakeToken) || "";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const done = document.querySelector(".cf-done");
  const status = form.querySelector(".cf-status");
  const submit = form.querySelector(".cf-submit");
  const emailOut = document.querySelector("[data-cf-email]");
  const again = document.querySelector(".cf-again");
  const doneTitle = document.querySelector(".cf-done-title");

  const TEXT = {
    en: {
      sending: "Sending…",
      invalid: "Please add your name, a valid email and a message.",
      field: "Please check the highlighted fields.",
      tooMany: "Too many messages from this device. Please try again a little later.",
      notConnected: "The form isn’t connected yet. Please email us instead.",
      rejected: "Something blocked the message. Please email us instead.",
      network: "We couldn’t reach the server. Check your connection and try again.",
      failed: "Something went wrong. Please email us instead."
    },
    fa: {
      sending: "در حال ارسال…",
      invalid: "نام، یک ایمیل معتبر و متن پیام را وارد کنید.",
      field: "لطفاً فیلدهای مشخص‌شده را بررسی کنید.",
      tooMany: "پیام‌های زیادی از این دستگاه فرستاده شده است. کمی بعد دوباره تلاش کنید.",
      notConnected: "فرم هنوز به سرور متصل نشده است. لطفاً به جای آن برای ما ایمیل بزنید.",
      rejected: "پیام ارسال نشد. لطفاً به جای آن برای ما ایمیل بزنید.",
      network: "به سرور دسترسی نداشتیم. اتصال خود را بررسی کنید و دوباره تلاش کنید.",
      failed: "مشکلی پیش آمد. لطفاً به جای آن برای ما ایمیل بزنید."
    }
  };

  const FIELD_MAP = {
    sender_name: "name",
    sender_email: "email",
    sender_phone: "phone",
    company: "company",
    message: "message"
  };

  const t = () => TEXT[document.documentElement.lang === "fa" ? "fa" : "en"];

  const setStatus = (message, kind) => {
    status.textContent = message || "";
    status.classList.toggle("is-error", kind === "error");
    status.classList.toggle("is-ok", kind === "ok");
  };

  const clearInvalid = () => {
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  };

  const markInvalid = (fields) => {
    clearInvalid();
    let first = null;
    Object.keys(fields || {}).forEach((key) => {
      const input = form.elements[FIELD_MAP[key]];
      if (!input) return;
      input.setAttribute("aria-invalid", "true");
      if (!first) first = input;
    });
    if (first) first.focus();
  };

  const resetErrorState = () => {
    clearInvalid();
    setStatus("");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    resetErrorState();

    if (typeof form.checkValidity === "function" && !form.checkValidity()) {
      if (typeof form.reportValidity === "function") form.reportValidity();
      setStatus(t().invalid, "error");
      return;
    }

    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "Website");
    const payload = {
      sender_name: String(data.get("name") || "").trim(),
      sender_email: email,
      sender_phone: String(data.get("phone") || "").trim(),
      company: String(data.get("company") || "").trim(),
      subject: service + " inquiry",
      message: String(data.get("message") || "").trim(),
      source: "website",
      external_id: "contact-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10),
      honeypot: String(data.get("honeypot") || "").trim()
    };

    const base = (window.BTEAM && window.BTEAM.portalBase) || "";
    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = t().sending;
    setStatus("");

    try {
      const response = await fetch(base + "api/inquiries/", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Portal-Token": TOKEN },
        body: JSON.stringify(payload)
      });
      let body = {};
      try { body = await response.json(); } catch (error) {}

      if (response.ok) {
        form.reset();
        emailOut.textContent = email;
        form.hidden = true;
        done.hidden = false;
        if (doneTitle) doneTitle.focus();
        return;
      }

      if (response.status === 400) {
        markInvalid(body.fields);
        setStatus(body.fields ? t().field : t().rejected, "error");
      } else if (response.status === 429) {
        setStatus(t().tooMany, "error");
      } else if (response.status === 403 || response.status === 503) {
        setStatus(t().notConnected, "error");
      } else {
        setStatus(t().failed, "error");
      }
    } catch (error) {
      setStatus(t().network, "error");
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });

  if (again) {
    again.addEventListener("click", () => {
      done.hidden = true;
      form.hidden = false;
      resetErrorState();
      if (form.elements.name) form.elements.name.focus();
    });
  }
})();
