export class Explosao {
  constructor(centroX, centroY, cor) {
    this.larguraFrame = 64;
    this.alturaFrame = 64;

    this.x = centroX - this.larguraFrame / 2;
    this.y = centroY - this.alturaFrame / 2;

    this.totalFrames = 5;
    this.frameAtual = 0;
    this.contadorTempo = 0;
    this.intervaloFrame = 4;
    this.concluida = false;

    this.spritesheet = this.gerarSpritesheet(cor);
  }

  gerarSpritesheet(cor) {
    const sheet = document.createElement('canvas');
    sheet.width = this.larguraFrame * this.totalFrames;
    sheet.height = this.alturaFrame;
    const sCtx = sheet.getContext('2d');

    for (let i = 0; i < this.totalFrames; i++) {
      const cx = i * this.larguraFrame + this.larguraFrame / 2;
      const cy = this.alturaFrame / 2;
      const raio = 6 + i * 5.5;

      sCtx.save();
      sCtx.globalAlpha = 1 - i * 0.18;
      sCtx.fillStyle = i % 2 === 0 ? cor : '#ffffff';

      for (let angulo = 0; angulo < Math.PI * 2; angulo += Math.PI / 4) {
        const px = Math.round(cx + Math.cos(angulo) * raio);
        const py = Math.round(cy + Math.sin(angulo) * raio);
        sCtx.fillRect(px - 3, py - 3, 6, 6);
      }
      sCtx.restore();
    }

    return sheet;
  }

  atualizar() {
    this.contadorTempo++;
    if (this.contadorTempo >= this.intervaloFrame) {
      this.contadorTempo = 0;
      this.frameAtual++;
      if (this.frameAtual >= this.totalFrames) {
        this.concluida = true;
      }
    }
  }

  desenhar(ctx) {
    if (this.concluida) return;

    const sx = this.frameAtual * this.larguraFrame;
    ctx.drawImage(
      this.spritesheet,
      sx, 0, this.larguraFrame, this.alturaFrame,
      this.x, this.y, this.larguraFrame, this.alturaFrame
    );
  }
}