import { Nave } from './nave.js';
import { Lixo } from './lixo.js';
import { Explosao } from './explosao.js';
import { AudioManager } from './audio.js';
import { Database } from './database.js';
import { validarDadosNovoCadastro } from './validacao.js';

const abaLogin = document.getElementById('aba-login');
const abaCadastro = document.getElementById('aba-cadastro');
const abaRanking = document.getElementById('aba-ranking');

const formLogin = document.getElementById('form-login');
const formCadastro = document.getElementById('form-cadastro');
const painelRankingInicio = document.getElementById('painel-ranking-inicio');
const btnVoltarLoginRanking = document.getElementById('btn-voltar-login-ranking');
const msgCadSucesso = document.getElementById('msg-cad-sucesso');

const modoJogoLogin = document.getElementById('modo-jogo-login');
const blocoLoginP2 = document.getElementById('bloco-login-p2');

const telaInicio = document.getElementById('tela-inicio');
const telaJogo = document.getElementById('tela-jogo');
const telaFim = document.getElementById('tela-fim');

const labelP1 = document.getElementById('label-p1');
const labelP2 = document.getElementById('label-p2');
const hudP2 = document.getElementById('hud-p2');
const pontosP1El = document.getElementById('pontos-p1');
const pontosP2El = document.getElementById('pontos-p2');
const cronometroEl = document.getElementById('cronometro');
const btnSom = document.getElementById('btn-som');
const btnJogarNovamente = document.getElementById('btn-jogar-novamente');
const btnTrocarConta = document.getElementById('btn-trocar-conta');

const textoVencedor = document.getElementById('texto-vencedor');
const resumoPlacar = document.getElementById('resumo-placar');
const corpoRanking = document.getElementById('corpo-ranking');
const corpoRankingInicio = document.getElementById('corpo-ranking-inicio');

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const audio = new AudioManager();
const db = new Database();

let usuariosLogados = { p1: null, p2: null };
let nave1 = null;
let nave2 = null;
let doisJogadoresAtivo = false;
let lasers = [];
let lixos = [];
let explosoes = [];
let jogoAtivo = false;
let ultimoSpawnLixo = 0;
let tempoRestante = 60;
let intervaloCronometro = null;

function alternarAbaInicial(abaAtiva) {
  abaLogin.classList.remove('ativa');
  abaCadastro.classList.remove('ativa');
  abaRanking.classList.remove('ativa');

  formLogin.classList.add('oculto');
  formCadastro.classList.add('oculto');
  painelRankingInicio.classList.add('oculto');
  msgCadSucesso.textContent = '';

  if (abaAtiva === 'login') {
    abaLogin.classList.add('ativa');
    formLogin.classList.remove('oculto');
  } else if (abaAtiva === 'cadastro') {
    abaCadastro.classList.add('ativa');
    formCadastro.classList.remove('oculto');
  } else if (abaAtiva === 'ranking') {
    abaRanking.classList.add('ativa');
    painelRankingInicio.classList.remove('oculto');
    renderizarTabelaRanking(corpoRankingInicio, []);
  }
}

abaLogin.addEventListener('click', () => alternarAbaInicial('login'));
abaCadastro.addEventListener('click', () => alternarAbaInicial('cadastro'));
abaRanking.addEventListener('click', () => alternarAbaInicial('ranking'));
btnVoltarLoginRanking.addEventListener('click', () => alternarAbaInicial('login'));

modoJogoLogin.addEventListener('change', () => {
  if (modoJogoLogin.value === '2') {
    blocoLoginP2.classList.remove('oculto');
  } else {
    blocoLoginP2.classList.add('oculto');
  }
});

formCadastro.addEventListener('submit', (e) => {
  e.preventDefault();
  msgCadSucesso.textContent = '';

  const validacao = validarDadosNovoCadastro();
  if (!validacao.valido) return;

  const resultadoBanco = db.cadastrarUsuario(validacao.dados);

  if (!resultadoBanco.sucesso) {
    document.getElementById('erro-cad-usuario').textContent = resultadoBanco.erro;
    return;
  }

  msgCadSucesso.textContent = `Conta "${resultadoBanco.usuario.usuario}" cadastrada com sucesso! Agora faça login.`;
  formCadastro.reset();
});

