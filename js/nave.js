import { Laser } from './laser.js';

export class Nave {
  constructor({ nome, x, y, corPrincipal, corSecundaria, controles, aoAtirar }) {
    this.nome = nome;
    this.x = x;
    this.y = y;
    this.largura = 44;
    this.altura = 44;
    this.velocidade = 5;
    this.corPrincipal = corPrincipal;
    this.corSecundaria = corSecundaria;
    this.controles = controles;
    this.aoAtirar = aoAtirar;

    this.pontos = 0;
    this.ultimoTiro = 0;
    this.cooldownTiro = 250;
  }

  atualizar(teclas, canvasLargura, canvasAltura, lasers) {
    if (teclas[this.controles.esquerda] && this.x > 0) {
      this.x -= this.velocidade;
    }
    if (teclas[this.controles.direita] && this.x + this.largura < canvasLargura) {
      this.x += this.velocidade;
    }
    if (teclas[this.controles.cima] && this.y > 0) {
      this.y -= this.velocidade;
    }
    if (teclas[this.controles.baixo] && this.y + this.altura < canvasAltura) {
      this.y += this.velocidade;
    }

    if (teclas[this.controles.atirar]) {
      const agora = Date.now();
      if (agora - this.ultimoTiro >= this.cooldownTiro) {
        const pontoX = this.x + this.largura / 2;
        const pontoY = this.y - 10;

        lasers.push(new Laser(pontoX, pontoY, this.corPrincipal, this));
        this.ultimoTiro = agora;

        if (this.aoAtirar) {
          this.aoAtirar();
        }
      }
    }
  }

  desenhar(ctx) {
    ctx.save();
    ctx.fillStyle = this.corPrincipal;
    ctx.beginPath();
    ctx.moveTo(this.x + this.largura / 2, this.y);
    ctx.lineTo(this.x + this.largura, this.y + this.altura);
    ctx.lineTo(this.x + this.largura / 2, this.y + this.altura - 10);
    ctx.lineTo(this.x, this.y + this.altura);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = this.corSecundaria;
    ctx.fillRect(this.x + this.largura / 2 - 4, this.y + 14, 8, 12);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.nome, this.x + this.largura / 2, this.y + this.altura + 14);
    ctx.restore();
  }
}