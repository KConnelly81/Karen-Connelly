/* Wall-clock-based countdown timer (drift-free even if the tab is throttled
   in the background). Used for the 15-minute full-test clock, the per-
   question clock in Speed Drill, and question-level time tracking. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  function Timer(durationSeconds, onTick, onExpire) {
    this.durationMs = durationSeconds * 1000;
    this.onTick = onTick || function () {};
    this.onExpire = onExpire || function () {};
    this.endTime = null;
    this.remainingMs = this.durationMs;
    this.intervalId = null;
    this.running = false;
  }

  Timer.prototype._tick = function () {
    var remaining = Math.max(0, this.endTime - Date.now());
    this.remainingMs = remaining;
    this.onTick(remaining / 1000);
    if (remaining <= 0) {
      this.stop();
      this.onExpire();
    }
  };

  Timer.prototype.start = function () {
    this.endTime = Date.now() + this.remainingMs;
    this.running = true;
    var self = this;
    this.intervalId = setInterval(function () { self._tick(); }, 250);
    this._tick();
  };

  Timer.prototype.pause = function () {
    if (!this.running) return;
    this.remainingMs = Math.max(0, this.endTime - Date.now());
    clearInterval(this.intervalId);
    this.running = false;
  };

  Timer.prototype.resume = function () {
    if (this.running) return;
    this.start();
  };

  Timer.prototype.stop = function () {
    clearInterval(this.intervalId);
    this.running = false;
  };

  Timer.prototype.reset = function (durationSeconds) {
    this.stop();
    this.durationMs = durationSeconds * 1000;
    this.remainingMs = this.durationMs;
  };

  Timer.prototype.remainingSeconds = function () {
    if (this.running) this.remainingMs = Math.max(0, this.endTime - Date.now());
    return this.remainingMs / 1000;
  };

  Timer.prototype.elapsedMs = function () {
    return this.durationMs - this.remainingMs;
  };

  CCAT.Timer = Timer;
})(typeof window !== 'undefined' ? window : global);