formLogin.addEventListener('submit', (e) => {
  e.preventDefault();

  const erroLoginP1 = document.getElementById('erro-login-p1');
  const erroSenhaP1 = document.getElementById('erro-login-senha-p1');
  const erroLoginP2 = document.getElementById('erro-login-p2');
  const erroSenhaP2 = document.getElementById('erro-login-senha-p2');

  erroLoginP1.textContent = '';
  erroSenhaP1.textContent = '';
  erroLoginP2.textContent = '';
  erroSenhaP2.textContent = '';

  const idP1 = document.getElementById('login-identificador-p1').value.trim();
  const senhaP1 = document.getElementById('login-senha-p1').value;

  if (!idP1) {
    erroLoginP1.textContent = 'Informe seu usuário ou e-mail.';
    return;
  }
  if (!senhaP1) {
    erroSenhaP1.textContent = 'Informe sua senha.';
    return;
  }

  const authP1 = db.autenticarUsuario(idP1, senhaP1);
  if (!authP1.sucesso) {
    erroLoginP1.textContent = authP1.erro;
    return;
  }

  const modo2P = modoJogoLogin.value === '2';
  let authP2 = null;

  if (modo2P) {
    const idP2 = document.getElementById('login-identificador-p2').value.trim();
    const senhaP2 = document.getElementById('login-senha-p2').value;

    if (!idP2) {
      erroLoginP2.textContent = 'Informe o usuário ou e-mail do Piloto 2.';
      return;
    }
    if (!senhaP2) {
      erroSenhaP2.textContent = 'Informe a senha do Piloto 2.';
      return;
    }

    authP2 = db.autenticarUsuario(idP2, senhaP2);
    if (!authP2.sucesso) {
      erroLoginP2.textContent = authP2.erro;
      return;
    }

    if (authP1.usuario.id === authP2.usuario.id) {
      erroLoginP2.textContent = 'O Piloto 2 precisa usar uma conta diferente do Piloto 1.';
      return;
    }
  }

  usuariosLogados = {
    p1: authP1.usuario,
    p2: authP2 ? authP2.usuario : null
  };

  iniciarPartida(modo2P);
});

const teclasPressionadas = {};

window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && jogoAtivo) {
    e.preventDefault();
  }
  teclasPressionadas[e.code] = true;
});

window.addEventListener('keyup', (e) => {
  teclasPressionadas[e.code] = false;
});

btnSom.addEventListener('click', () => {
  const mutado = audio.alternarMudo();
  btnSom.textContent = mutado ? 'Som: OFF' : 'Som: ON';
});

const estrelas = Array.from({ length: 60 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  tamanho: Math.random() * 2 + 1,
  velocidade: Math.random() * 0.8 + 0.3
}));

function atualizarEDesenharFundo() {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#94a3b8';
  estrelas.forEach((estrela) => {
    estrela.y += estrela.velocidade;
    if (estrela.y > canvas.height) {
      estrela.y = 0;
      estrela.x = Math.random() * canvas.width;
    }
    ctx.fillRect(estrela.x, estrela.y, estrela.tamanho, estrela.tamanho);
  });
}

function verificarColisao(objA, objB, margemB = 0) {
  return (
    objA.x < objB.x + objB.largura - margemB &&
    objA.x + objA.largura > objB.x + margemB &&
    objA.y < objB.y + objB.altura - margemB &&
    objA.y + objA.altura > objB.y + margemB
  );
}

function atualizarPlacar() {
  pontosP1El.textContent = nave1.pontos;
  if (doisJogadoresAtivo && nave2) {
    pontosP2El.textContent = nave2.pontos;
  }
}

