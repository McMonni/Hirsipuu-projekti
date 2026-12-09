// js/timer.js
// Pelin ajanotto (sekuntikello)

export class GameTimer {
  constructor(onTick = null) {
    this.onTick = onTick;
    this.startTime = 0;
    this.elapsedBeforePause = 0;
    this.intervalId = null;
    this.isRunning = false;
  }

  // Käynnistää ajastimen
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.startTime = performance.now();

    this.intervalId = setInterval(() => {
      if (typeof this.onTick === "function") {
        this.onTick(this.getElapsedSeconds());
      }
    }, 100);
  }

  // Pysäyttää ajastimen ja palauttaa kuluneen ajan sekunteina
  stop() {
    if (!this.isRunning) return this.getElapsedSeconds();
    this.elapsedBeforePause += performance.now() - this.startTime;
    this.isRunning = false;
    clearInterval(this.intervalId);
    this.intervalId = null;

    const finalTime = this.getElapsedSeconds();
    if (typeof this.onTick === "function") {
      this.onTick(finalTime);
    }
    return finalTime;
  }

  // Nollaa ajastimen uutta peliä varten
  reset() {
    this.stop();
    this.startTime = 0;
    this.elapsedBeforePause = 0;
    if (typeof this.onTick === "function") {
      this.onTick(0);
    }
  }

  // Palauttaa kuluneen ajan sekunteina (1 desimaali)
  getElapsedSeconds() {
    const currentRun = this.isRunning ? performance.now() - this.startTime : 0;
    const totalMs = this.elapsedBeforePause + currentRun;
    return Number((totalMs / 1000).toFixed(1));
  }
}
