const TIPOS_LIXO = [
  {
    nome: 'Sucata Metálica',
    pontos: 10,
    velocidade: 2.2,
    caminhoSprite: 'assets/sprites/sucata.png',
    corFallback: '#94a3b8'
  },
  {
    nome: 'Painel Solar',
    pontos: 20,
    velocidade: 3.0,
    caminhoSprite: 'assets/sprites/painel.png',
    corFallback: '#38bdf8'
  },
  {
    nome: 'Satélite Antigo',
    pontos: 30,
    velocidade: 3.8,
    caminhoSprite: 'assets/sprites/satelite.png',
    corFallback: '#f97316'
  }
];

TIPOS_LIXO.forEach((tipo) => {
  const img = new Image();
  img.src = tipo.caminhoSprite;
  img.onerror = () => { img.falhou = true; };
  tipo.imagem = img;
});

export class Lixo {
  constructor(canvasLargura) {
    const escolhido = TIPOS_LIXO[Math.floor(Math.random() * TIPOS_LIXO.length)];

    this.tipo = escolhido.nome;
    this.pontos = escolhido.pontos;
    this.velocidade = escolhido.velocidade;
    this.imagem = escolhido.imagem;
    this.corFallback = escolhido.corFallback;

    this.largura = 52;
    this.altura = 52;
    this.x = Math.random() * (canvasLargura - this.largura);
    this.y = -this.altura;
    this.ativo = true;
  }

  atualizar(canvasAltura) {
    this.y += this.velocidade;

    if (this.y > canvasAltura) {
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
      ctx.fillStyle = this.corFallback;
      ctx.fillRect(this.x, this.y, this.largura, this.altura);
    }

    ctx.restore();
  }
}