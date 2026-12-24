// Sessão guardada só neste navegador e pedidos ao servidor de contas
const CHAVE = "linha-morta-sessao";
let naMemoria = "";
const sessao = {
  ler() { try { return localStorage.getItem(CHAVE) || naMemoria; } catch { return naMemoria; } },
  por(t) { naMemoria = t || ""; try { t ? localStorage.setItem(CHAVE, t) : localStorage.removeItem(CHAVE); } catch {} },
};
async function api(metodo, rota, corpo) {
  const t = sessao.ler(), cab = {};
  if (t) cab.Authorization = "Bearer " + t;
  if (corpo) cab["Content-Type"] = "application/json";
  let r;
  try { r = await fetch(API + rota, { method: metodo, headers: cab, body: corpo ? JSON.stringify(corpo) : undefined, credentials: "omit", signal: AbortSignal.timeout(80000) }); }
  catch { throw Object.assign(new Error("Não consegui falar com o servidor. Confira a internet e tente de novo."), { s: 0 }); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.erro || "O servidor está fora do ar. Tente daqui a pouco."), { s: r.status });
  return d;
}
const $ = (id) => document.getElementById(id);
const no = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };
const dias = (n) => n + (n === 1 ? " dia" : " dias");
