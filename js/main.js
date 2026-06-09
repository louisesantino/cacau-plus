
function renderDashboard() {
  const user = getLoggedUser();
  const farms = getUserStore('fazendas', []);
  const plants = getUserStore('plantas', []);
  const feedbacks = getUserStore('feedbacks', []);
  const firstFarm = farms[0];

  if ($('#dashboardTitle')) $('#dashboardTitle').textContent = firstFarm?.fazenda || 'Bem-vindo ao Cacau+';
  if ($('#userNameLabel') && user) $('#userNameLabel').textContent = `Olá, ${user.nome || 'usuário'} • ${farms.length} fazenda(s) • ${plants.length} planta(s)`;
  if ($('#dashboardHint')) {
    $('#dashboardHint').innerHTML = farms.length
      ? 'Acompanhe seus cadastros, consulte plantações e use os atalhos para manter a fazenda atualizada.'
      : 'Sua conta está vazia. Cadastre sua primeira fazenda para começar a usar o sistema.';
  }

  if ($('#totalFazendas')) $('#totalFazendas').textContent = farms.length;
  if ($('#totalPlantas')) $('#totalPlantas').textContent = plants.length;
  if ($('#totalColheita')) $('#totalColheita').textContent = plants.filter(p => p.status === 'Pronto para Colheita').length;
  if ($('#totalFeedbacks')) $('#totalFeedbacks').textContent = feedbacks.length;

  const steps = [
    { ok: farms.length > 0, icon: '🏡', title: 'Cadastrar uma fazenda', desc: 'Crie a propriedade rural que será gerenciada.', href: 'fazenda.html' },
    { ok: plants.length > 0, icon: '🌱', title: 'Cadastrar uma planta/safra', desc: 'Registre cultura, variedade, local e status.', href: 'planta.html' },
    { ok: plants.length > 0, icon: '🔎', title: 'Consultar plantações', desc: 'Use busca e filtro para encontrar seus registros.', href: 'plantacoes.html' },
    { ok: feedbacks.length > 0, icon: '💬', title: 'Enviar feedback', desc: 'Avalie a experiência de uso do sistema.', href: 'feedback.html' }
  ];

  const stepsBox = $('#nextSteps');
  if (stepsBox) {
    stepsBox.innerHTML = steps.map(step => `
      <div class="step-item ${step.ok ? 'done' : ''}">
        <span class="step-icon">${step.ok ? '✓' : step.icon}</span>
        <div class="step-text">
          <strong>${step.title}</strong>
          <small>${step.ok ? 'Concluído.' : step.desc}</small>
        </div>
        <a class="step-action" href="${step.href}">${step.ok ? 'Abrir' : 'Fazer agora'}</a>
      </div>
    `).join('');
  }

  const recent = $('#recentPlants');
  if (recent) {
    if (!plants.length) {
      recent.innerHTML = `
        <div class="dashboard-empty">
          Nenhuma planta cadastrada ainda.<br>
          <a href="planta.html" class="btn btn-green">Cadastrar primeira planta</a>
        </div>
      `;
    } else {
      recent.innerHTML = plants.slice(-4).reverse().map(p => {
        const statusClass = p.status === 'Pronto para Colheita' ? 'ready' : p.status === 'Colhido' ? 'done' : '';
        return `
          <div class="recent-row">
            <div>
              <strong>${p.planta || 'Planta sem nome'}</strong>
              <small>${p.variedade || 'Sem variedade'} • ${p.local || 'Local não informado'} • ${formatDate(p.data)}</small>
            </div>
            <span class="recent-status ${statusClass}">${p.status || 'Em Crescimento'}</span>
          </div>
        `;
      }).join('');
    }
  }

  const apiStatus = $('#apiStatus');
  if (apiStatus) {
    apiGet('/posts/1')
      .then(() => {
        apiStatus.className = 'api-status ok';
        apiStatus.innerHTML = '✅ API conectada com sucesso. O sistema está consumindo dados externos via GET.';
      })
      .catch(() => {
        apiStatus.className = 'api-status fail';
        apiStatus.innerHTML = '⚠️ Não foi possível conectar à API. Verifique sua internet e tente novamente.';
      });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if ($('#dashboardTitle')) renderDashboard();

  if ($('.settings')) $('.gear').onclick = () => $('#configMenu').classList.toggle('hidden');
  if ($('#logoutBtn')) $('#logoutBtn').onclick = logout;

  const simpleForms = $$('[data-save]');
  simpleForms.forEach(form => {
    const key = form.dataset.save;
    const params = new URLSearchParams(location.search);
    const editIndex = params.get('edit');

    if (editIndex !== null) {
      const data = ['fazendas','plantas','feedbacks'].includes(key) ? getUserStore(key, [])[Number(editIndex)] : getStore(key, [])[Number(editIndex)];
      if (data) {
        Object.entries(data).forEach(([name, value]) => {
          const input = form.querySelector(`[name="${name}"]`);
          if (input) input.value = value;
        });
        const btn = form.querySelector('button[type="submit"], .btn.full');
        if (btn) btn.textContent = key === 'fazendas' ? 'Salvar Alterações da Fazenda' : key === 'plantas' ? 'Salvar Alterações da Planta/Safra' : 'Salvar Alterações';
      }
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateForm(form, ['observacoes'])) return toast('Revise os campos destacados antes de continuar.', 'error');
      const data = Object.fromEntries(new FormData(form).entries());
      if (key === 'plantas') data.dias = Number(data.dias || 180);
      $('#loader')?.classList.remove('hidden'); setLoading(form, true, 'Salvando...');
      try {
        editIndex !== null ? await apiPut('/posts/1', data) : await apiPost('/posts', data);
        if (['fazendas','plantas','feedbacks'].includes(key)) {
          editIndex !== null ? updateUserStore(key, editIndex, data) : addToUserStore(key, data);
        } else {
          const arr = getStore(key, []);
          if (editIndex !== null) arr[Number(editIndex)] = data; else arr.push(data);
          setStore(key, arr);
        }
        toast(editIndex !== null ? 'Alterações salvas com sucesso!' : 'Cadastro realizado com sucesso!');
        const destino = key === 'plantas' ? 'plantacoes.html' : key === 'usuarios' ? 'perfil.html' : 'perfil.html';
        setTimeout(() => location.href = destino, 900);
      } catch (err) { toast('Erro ao salvar. Verifique a conexão e tente novamente.', 'error'); }
      finally { $('#loader')?.classList.add('hidden'); setLoading(form, false); }
    });
  });
});
