let rating = 0;
document.addEventListener('DOMContentLoaded', () => {
  requireLogin();
  const user = getLoggedUser();
  if (user) { const n=$('[name="nome"]'), e=$('[name="email"]'); if(n) n.value=user.nome||''; if(e) e.value=user.email||''; }
  $$('.stars span').forEach((s, i) => s.onclick = () => { rating = i + 1; $$('.stars span').forEach((x, j) => x.classList.toggle('active', j < rating)); });
  $('#feedbackForm').onsubmit = async e => {
    e.preventDefault();
    if (!validateForm(e.target, ['categoria']) || !rating) return toast('Selecione uma nota e preencha os campos obrigatórios.', 'error');
    const data = Object.fromEntries(new FormData(e.target).entries());
    $('#loader')?.classList.remove('hidden'); setLoading(e.target, true, 'Enviando...');
    try {
      await apiPost('/comments', { ...data, rating });
      addToUserStore('feedbacks', { ...data, rating, dataEnvio: new Date().toISOString() });
      toast('Feedback enviado com sucesso! Obrigada pela sua avaliação.');
      e.target.reset(); rating = 0; $$('.stars span').forEach(x => x.classList.remove('active'));
    } catch (err) { toast('Erro ao enviar feedback. Tente novamente.', 'error'); }
    finally { $('#loader')?.classList.add('hidden'); setLoading(e.target, false); }
  };
});
