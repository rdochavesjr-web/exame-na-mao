"use strict";
/* Formulário de revisão profissional (v16). Lê os textos direto do
   app.js: o que o profissional revisa é exatamente o que o app mostra. */
(function () {
  var CHAVE = "entendaExame_revisao", estadoRv = {};
  try { estadoRv = JSON.parse(localStorage.getItem(CHAVE) || "{}") || {}; } catch (e) {}
  function limite(v) {
    return [v.min !== undefined ? "abaixo de " + fmt(v.min) : "", v.max !== undefined ? "acima de " + fmt(v.max) : ""].filter(Boolean).join(" ou ");
  }
  var CONDICOES = { "tireoide-lenta": "TSH acima e T4 livre abaixo", "tireoide-comando": "TSH acima e T4 livre na faixa", "tireoide-acelerada": "TSH abaixo e T4 livre acima",
    "sangue-pequenas": "hemoglobina e VCM abaixo", "sangue-grandes": "hemoglobina abaixo e VCM acima", "sangue-varias": "dois ou mais entre hemoglobina, leucócitos e plaquetas abaixo",
    "sangue-hemacias": "hemácias abaixo, com hemoglobina e hematócrito na faixa", "ferro": "hemoglobina e ferritina abaixo", "acucar-dois": "glicose e glicada acima", "acucar-dia": "glicose acima e glicada na faixa",
    "gorduras": "triglicerídeos acima e HDL abaixo", "rins": "creatinina e ureia acima", "figado": "dois ou mais entre TGO, TGP e Gama GT acima" };
  var blocos = [
    { id: "regra-dobro", titulo: "Regra de urgência pelo dobro do limite", linhas: ["Valor acima de 2 vezes o limite máximo do laudo, ou abaixo da metade do mínimo: o app manda procurar atendimento no mesmo dia.",
      "Exemplos: TGP 90 (limite 40), triglicerídeos 310 (limite 150), TSH 9,5 (limite 4,5). Está adequado para cada exame?",
      "Exames em que essa regra está desligada: " + BIBLIOTECA.filter(function (d) { return d.semRegraDobro; }).map(function (d) { return d.nome; }).join(", ") + "."] },
    { id: "criticos", titulo: "Valores críticos (atendimento no mesmo dia)", linhas: Object.keys(VALORES_CRITICOS).map(function (k) { var d = itemPorId(k); return d.nome + ": " + limite(VALORES_CRITICOS[k]) + " " + d.unidade; })
      .concat(["Fonte de sódio, potássio, neutrófilos, ureia, creatinina, ácido úrico e T4 livre: tabela do PNCQ, 02/09/2025. Os demais limites não têm fonte registrada."]) }
  ];
  Object.keys(SEMAFORO).forEach(function (k) { blocos.push({ id: "semaforo-" + k, titulo: "Mensagem do semáforo: " + SEMAFORO[k].rotulo, linhas: [SEMAFORO[k].texto] }); });
  BIBLIOTECA.forEach(function (d) {
    blocos.push({ id: "exame-" + d.id, titulo: d.nome + " (" + d.unidade + ")", linhas: ["O que mede: " + d.oQueMede, "Acima: " + d.acima, "Abaixo: " + d.abaixo, "Perguntas: " + d.perguntas.join(" "), "Especialidades: " + d.especialidades.join(", ") + "."] });
  });
  EM_CONJUNTO.forEach(function (e) { blocos.push({ id: "conjunto-" + e.id, titulo: "Leitura em conjunto: " + e.area, linhas: [e.texto, "Aparece quando: " + CONDICOES[e.id] + "."] }); });
  blocos.push({ id: "urina", titulo: "Exame de urina", linhas: URINA.map(function (u) { return u.nome + ": " + u.texto; }).concat(["Glicose e corpos cetônicos marcados juntos: o app manda procurar atendimento no mesmo dia."]) });
  blocos.push({ id: "glossario", titulo: "Palavras explicadas", linhas: GLOSSARIO.map(function (g) { return g.termo + ": " + g.texto; }) });

  /* Se o texto mudar no app, a aprovação antiga não vale mais. */
  function marca(b) { var t = b.titulo + b.linhas.join("|"), x = 0; for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) | 0; return x; }
  blocos.forEach(function (b) { b.marca = marca(b); if (estadoRv[b.id] && estadoRv[b.id].marca !== b.marca) estadoRv[b.id] = null; });
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estadoRv)); } catch (e) {} atualizar(); }
  function feitos() { return blocos.filter(function (b) { var r = estadoRv[b.id]; return r && (r.op === "aprovar" || (r.op === "corrigir" && r.obs)); }).length; }
  function atualizar() {
    document.getElementById("progresso").textContent = feitos() + " de " + blocos.length + " blocos revisados";
    document.getElementById("rv-falta").textContent = feitos() === blocos.length ? "Todos os blocos foram revisados." : "Faltam " + (blocos.length - feitos()) + " blocos. Você pode enviar uma revisão parcial.";
  }
  document.getElementById("blocos").innerHTML = blocos.map(function (b) {
    var r = estadoRv[b.id] || {};
    function op(v, t) { return '<label><input type="radio" name="' + b.id + '" value="' + v + '"' + (r.op === v ? " checked" : "") + "> " + t + "</label>"; }
    return '<section class="rv-bloco" data-bloco="' + b.id + '"><h3>' + esc(b.titulo) + "</h3>" + b.linhas.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") +
      '<div class="rv-op">' + op("aprovar", "Aprovar") + op("corrigir", "Corrigir") + '</div><textarea rows="2" aria-label="Correção e fonte para ' + esc(b.titulo) + '" placeholder="Correção e fonte">' + esc(r.obs || "") + "</textarea></section>";
  }).join("");
  document.getElementById("blocos").addEventListener("input", function (ev) {
    var s = ev.target.closest("[data-bloco]"), id = s.getAttribute("data-bloco"), m = s.querySelector("input:checked");
    estadoRv[id] = { op: m ? m.value : "", obs: s.querySelector("textarea").value.trim(), marca: blocos.filter(function (b) { return b.id === id; })[0].marca };
    salvar();
  });
  ["nome", "registro"].forEach(function (c) {
    var e = document.getElementById("rv-" + c);
    e.value = typeof estadoRv["_" + c] === "string" ? estadoRv["_" + c] : "";
    e.addEventListener("input", function () { estadoRv["_" + c] = e.value; salvar(); });
  });
  document.getElementById("rv-enviar").addEventListener("click", function () {
    var st = document.getElementById("rv-status"), nome = (estadoRv._nome || "").trim(), reg = (estadoRv._registro || "").trim();
    if (!nome || !reg) { st.textContent = "Preencha seu nome e seu registro profissional, no começo da página."; return; }
    var L = ["REVISÃO PROFISSIONAL — EXAME NA MÃO", "Revisor: " + nome, "Registro: " + reg, "Data: " + dataBR(hojeLocal()), "Blocos revisados: " + feitos() + " de " + blocos.length, ""];
    blocos.forEach(function (b) {
      var r = estadoRv[b.id] || {};
      L.push("[" + (r.op === "aprovar" ? "APROVADO" : r.op === "corrigir" ? "CORRIGIR" : "NÃO REVISADO") + "] " + b.titulo);
      b.linhas.forEach(function (l) { L.push("   " + l); });
      if (r.obs) L.push("   >> Observação: " + r.obs);
      L.push("");
    });
    entregarArquivo("\ufeff" + L.join("\r\n"), "revisao-exame-na-mao-" + hojeLocal() + ".txt", "text/plain", function (x) {
      st.textContent = x === "erro" ? "Não consegui criar o arquivo neste aparelho." : x === "cancelado" ? "" : "Arquivo criado. Envie para quem pediu a revisão.";
    });
  });
  atualizar();
})();
