document.addEventListener('DOMContentLoaded', () => {
  const login = $('#loginForm');
  const register = $('#registerForm');
  const recover = $('#recoverForm');

  if (login) login.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailCpf = $('#email').value.trim();
    const senha = $('#senha').value.trim();
    login.querySelectorAll('.field-error,.invalid').forEach(el => el.classList?.remove?.('invalid') || el.remove());
    if (!emailCpf || !senha) return toast('Preencha email/CPF e senha para entrar.', 'error');
    const usuarios = getStore('usuarios', []);
    const user = usuarios.find(u => (u.email === emailCpf || u.cpf === emailCpf) && u.senha === senha);
    if (!user) return toast('Usuário ou senha inválidos. Crie uma conta ou revise os dados.', 'error');
    setLoggedUser(user);
    toast('Login realizado com sucesso!');
    setTimeout(() => location.href = 'dashboard.html', 700);
  });

  if (register) register.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(register)) return toast('Revise os campos destacados.', 'error');
    const u = { cpf: cpf.value.trim(), email: regEmail.value.trim(), nome: nome.value.trim(), senha: regSenha.value.trim() };
    const usuarios = getStore('usuarios', []);
    if (usuarios.some(user => user.email === u.email || user.cpf === u.cpf)) return toast('Já existe uma conta com esse email ou CPF.', 'error');
    $('#loader')?.classList.remove('hidden'); setLoading(register, true, 'Criando conta...');
    try {
      await apiPost('/users', u);
      setStore('usuarios', [...usuarios, u]);
      toast('Conta criada com sucesso! Faça login para continuar.');
      setTimeout(() => location.href = 'index.html', 900);
    } catch (err) { toast('Erro ao cadastrar conta. Verifique sua conexão.', 'error'); }
    finally { $('#loader')?.classList.add('hidden'); setLoading(register, false); }
  });

  if (recover) recover.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(recover)) return toast('Informe o email cadastrado.', 'error');
    const email = $('#recoverEmail').value.trim();
    $('#loader')?.classList.remove('hidden'); setLoading(recover, true, 'Enviando...');
    try {
      await apiPost('/posts', { email, acao: 'recuperar-senha' });
      toast('Código enviado com sucesso! Verifique seu email.');
    } catch (err) { toast('Erro ao enviar código. Tente novamente.', 'error'); }
    finally { $('#loader')?.classList.add('hidden'); setLoading(recover, false); }
  });
});
