const SPRITE_LASER_VERMELHO = new Image();
SPRITE_LASER_VERMELHO.src = 'assets/sprites/laser-vermelho.png';
SPRITE_LASER_VERMELHO.onerror = () => { SPRITE_LASER_VERMELHO.falhou = true; };

const SPRITE_LASER_AMARELO = new Image();
SPRITE_LASER_AMARELO.src = 'assets/sprites/laser-amarelo.png';
SPRITE_LASER_AMARELO.onerror = () => { SPRITE_LASER_AMARELO.falhou = true; };

export class Laser {
  constructor(x, y, cor, dono) {
    this.largura = 12;
    this.altura = 32;
    this.x = x - this.largura / 2;
    this.y = y;
    this.cor = cor;
    this.dono = dono;
    this.velocidade = 9;
    this.ativo = true;

    this.imagem = cor === '#ef4444' ? SPRITE_LASER_VERMELHO : SPRITE_LASER_AMARELO;
  }

  atualizar() {
    this.y -= this.velocidade;

    if (this.y + this.altura < 0) {
      this.ativo = false;
    }
  }

  desenhar(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const imagemPronta =
      this.imagem &&
      !this.imagem.falhou &&
      this.imagem.complete &&
      this.imagem.naturalWidth > 0;

    if (imagemPronta) {
      ctx.drawImage(this.imagem, this.x, this.y, this.largura, this.altura);
    } else {
      ctx.fillStyle = this.cor;
      ctx.fillRect(this.x, this.y, this.largura, this.altura);
    }

    ctx.restore();
  }
}