function renderizarTabelaRanking(elementoTbody, nomesDestaque = []) {
  const ranking = db.obterRanking();

  if (ranking.length === 0) {
    elementoTbody.innerHTML = `
      <tr>
        <td colspan="3" style="text-align: center; color: #94a3b8;">
          Nenhum piloto cadastrado ainda. Crie uma conta para inaugurar o ranking!
        </td>
      </tr>
    `;
    return;
  }

  elementoTbody.innerHTML = ranking
    .map((jogador, index) => {
      const medalhas = ['🥇 1º', '🥈 2º', '🥉 3º'];
      const posicao = medalhas[index] || `${index + 1}º`;
      const ehPilotoAtual = nomesDestaque.includes(jogador.usuario.toLowerCase());

      return `
        <tr class="${ehPilotoAtual ? 'piloto-atual' : ''}">
          <td>${posicao}</td>
          <td>${jogador.usuario} ${ehPilotoAtual ? '(Você)' : ''}</td>
          <td>${jogador.recorde} pts</td>
        </tr>
      `;
    })
    .join('');
}

function finalizarJogo() {
  jogoAtivo = false;
  clearInterval(intervaloCronometro);
  audio.pararMusicaFundo();
  audio.tocarFimDeJogo();

  const novoRecordeP1 = db.atualizarRecorde(nave1.nome, nave1.pontos);
  const userP1Atualizado = db.buscarPorUsuarioOuEmail(nave1.nome);

  const nomesAtuais = [nave1.nome.toLowerCase()];

  if (doisJogadoresAtivo && nave2) {
    nomesAtuais.push(nave2.nome.toLowerCase());
    const novoRecordeP2 = db.atualizarRecorde(nave2.nome, nave2.pontos);
    const userP2Atualizado = db.buscarPorUsuarioOuEmail(nave2.nome);

    if (nave1.pontos > nave2.pontos) {
      textoVencedor.textContent = `Vitória de ${nave1.nome} (Nave Vermelha)!`;
    } else if (nave2.pontos > nave1.pontos) {
      textoVencedor.textContent = `Vitória de ${nave2.nome} (Nave Amarela)!`;
    } else {
      textoVencedor.textContent = 'Empate Técnico na Limpeza Orbital!';
    }

    resumoPlacar.innerHTML = `
      <p><strong>${nave1.nome}:</strong> ${nave1.pontos} pts nesta partida | Maior recorde: <strong>${userP1Atualizado.recorde} pts</strong> ${novoRecordeP1 ? '🏆' : ''}</p>
      <p><strong>${nave2.nome}:</strong> ${nave2.pontos} pts nesta partida | Maior recorde: <strong>${userP2Atualizado.recorde} pts</strong> ${novoRecordeP2 ? '🏆' : ''}</p>
    `;
  } else {
    textoVencedor.textContent = `Missão Solo Concluída, ${nave1.nome}!`;
    resumoPlacar.innerHTML = `
      <p><strong>Piloto:</strong> ${nave1.nome}</p>
      <p><strong>Pontuação desta partida:</strong> ${nave1.pontos} pts</p>
      <p><strong>Maior recorde salvo:</strong> ${userP1Atualizado.recorde} pts ${novoRecordeP1 ? '🏆 Novo Recorde!' : ''}</p>
    `;
  }

  renderizarTabelaRanking(corpoRanking, nomesAtuais);

  telaJogo.classList.add('oculto');
  telaFim.classList.remove('oculto');
}

function iniciarCronometro() {
  tempoRestante = 60;
  cronometroEl.textContent = tempoRestante;

  clearInterval(intervaloCronometro);
  intervaloCronometro = setInterval(() => {
    if (!jogoAtivo) return;

    tempoRestante--;
    cronometroEl.textContent = tempoRestante;

    if (tempoRestante <= 0) {
      finalizarJogo();
    }
  }, 1000);
}

