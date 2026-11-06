// ===== Config — edit these if contact details change =====
const PHONE = "09696254767";
const FB_URL = "https://www.facebook.com/profile.php?id=100089643775645";
const EMAIL = "1hasi.hardware@gmail.com";

// Gallery lightbox
const lightbox = document.getElementById("lightbox");
const lbImg = lightbox.querySelector("img");
const lbCap = lightbox.querySelector("p");
document.querySelectorAll(".gallery__item").forEach((fig) =>
  fig.addEventListener("click", () => {
    const img = fig.querySelector("img");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = fig.querySelector("figcaption")?.textContent || "";
    lightbox.hidden = false;
  })
);
const closeLb = () => (lightbox.hidden = true);
lightbox.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

// Year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile nav
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Floating quote button appears after scrolling past hero
const fab = document.querySelector(".fab");
const quote = document.getElementById("quote");
const onScroll = () => {
  const pastHero = window.scrollY > window.innerHeight * 0.7;
  const r = quote.getBoundingClientRect();
  const atQuote = r.top < window.innerHeight && r.bottom > 0;
  fab.classList.toggle("show", pastHero && !atQuote);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Reveal on scroll
const revealEls = document.querySelectorAll(".card, .steps li, .why__list li, .section__head, .form");
revealEls.forEach((el) => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("in"));
}

// Quote form
const form = document.getElementById("quoteForm");
const errorEl = document.getElementById("formError");
const toast = document.getElementById("toast");

function buildMessage() {
  const d = Object.fromEntries(new FormData(form));
  const missing = [];
  if (!d.name.trim()) missing.push("name");
  if (!d.phone.trim()) missing.push("contact no.");
  if (!d.items.trim()) missing.push("items needed");
  if (missing.length) {
    errorEl.textContent = "Pakilagay ang: " + missing.join(", ") + ".";
    return null;
  }
  errorEl.textContent = "";
  return [
    "Hi 1 HASI Solution! Quote request po:",
    "",
    "Name: " + d.name.trim(),
    d.company.trim() ? "Company: " + d.company.trim() : null,
    "Contact: " + d.phone.trim(),
    "Category: " + d.category,
    "Items / specs:",
    d.items.trim(),
    d.location.trim() ? "\nDelivery location: " + d.location.trim() : null,
  ].filter((l) => l !== null).join("\n");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = buildMessage();
  if (!msg) return;
  // iOS uses "&body=", Android uses "?body=" — "?&body=" works on both
  window.location.href = `sms:${PHONE}?&body=${encodeURIComponent(msg)}`;
  toast.textContent = "Opening your SMS app… Salamat!";
});

form.querySelector('[data-action="email"]').addEventListener("click", () => {
  const msg = buildMessage();
  if (!msg) return;
  const subject = "Quote request – " + form.elements.category.value;
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
  toast.textContent = "Opening your email app… Pwede mong i-attach ang photo o drawing.";
});

form.querySelector('[data-action="fb"]').addEventListener("click", async () => {
  const msg = buildMessage();
  if (!msg) return;
  try {
    await navigator.clipboard.writeText(msg);
    toast.textContent = "Copied! I-paste lang sa Messenger chat namin.";
  } catch {
    toast.textContent = "Hindi ma-copy automatically — paki-copy na lang ang details mo.";
  }
  window.open(FB_URL, "_blank", "noopener");
});
