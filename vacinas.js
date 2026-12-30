"use strict";
/* =====================================================================
   Calendário de Vacinação — seção INFORMATIVA e INDEPENDENTE do app.
   - Base: calendário oficial público do Programa Nacional de
     Imunizações (PNI), Ministério da Saúde (conhecimento geral do
     calendário nacional vigente na data de criação deste piloto).
   - NÃO cruza com os valores do exame e NÃO gera recomendação
     personalizada: apenas reproduz, em linguagem simples, o que
     consta no calendário oficial para cada fase da vida.
   - Linguagem obrigatória: "no calendário oficial, para esta fase,
     constam..." — nunca "você precisa tomar X".
   - Quem aplica e decide é o profissional de saúde. A caderneta de
     vacinação e a UBS mais próxima são a confirmação final.
   ===================================================================== */

var VACINAS_FASES = [
  {
    fase: "Bebê (do nascimento aos 15 meses)",
    cartoes: [
      { idade: "Ao nascer", vacinas: ["BCG (dose única) — proteção contra formas graves da tuberculose", "Hepatite B (1ª dose)"] },
      { idade: "2 meses", vacinas: ["Pentavalente (1ª dose) — difteria, tétano, coqueluche, hepatite B e Haemophilus influenzae b", "VIP (1ª dose) — vacina inativada contra a poliomielite", "Pneumocócica 10 (1ª dose)", "Rotavírus (1ª dose) — vacina oral"] },
      { idade: "3 meses", vacinas: ["Meningocócica C (1ª dose)"] },
      { idade: "4 meses", vacinas: ["Pentavalente (2ª dose)", "VIP (2ª dose)", "Pneumocócica 10 (2ª dose)", "Rotavírus (2ª dose) — vacina oral"] },
      { idade: "5 meses", vacinas: ["Meningocócica C (2ª dose)"] },
      { idade: "6 meses", vacinas: ["Pentavalente (3ª dose)", "VIP (3ª dose)", "A partir dos 6 meses, a vacina da gripe (influenza) passa a fazer parte das campanhas anuais para os grupos definidos pelo Ministério da Saúde"] },
      { idade: "9 meses", vacinas: ["Febre amarela (dose inicial, nas áreas e condições recomendadas pelo calendário vigente)"] },
      { idade: "12 meses", vacinas: ["Tríplice viral (1ª dose) — sarampo, caxumba e rubéola", "Pneumocócica 10 (reforço)", "Meningocócica (reforço) — o tipo (C ou ACWY) segue o calendário vigente; confirme na UBS qual consta atualmente"] },
      { idade: "15 meses", vacinas: ["DTP (1º reforço) — difteria, tétano e coqueluche", "Reforço contra a poliomielite, conforme o calendário vigente (o Brasil vem substituindo a vacina oral pela inativada — confirme na UBS)", "Tetraviral (tríplice viral + varicela) ou tríplice viral e varicela, conforme o calendário vigente", "Hepatite A (dose, conforme o calendário vigente)"] }
    ]
  },
  {
    fase: "Criança (de 4 a 6 anos)",
    cartoes: [
      { idade: "4 anos", vacinas: ["DTP (2º reforço)", "Febre amarela (reforço, conforme o calendário vigente)", "Varicela (reforço/dose, conforme o calendário vigente)", "Reforço contra a poliomielite, conforme o calendário vigente (o Brasil vem substituindo a vacina oral pela inativada — confirme na UBS)"] },
      { idade: "Campanhas anuais", vacinas: ["Gripe (influenza): nas campanhas anuais, crianças de 6 meses a menores de 6 anos estão entre os grupos chamados pelo Ministério da Saúde — confirme a faixa etária de cada campanha"] }
    ]
  },
  {
    fase: "Adolescente (de 9 a 19 anos)",
    cartoes: [
      { idade: "9 a 14 anos", vacinas: ["HPV — para meninas e meninos nesta faixa, conforme o calendário vigente (o esquema de doses pode mudar; confirme na UBS)", "Dengue — incluída no calendário para adolescentes de 10 a 14 anos nos municípios definidos pelo Ministério da Saúde; confirme na UBS se a sua cidade participa e o que consta atualmente"] },
      { idade: "11 a 14 anos", vacinas: ["Meningocócica ACWY (dose ou reforço, conforme o calendário vigente)"] },
      { idade: "Adolescentes em geral", vacinas: ["dT (difteria e tétano): reforço a cada 10 anos, conforme a situação vacinal registrada na caderneta", "Hepatite B e tríplice viral: conforme a situação vacinal — quem não tem as doses registradas pode precisar completar o esquema; a UBS confere pela caderneta"] }
    ]
  },
  {
    fase: "Adulto (de 20 a 59 anos)",
    cartoes: [
      { idade: "A cada 10 anos", vacinas: ["dT (difteria e tétano) — reforço a cada 10 anos ao longo da vida adulta"] },
      { idade: "Conforme a situação vacinal", vacinas: ["Hepatite B — esquema de doses para quem não tomou na infância/adolescência", "Tríplice viral — 1 ou 2 doses conforme a idade e o registro na caderneta, nas faixas definidas pelo calendário vigente", "Febre amarela — dose para quem não tem registro e mora em área com recomendação ou vai viajar para área com recomendação, conforme a orientação vigente"] },
      { idade: "Campanhas anuais", vacinas: ["Gripe (influenza) — para os grupos prioritários definidos em cada campanha (profissionais de saúde, professores, pessoas com condições crônicas, entre outros definidos pelo Ministério da Saúde)"] }
    ]
  },
  {
    fase: "Gestante",
    cartoes: [
      { idade: "Durante a gestação", vacinas: ["dTpa — em geral a partir da 20ª semana de gestação, conforme o calendário vigente e a orientação do pré-natal", "Hepatite B — conforme a situação vacinal", "Gripe (influenza) — gestantes estão entre os grupos prioritários das campanhas"] },
      { idade: "Atenção", vacinas: ["A decisão sobre vacinas na gestação é sempre do profissional de saúde que acompanha o pré-natal. Leve a caderneta de vacinação em todas as consultas."] }
    ]
  },
  {
    fase: "Idoso (60 anos ou mais)",
    cartoes: [
      { idade: "Todos os anos", vacinas: ["Gripe (influenza) — idosos estão entre os grupos prioritários de todas as campanhas anuais"] },
      { idade: "Conforme a situação vacinal", vacinas: ["dT (difteria e tétano) — reforço a cada 10 anos", "Pneumocócica 23 — para grupos e condições específicas definidos pelo calendário vigente (confirme na UBS)", "Covid-19 — doses e periodicidade conforme o calendário e as campanhas vigentes, que mudam com o tempo; confirme na UBS"] },
      { idade: "Conforme a situação vacinal", vacinas: ["Hepatite B e febre amarela — conforme registro na caderneta e avaliação do profissional de saúde (na febre amarela, a avaliação individual é especialmente importante nesta fase)"] }
    ]
  }
];

function renderizarVacinas() {
  var cont = document.getElementById("conteudo-vacinas");
  if (!cont) return;
  var html = "";
  VACINAS_FASES.forEach(function (f) {
    html += '<h3 class="fase-titulo">' + esc(f.fase) + "</h3>";
    f.cartoes.forEach(function (c) {
      html += '<details class="cartao-vacina"><summary>' + esc(c.idade) + "</summary>" +
        '<p class="texto-apoio">No calendário oficial, para esta fase, constam:</p><ul>' +
        c.vacinas.map(function (v) { return "<li>" + esc(v) + "</li>"; }).join("") +
        "</ul></details>";
    });
  });
  cont.innerHTML = html;
}
