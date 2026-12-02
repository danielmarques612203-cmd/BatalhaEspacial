export function validarDadosNovoCadastro() {
  const usuarioInput = document.getElementById('cad-usuario');
  const emailInput = document.getElementById('cad-email');
  const senhaInput = document.getElementById('cad-senha');
  const confirmaInput = document.getElementById('cad-confirma');

  const erroUsuario = document.getElementById('erro-cad-usuario');
  const erroEmail = document.getElementById('erro-cad-email');
  const erroSenha = document.getElementById('erro-cad-senha');
  const erroConfirma = document.getElementById('erro-cad-confirma');

  let valido = true;

  function definirEstado(input, elementoErro, mensagem) {
    if (mensagem) {
      input.classList.add('invalido');
      input.classList.remove('valido');
      elementoErro.textContent = mensagem;
      valido = false;
    } else {
      input.classList.remove('invalido');
      input.classList.add('valido');
      elementoErro.textContent = '';
    }
  }

  const usuario = usuarioInput.value.trim();
  if (usuario.length < 3) {
    definirEstado(usuarioInput, erroUsuario, 'Mínimo de 3 caracteres.');
  } else if (/\s/.test(usuario)) {
    definirEstado(usuarioInput, erroUsuario, 'Não pode conter espaços.');
  } else {
    definirEstado(usuarioInput, erroUsuario, '');
  }

  const email = emailInput.value.trim();
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexEmail.test(email)) {
    definirEstado(emailInput, erroEmail, 'Digite um e-mail válido.');
  } else {
    definirEstado(emailInput, erroEmail, '');
  }

  const senha = senhaInput.value;
  if (senha.length < 6) {
    definirEstado(senhaInput, erroSenha, 'Mínimo de 6 caracteres.');
  } else if (!/\d/.test(senha)) {
    definirEstado(senhaInput, erroSenha, 'Inclua pelo menos 1 número.');
  } else {
    definirEstado(senhaInput, erroSenha, '');
  }

  const confirma = confirmaInput.value;
  if (confirma === '' || confirma !== senha) {
    definirEstado(confirmaInput, erroConfirma, 'As senhas não coincidem.');
  } else {
    definirEstado(confirmaInput, erroConfirma, '');
  }

  return {
    valido,
    dados: { usuario, email, senha }
  };
}