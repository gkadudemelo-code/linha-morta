for (const a of document.querySelectorAll("[data-baixar]")) a.href = BAIXAR[a.dataset.baixar];
if (sessao.ler()) document.querySelector(".acoes .bt2").textContent = "Minha conta";
api("GET", "/api/ranking").then(({ ranking, roleta = [] }) => {
  $("rk-aviso").textContent = ranking.length ? "Recorde de cada conta. Atualiza quando o jogador termina uma partida." : "Ninguém no ranking ainda. O primeiro recorde pode ser seu.";
  $("rk").replaceChildren(...ranking.map((r, i) => { const l = no("li"); l.append(no("i", i + 1), no("span", r.apelido), no("span", dias(r.dias))); return l; }));
  $("rr-aviso").textContent = roleta.length ? "Vitórias de cada conta na roleta russa." : "Ninguém venceu ainda. A primeira vitória pode ser sua.";
  $("rr").replaceChildren(...roleta.map((r, i) => { const l = no("li"); l.append(no("i", i + 1), no("span", r.apelido), no("span", r.vitorias === 1 ? "1 vitória" : r.vitorias + " vitórias")); return l; }));
}).catch((e) => { $("rk-aviso").textContent = $("rr-aviso").textContent = e.message; });
