// Shared dashboard rendering. Used by dashboard/app.js (WebSocket direct to
// backend) and cast-receiver/receiver.js (state pushed from the phone over
// the Cast custom-message channel). Keep the two copies identical.
(function () {
  "use strict";
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  function renderWeather(w) {
    var el = document.getElementById("weather-body");
    if (!w) { el.innerHTML = '<span class="muted">Waiting for weather…</span>'; return; }
    var range = (w.highF !== null && w.lowF !== null)
      ? " · H " + w.highF + "° / L " + w.lowF + "°" : "";
    var precip = (w.precipChancePct !== null && w.precipChancePct >= 20)
      ? " · " + w.precipChancePct + "% precip" : "";
    var stale = w.stale ? ' <span class="muted">(stale)</span>' : "";
    el.innerHTML =
      '<span class="temp">' + esc(w.tempF) + "°</span> " + esc(w.condition) + stale +
      "<br>" + esc("Feels " + (w.feelsLikeF ?? "—") + "°" + range + precip);
  }
  function dayKey(d, utc) {
    // YYYY-MM-DD in UTC (all-day events) or the display's local zone.
    if (utc) return d.toISOString().slice(0, 10);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function renderCalendar(events) {
    var el = document.getElementById("calendar-list");
    if (!events || events.length === 0) {
      el.innerHTML = '<li class="muted">Nothing on the calendar today.</li>';
      return;
    }
    // The phone pushes 7 days (for "tomorrow" questions); this card is
    // TODAY only, so filter to events touching the local calendar day.
    var now = Date.now();
    var todayKey = dayKey(new Date(), false);
    var upcoming = events.filter(function (e) {
      var start = new Date(e.start);
      var end = new Date(e.end || e.start);
      if (isNaN(start) || end.getTime() < now) return false;
      var endIncl = new Date(Math.max(start.getTime(), end.getTime() - 1));
      return dayKey(start, e.allDay) <= todayKey && todayKey <= dayKey(endIncl, e.allDay);
    }).sort(function (a, b) {
      return (b.allDay === true) - (a.allDay === true) ||
        new Date(a.start) - new Date(b.start);
    });
    if (upcoming.length === 0) {
      el.innerHTML = '<li class="muted">Done for today.</li>';
      return;
    }
    el.innerHTML = upcoming.slice(0, 6).map(function (e) {
      var when = e.allDay ? "All day" : fmtTime(e.start);
      var loc = e.location ? ' <span class="muted">· ' + esc(e.location) + "</span>" : "";
      return '<li><span class="when">' + esc(when) + "</span>" + esc(e.title) + loc + "</li>";
    }).join("");
  }
  function renderCommand(last) {
    var el = document.getElementById("command-body");
    if (!last) {
      el.innerHTML = '<span class="muted">Tap the NFC card and push to talk.</span>';
      return;
    }
    el.innerHTML =
      '<div class="you">“' + esc(last.transcript) + '”</div><div>' + esc(last.response) + "</div>";
  }
  function renderCard(card) {
    var wrap = document.getElementById("info-card");
    if (!wrap) return;
    if (!card) { wrap.hidden = true; return; }
    wrap.hidden = false;
    document.getElementById("info-title").textContent = card.title || "Card";
    document.getElementById("info-body").innerHTML =
      esc(card.body || "").replace(/\n/g, "<br>");
  }
  function renderSnapshot(snap) {
    if (!snap) return;
    var state = snap.state || "idle";
    var cardSet = snap.cardSet || "balanced";
    document.body.className =
      (state === "ended" ? "idle" : state) + " place-" + cardSet;
    var placeEl = document.getElementById("place-label");
    if (placeEl) placeEl.textContent = snap.place ? "· " + snap.place + " ·" : "";
    document.getElementById("state-label").textContent = state.replace(/_/g, " ");
    if (snap.ambient) {
      renderWeather(snap.ambient.weather);
      renderCalendar(snap.ambient.calendar);
    }
    // No email content exists in Slice 1; in idle mode the exchange card is
    // cleared so nothing session-specific lingers on the TV (SPEC §4.3).
    renderCommand(state === "idle" || state === "ended" ? null : snap.lastCommand);
    renderCard(state === "idle" || state === "ended" ? null : snap.card);
  }
  function tickClock() {
    var now = new Date();
    document.getElementById("clock").textContent =
      now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    document.getElementById("date").textContent =
      now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  }
  function setConn(ok, label) {
    var el = document.getElementById("conn");
    el.className = ok ? "conn-on" : "conn-off";
    el.textContent = label;
  }
  window.FridayDeskRender = {
    renderSnapshot: renderSnapshot,
    renderWeather: renderWeather,
    renderCalendar: renderCalendar,
    renderCommand: renderCommand,
    renderCard: renderCard,
    tickClock: tickClock,
    setConn: setConn,
  };
  tickClock();
  setInterval(tickClock, 10000);
})();
