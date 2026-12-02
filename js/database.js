const CHAVE_BANCO = 'orbita_limpa_usuarios_db';

export class Database {
  constructor() {
    if (!localStorage.getItem(CHAVE_BANCO)) {
      localStorage.setItem(CHAVE_BANCO, JSON.stringify([]));
    }
  }

  listarUsuarios() {
    return JSON.parse(localStorage.getItem(CHAVE_BANCO)) || [];
  }

  buscarPorUsuarioOuEmail(identificador) {
    const usuarios = this.listarUsuarios();
    const termo = identificador.trim().toLowerCase();
    return usuarios.find(
      (u) => u.usuario.toLowerCase() === termo || u.email.toLowerCase() === termo
    );
  }

  cadastrarUsuario({ usuario, email, senha }) {
    const usuarios = this.listarUsuarios();

    if (this.buscarPorUsuarioOuEmail(usuario)) {
      return { sucesso: false, erro: 'Este nome de usuário já está cadastrado.' };
    }

    if (this.buscarPorUsuarioOuEmail(email)) {
      return { sucesso: false, erro: 'Este e-mail já está em uso.' };
    }

    const novoUsuario = {
      id: Date.now(),
      usuario: usuario.trim(),
      email: email.trim().toLowerCase(),
      senha,
      recorde: 0,
      criadoEm: new Date().toLocaleDateString('pt-BR')
    };

    usuarios.push(novoUsuario);
    localStorage.setItem(CHAVE_BANCO, JSON.stringify(usuarios));

    return { sucesso: true, usuario: novoUsuario };
  }

  autenticarUsuario(identificador, senha) {
    const encontrado = this.buscarPorUsuarioOuEmail(identificador);

    if (!encontrado) {
      return { sucesso: false, erro: 'Usuário ou e-mail não encontrado.' };
    }

    if (encontrado.senha !== senha) {
      return { sucesso: false, erro: 'Senha incorreta.' };
    }

    return { sucesso: true, usuario: encontrado };
  }

  atualizarRecorde(nomeUsuario, novaPontuacao) {
    const usuarios = this.listarUsuarios();
    const indice = usuarios.findIndex(
      (u) => u.usuario.toLowerCase() === nomeUsuario.toLowerCase()
    );

    if (indice !== -1 && novaPontuacao > usuarios[indice].recorde) {
      usuarios[indice].recorde = novaPontuacao;
      localStorage.setItem(CHAVE_BANCO, JSON.stringify(usuarios));
      return true;
    }
    return false;
  }

  // Retorna todos os pilotos ordenados pela maior pontuação (recorde)
  obterRanking() {
    const usuarios = this.listarUsuarios();
    return [...usuarios].sort((a, b) => b.recorde - a.recorde);
  }
}