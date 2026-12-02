export class AudioManager {
  constructor() {
    this.ctx = null;
    this.mutado = false;
    this.intervaloMusica = null;
  }

  iniciar() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  alternarMudo() {
    this.mutado = !this.mutado;
    return this.mutado;
  }

  tocarLaser(isPlayer1 = true) {
    if (this.mutado || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    const freqInicial = isPlayer1 ? 620 : 780;
    osc.frequency.setValueAtTime(freqInicial, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  tocarExplosao() {
    if (this.mutado || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  tocarFimDeJogo() {
    if (this.mutado || !this.ctx) return;

    const notas = [440, 392, 349.23, 261.63];
    notas.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + index * 0.15);

      gain.gain.setValueAtTime(0.1, this.ctx.currentTime + index * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + index * 0.15 + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + index * 0.15);
      osc.stop(this.ctx.currentTime + index * 0.15 + 0.2);
    });
  }

  iniciarMusicaFundo() {
    this.pararMusicaFundo();
    const sequencia = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    let passo = 0;

    this.intervaloMusica = setInterval(() => {
      if (this.mutado || !this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(sequencia[passo % sequencia.length], this.ctx.currentTime);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);
      passo++;
    }, 220);
  }

  pararMusicaFundo() {
    if (this.intervaloMusica) {
      clearInterval(this.intervaloMusica);
      this.intervaloMusica = null;
    }
  }
}