function loopJogo(timestamp) {
  if (!jogoAtivo) return;

  atualizarEDesenharFundo();

  if (timestamp - ultimoSpawnLixo > 700) {
    lixos.push(new Lixo(canvas.width));
    ultimoSpawnLixo = timestamp;
  }

  nave1.atualizar(teclasPressionadas, canvas.width, canvas.height, lasers);
  nave1.desenhar(ctx);

  if (doisJogadoresAtivo && nave2) {
    nave2.atualizar(teclasPressionadas, canvas.width, canvas.height, lasers);
    nave2.desenhar(ctx);
  }

  lasers.forEach((laser) => {
    laser.atualizar();
    laser.desenhar(ctx);
  });

  lixos.forEach((lixo) => {
    lixo.atualizar(canvas.height);
    lixo.desenhar(ctx);
  });

  lasers.forEach((laser) => {
    if (!laser.ativo) return;

    lixos.forEach((lixo) => {
      if (!lixo.ativo) return;

      if (verificarColisao(laser, lixo, 0)) {
        laser.ativo = false;
        lixo.ativo = false;

        laser.dono.pontos += lixo.pontos;
        atualizarPlacar();

        audio.tocarExplosao();

        const centroX = lixo.x + lixo.largura / 2;
        const centroY = lixo.y + lixo.altura / 2;
        explosoes.push(new Explosao(centroX, centroY, laser.cor));
      }
    });
  });

  explosoes.forEach((explosao) => {
    explosao.atualizar();
    explosao.desenhar(ctx);
  });

  lasers = lasers.filter((laser) => laser.ativo);
  lixos = lixos.filter((lixo) => lixo.ativo);
  explosoes = explosoes.filter((explosao) => !explosao.concluida);

  requestAnimationFrame(loopJogo);
}

function iniciarPartida(modo2P) {
  doisJogadoresAtivo = modo2P;
  labelP1.textContent = usuariosLogados.p1.usuario;

  audio.iniciar();
  audio.iniciarMusicaFundo();

  if (doisJogadoresAtivo) {
    hudP2.classList.remove('oculto');
    labelP2.textContent = usuariosLogados.p2.usuario;

    nave1 = new Nave({
      nome: usuariosLogados.p1.usuario,
      x: 200,
      y: canvas.height - 80,
      corPrincipal: '#ef4444',
      corSecundaria: '#991b1b',
      controles: { esquerda: 'KeyA', direita: 'KeyD', cima: 'KeyW', baixo: 'KeyS', atirar: 'Space' },
      aoAtirar: () => audio.tocarLaser(true)
    });

    nave2 = new Nave({
      nome: usuariosLogados.p2.usuario,
      x: 550,
      y: canvas.height - 80,
      corPrincipal: '#facc15',
      corSecundaria: '#a16207',
      controles: { esquerda: 'ArrowLeft', direita: 'ArrowRight', cima: 'ArrowUp', baixo: 'ArrowDown', atirar: 'Enter' },
      aoAtirar: () => audio.tocarLaser(false)
    });
  } else {
    hudP2.classList.add('oculto');
    nave2 = null;

    nave1 = new Nave({
      nome: usuariosLogados.p1.usuario,
      x: canvas.width / 2 - 22,
      y: canvas.height - 80,
      corPrincipal: '#ef4444',
      corSecundaria: '#991b1b',
      controles: { esquerda: 'KeyA', direita: 'KeyD', cima: 'KeyW', baixo: 'KeyS', atirar: 'Space' },
      aoAtirar: () => audio.tocarLaser(true)
    });
  }

  lasers = [];
  lixos = [];
  explosoes = [];
  atualizarPlacar();
  jogoAtivo = true;

  telaInicio.classList.add('oculto');
  telaFim.classList.add('oculto');
  telaJogo.classList.remove('oculto');

  iniciarCronometro();
  requestAnimationFrame(loopJogo);
}

btnJogarNovamente.addEventListener('click', () => {
  iniciarPartida(doisJogadoresAtivo);
});

btnTrocarConta.addEventListener('click', () => {
  telaFim.classList.add('oculto');
  telaInicio.classList.remove('oculto');
  formLogin.reset();
  blocoLoginP2.classList.add('oculto');
  alternarAbaInicial('login');
});