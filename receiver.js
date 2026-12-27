// Cast custom Web Receiver for friday-desk.
// Namespace: urn:x-cast:com.fridaydesk.dashboard
// The Android companion app is the sender. It holds the WebSocket to the
// Legion backend and forwards state snapshots to this receiver as JSON
// custom messages: { type: "snapshot", state, ambient, lastCommand, ... }
// plus incremental { type: "state.changed" | "ambient.update" |
// "command.response", ... } events. This page holds no token and makes no
// network calls of its own.
(function () {
  "use strict";
  var NAMESPACE = "urn:x-cast:com.fridaydesk.dashboard";
  var R = window.FridayDeskRender;
  var snapshot = null;

  function apply(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "snapshot") {
      snapshot = msg;
      R.renderSnapshot(snapshot);
    } else if (!snapshot) {
      return;
    } else if (msg.place || msg.cardSet) {
      if (msg.place) snapshot.place = msg.place;
      if (msg.cardSet) snapshot.cardSet = msg.cardSet;
      if (msg.type === "state.changed") snapshot.state = msg.state;
      R.renderSnapshot(snapshot);
    } else if (msg.type === "state.changed") {
      snapshot.state = msg.state;
      R.renderSnapshot(snapshot);
    } else if (msg.type === "ambient.update") {
      snapshot.ambient = { weather: msg.weather, calendar: msg.calendar };
      R.renderSnapshot(snapshot);
    } else if (msg.type === "card.update") {
      snapshot.card = msg.card;
      R.renderSnapshot(snapshot);
    } else if (msg.type === "command.response") {
      snapshot.lastCommand = msg;
      R.renderSnapshot(snapshot);
    }
  }

  if (window.cast && cast.framework) {
    var context = cast.framework.CastReceiverContext.getInstance();
    context.addCustomMessageListener(NAMESPACE, function (event) {
      R.setConn(true, "phone connected");
      apply(event.data);
    });
    context.addEventListener(cast.framework.system.EventType.SENDER_CONNECTED, function () {
      R.setConn(true, "phone connected");
    });
    context.addEventListener(cast.framework.system.EventType.SENDER_DISCONNECTED, function () {
      R.setConn(false, "phone disconnected");
      // Clear session content when the phone leaves (SPEC §4.3 idle mode).
      if (snapshot) { snapshot.state = "idle"; snapshot.lastCommand = null; R.renderSnapshot(snapshot); }
    });
    var options = new cast.framework.CastReceiverOptions();
    // Dashboard is not media; don't let the receiver idle-timeout kill it
    // during a session. The phone ends the Cast session explicitly.
    options.disableIdleTimeout = true;
    context.start(options);
  } else {
    // Opened in a desktop browser for layout preview: render idle state.
    R.setConn(false, "preview mode (no Cast SDK)");
    R.renderSnapshot({ state: "idle", ambient: { weather: null, calendar: [] }, lastCommand: null });
  }
})();
