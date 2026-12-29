const TELAS = ["entrar", "criar", "senha", "perfil"];
function avisar(t, ruim) { const a = $("aviso"); a.hidden = !t; a.textContent = t || ""; a.className = ruim ? "ruim" : ""; if (t && ruim) a.scrollIntoView({ block: "center" }); }
function mostrar(nome) { for (const t of TELAS) $("t-" + t).hidden = t !== nome; }
const trocarBarra = (h) => history.replaceState(null, "", location.pathname + location.search + "#" + h);
const daBarra = () => { const h = location.hash.slice(1); return ["entrar", "criar", "senha"].includes(h) ? h : "criar"; };
/** Liga um formulário: trava o botão, avisa da espera e mostra o erro */
function ligar(form, f) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const b = form.querySelector("button:not([type=button])"); if (b.disabled) return;
    b.disabled = true; const demora = setTimeout(() => avisar("Chamando o servidor. Se ele estava parado, leva até um minuto."), 1500);
    try { await f(); } catch (x) { if (x.s === 401 && !$("t-perfil").hidden && !/senha/i.test(x.message)) { sessao.por(""); mostrar("entrar"); } avisar(x.message, true); }
    clearTimeout(demora); b.disabled = false;
  });
}
function entrou(r) { sessao.por(r.token); history.replaceState(null, "", location.pathname + location.search); document.querySelectorAll("input[type=password]").forEach((i) => (i.value = "")); avisar(""); perfil(r.conta); scrollTo(0, 0); }
function perfil(c) {
  const d = c.dados || { moedas: 0, melhorias: {}, skins: ["sobrevivente"], skin: "sobrevivente", recorde_dias: 0, partidas: 0 };
  $("p-apelido").textContent = c.apelido; $("p-email").textContent = c.email; $("a-apelido").value = c.apelido; $("a-ranking").checked = c.no_ranking;
  const s = Object.hasOwn(CATALOGO.skins, d.skin) ? d.skin : "sobrevivente"; $("p-skin").src = "img/skin_" + s + ".png"; $("p-skin").alt = CATALOGO.skins[s].nome;
  $("p-num").replaceChildren(...[["Moedas", d.moedas], ["Recorde", dias(d.recorde_dias)], ["Partidas", d.partidas], ["Roleta", c.vitorias === 1 ? "1 vitória" : (c.vitorias || 0) + " vitórias"], ["Roupas", d.skins.length + " de " + Object.keys(CATALOGO.skins).length]].map(([a, b]) => { const x = no("div"); x.append(no("dt", a), no("dd", b)); return x; }));
  $("p-skins").replaceChildren(...Object.entries(CATALOGO.skins).map(([k, v]) => { const tem = d.skins.includes(k), l = no("li", null, tem ? "" : "falta"), i = no("img"); i.src = "img/skin_" + k + ".png"; i.alt = ""; i.width = 230; i.height = 200; l.append(i, no("b", v.nome), no("span", k === d.skin ? "Em uso" : tem ? "Sua" : v.segredo ? "Secreta" : v.preco + " moedas")); return l; }));
  $("p-melhorias").replaceChildren(...Object.entries(CATALOGO.melhorias).map(([k, v]) => { const l = no("li"); l.append(no("span", v.nome), no("span", (d.melhorias[k] || 0) + " de " + v.max)); return l; }));
  mostrar("perfil");
}
ligar(document.querySelector("#t-entrar form"), async () => entrou(await api("POST", "/api/entrar", { email: $("e-email").value, senha: $("e-senha").value })));
ligar(document.querySelector("#t-criar form"), async () => { const r = await api("POST", "/api/criar", { email: $("c-email").value, apelido: $("c-apelido").value, senha: $("c-senha").value, termo: VERSAO_TERMO }); entrou(r); avisar("Conta criada. No jogo, abra Entrar e use o mesmo e-mail (ou apelido) e a mesma senha."); });
ligar($("f-pedir"), async () => { await api("POST", "/api/esqueci", { email: $("s-email").value }); avisar(""); $("f-pedir").hidden = true; $("f-codigo").hidden = false; $("s-codigo").focus(); });
ligar($("f-codigo"), async () => { entrou(await api("POST", "/api/redefinir", { email: $("s-email").value, codigo: $("s-codigo").value, senha: $("s-senha").value })); avisar("Senha trocada. Os outros aparelhos vão pedir para entrar de novo."); });
ligar($("f-apelido"), async () => { perfil((await api("POST", "/api/apelido", { apelido: $("a-apelido").value })).conta); avisar("Apelido trocado."); });
ligar($("f-senha"), async () => { await api("POST", "/api/senha", { atual: $("a-atual").value, nova: $("a-nova").value }); $("a-atual").value = $("a-nova").value = ""; avisar("Senha trocada. Os outros aparelhos vão pedir para entrar de novo."); });
$("a-ranking").addEventListener("change", async (e) => { const v = e.target.checked; try { await api("POST", "/api/ranking", { aparecer: v }); avisar(v ? "Seu recorde aparece no ranking." : "Você saiu do ranking."); } catch (x) { e.target.checked = !v; avisar(x.message, true); } });
$("sair").addEventListener("click", async () => { try { await api("POST", "/api/sair", {}); } catch {} sessao.por(""); trocarBarra("entrar"); mostrar("entrar"); avisar("Você saiu da conta."); });
ligar($("f-apagar"), async () => { if (!confirm("Apagar a conta e todo o progresso? Não dá para desfazer.")) return; await api("POST", "/api/apagar", { senha: $("a-apagar").value }); sessao.por(""); trocarBarra("criar"); mostrar("criar"); avisar("Conta apagada."); });
for (const s of document.querySelectorAll("input[type=password]")) { // botão de ver a senha
  const l = no("span", null, "comver"), b = no("button", "Ver", "ver"); b.type = "button"; b.setAttribute("aria-label", "Ver a senha"); s.replaceWith(l); l.append(s, b);
  const pinta = (v) => { s.type = v ? "text" : "password"; b.textContent = v ? "Esconder" : "Ver"; b.setAttribute("aria-label", v ? "Esconder a senha" : "Ver a senha"); };
  b.addEventListener("click", () => { pinta(s.type === "password"); s.focus(); }); s.form.addEventListener("submit", () => pinta(false));
}
addEventListener("hashchange", () => { if (location.hash && !sessao.ler()) { avisar(""); $("f-pedir").hidden = false; $("f-codigo").hidden = true; mostrar(daBarra()); } });
(async () => {
  if (location.hash === "#senha" || !sessao.ler()) return mostrar(daBarra());
  avisar("Abrindo sua conta. Se o servidor estava parado, leva até um minuto.");
  try { const { conta } = await api("GET", "/api/eu"); avisar(""); perfil(conta); }
  catch (e) { if (e.s === 401) sessao.por(""); avisar(e.message, true); mostrar("entrar"); }
})();
