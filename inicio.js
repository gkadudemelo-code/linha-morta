for (const a of document.querySelectorAll("[data-baixar]")) a.href = BAIXAR[a.dataset.baixar];
if (sessao.ler()) document.querySelector(".acoes .bt2").textContent = "Minha conta";
api("GET", "/api/ranking").then(({ ranking }) => {
  $("rk-aviso").textContent = ranking.length ? "Recorde de cada conta. Atualiza quando o jogador termina uma partida." : "Ninguém no ranking ainda. O primeiro recorde pode ser seu.";
  $("rk").replaceChildren(...ranking.map((r, i) => { const l = no("li"); l.append(no("i", i + 1), no("span", r.apelido), no("span", dias(r.dias))); return l; }));
}).catch((e) => { $("rk-aviso").textContent = e.message; });
