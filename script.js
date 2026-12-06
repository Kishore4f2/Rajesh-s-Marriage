const envelope = document.querySelector("#envelope");
const envelopeBox = document.querySelector(".envelope");
const envelopeCard = document.querySelector("#envelope-card");
const invitation = document.querySelector("#invitation");
const weddingSong = document.querySelector("#wedding-song");
weddingSong.loop = true;

function openInvitation() {
  if (envelope.classList.contains("is-opening")) return;
  weddingSong.play().catch(() => {});
  envelope.classList.add("is-opening");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    invitation.classList.add("is-visible");
    invitation.setAttribute("aria-hidden", "false");
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-hidden", "true");
    envelope.style.pointerEvents = "none";
    startScrollReveals();
    return;
  }

  window.setTimeout(() => {
    const cardRect = envelopeCard.getBoundingClientRect();
    const envRect = envelopeBox.getBoundingClientRect();
    const envCx = envRect.left + envRect.width / 2;
    const envCy = envRect.top + envRect.height / 2;
    const startDx = (cardRect.left + cardRect.width / 2) - envCx;
    const startDy = (cardRect.top + cardRect.height / 2) - envCy;
    const endDx = window.innerWidth / 2 - envCx;
    const endDy = window.innerHeight / 2 - envCy;

    envelope.classList.add("is-presenting");
    envelopeCard.animate([
      { transform: `translate(-50%, -50%) translate3d(${startDx.toFixed(1)}px, ${startDy.toFixed(1)}px, 26px) perspective(1600px) rotateZ(-90deg) rotateY(0deg) scale(0.35)` },
      { transform: `translate(-50%, -50%) translate3d(${endDx.toFixed(1)}px, ${endDy.toFixed(1)}px, 0px) perspective(1600px) rotateZ(0deg) rotateY(360deg) scale(1)` }
    ], {
      duration: 1900,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards"
    });
  }, 1340);

  window.setTimeout(() => {
    invitation.classList.add("is-visible");
    invitation.setAttribute("aria-hidden", "false");
    startScrollReveals();
  }, 2900);

  window.setTimeout(() => {
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-hidden", "true");
    envelope.style.pointerEvents = "none";
  }, 3300);
}

envelope.addEventListener("click", openInvitation);
envelope.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openInvitation();
  }
});

const form = document.querySelector("#rsvp-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const message = [
    "Wedding RSVP for Rajesh & Satya",
    `Name: ${data.get("name")}`,
    `Attendance: ${data.get("attendance")}`,
    `Guests: ${data.get("guests")}`,
    data.get("note") ? `Note: ${data.get("note")}` : ""
  ].filter(Boolean).join("\n");
  const url = `https://wa.me/916301428882?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});

const muhurtham = new Date("2026-12-12T04:11:00+05:30").getTime();
function updateCountdown() {
  const remaining = Math.max(0, muhurtham - Date.now());
  const values = {
    "count-days": Math.floor(remaining / 86400000),
    "count-hours": Math.floor((remaining % 86400000) / 3600000),
    "count-minutes": Math.floor((remaining % 3600000) / 60000),
    "count-seconds": Math.floor((remaining % 60000) / 1000)
  };
  for (const [id, value] of Object.entries(values)) {
    document.getElementById(id).textContent = String(value).padStart(2, "0");
  }
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const revealItems = document.querySelectorAll(".welcome > *, .venue-content > *, .countdown > *, .rsvp > *, .rsvp form, .footer-card > *");
const momentsSection = document.querySelector("#moments");
const momentScreens = [...document.querySelectorAll(".moment-screen")];
const snapSections = [...document.querySelectorAll("#home, #celebration, #moments, #venue, #countdown, #rsvp, #footer")];
let revealsStarted = false;
function updatePageState() {
  if (!invitation.classList.contains("is-visible")) return;
  const center = window.innerHeight * 0.5;
  const current = snapSections.find((section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= center && rect.bottom > center;
  });
  if (current) document.body.dataset.currentSection = current.id;

  momentScreens.forEach((screen) => {
    const rect = screen.getBoundingClientRect();
    const isActive = rect.top <= center && rect.bottom > center;
    const card = screen.querySelector(".moment-card");
    if (!card) return;
    card.classList.toggle("is-active", isActive);
    card.setAttribute("aria-hidden", String(!isActive));
  });
}
function revealVisibleItems() {
  const viewportBottom = window.innerHeight + 35;
  revealItems.forEach((item) => {
    if (item.classList.contains("is-revealed")) return;
    const rect = item.getBoundingClientRect();
    if (rect.top < viewportBottom && rect.bottom > -35) item.classList.add("is-revealed");
  });
}
function startScrollReveals() {
  if (revealsStarted) return;
  revealsStarted = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealItems.forEach((item) => item.classList.add("is-revealed"));
    updatePageState();
    return;
  }
  revealItems.forEach((item) => item.classList.add("reveal"));
  window.addEventListener("scroll", revealVisibleItems, { passive: true });
  updatePageState();
  revealVisibleItems();
}
window.addEventListener("scroll", updatePageState, { passive: true });
window.addEventListener("resize", () => {
  updatePageState();
  if (revealsStarted) revealVisibleItems();
});
