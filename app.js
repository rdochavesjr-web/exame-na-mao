"use strict";
/* =====================================================================
   Exame na Mão — PILOTO INTERNO
   - 100% local: nenhum dado sai do aparelho (sem rede, sem servidor).
   - Sem login, sem pagamento (monetização é fase futura — ESPECIFICACAO §9).
   - Textos explicativos: biblioteca FIXA e segura (ESPECIFICACAO §3.4/§6.4).
   - A faixa de referência que vale é SEMPRE a impressa no laudo (§3.3).

   REGRA DE ALERTAS (§3.6), simples e documentada:
   - URGÊNCIA: valor > 2× o limite máximo da referência do laudo,
               OU valor < metade (0,5×) do limite mínimo da referência.
   - ATENÇÃO:  qualquer outro valor fora da faixa (acima do máx. ou
               abaixo do mín.), sem atingir o critério de urgência.
   Os alertas só recomendam procurar atendimento; nunca diagnosticam
   e nunca tranquilizam.

   SEMÁFORO DO RESULTADO (pedido do Raimundo, 2026-12-29): resume o
   exame pelo pior item, usando os mesmos níveis acima — VERMELHO se
   há urgência, AMARELO se há atenção, VERDE se está tudo dentro da
   faixa do laudo. Sempre acompanhado de selo com símbolo e texto
   (nunca só a cor); o verde nunca afirma que a pessoa está saudável.

   V2 (2026-12-30) — diferenciais aprovados (ver DIFERENCIAIS.md):
   - OUVIR: leitura em voz alta do resumo e de cada item, com a voz
     do próprio aparelho (SpeechSynthesis, gratuita, pt-BR, offline).
   - ACESSIBILIDADE: modo de letras grandes + alto contraste com um
     toque; a preferência fica salva NESTE aparelho (localStorage).
   - COMPARAR EXAMES: o exame atual pode ser salvo NESTE aparelho
     (localStorage) e comparado com um anterior — só variação numérica
     contra a faixa de cada laudo; NUNCA afirma melhora/piora de saúde.
   - RESUMO PARA O MÉDICO: além da impressão, texto compartilhável
     (navigator.share / área de transferência), sempre com o aviso de
     que é material de apoio gerado pelo paciente, não é diagnóstico.
   Nada continua saindo do aparelho: sem rede, sem servidor, sem login.
   ===================================================================== */

var AVISO_IA = "Este conteúdo foi gerado por inteligência artificial, é apenas informativo e não é um diagnóstico. Procure um médico para interpretar seu exame.";

/* ---------- Biblioteca fixa de itens (textos seguros, §6.4) ---------- */
/* Campos: nome, aliases (para achar no texto do PDF), unidade padrão,
   oQueMede, acima, abaixo, especialidades[]                          */
var BIBLIOTECA = [
  { id: "hemoglobina", nome: "Hemoglobina", aliases: ["hemoglobina"], excluirSe: ["glicada", "glicosilada", "corpuscular", "urin"], unidade: "g/dL",
    oQueMede: "A hemoglobina é a proteína que fica dentro das células vermelhas do sangue e carrega o oxigênio dos pulmões para todo o corpo. É um dos principais itens para avaliar se há anemia.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como desidratação (sangue mais concentrado), morar em lugar alto, fumar ou alterações nos pulmões, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como perda de sangue, falta de ferro, de vitamina B12 ou de folato, ou doenças de longa duração, entre outras condições que só um médico pode investigar.",
    perguntas: ["Algum remédio que eu tomo, ou a minha alimentação, pode ter relação com este valor?", "Preciso repetir este exame ou investigar o ferro e as vitaminas do sangue?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "hemacias", nome: "Hemácias", aliases: ["hemacias", "hemácias", "eritrocitos", "eritrócitos"], excluirSe: ["urin"], unidade: "milhões/mm³",
    oQueMede: "As hemácias são as células vermelhas do sangue. Este item conta quantas delas existem em cada gotinha de sangue; junto com a hemoglobina e o hematócrito, ele ajuda a avaliar o transporte de oxigênio e a presença de anemia.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como desidratação ou morar em lugar alto, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como perda de sangue ou falta de nutrientes importantes para formar o sangue, como ferro, vitamina B12 e folato, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor, junto com a hemoglobina e o hematócrito, indica que eu devo investigar alguma causa?", "Preciso repetir este exame em quanto tempo?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "hematocrito", nome: "Hematócrito", aliases: ["hematocrito", "hematócrito"], unidade: "%",
    oQueMede: "O hematócrito mostra que parte do volume do sangue é ocupada pelas células vermelhas. Ele anda junto com a hemoglobina e ajuda a confirmar o que ela indica.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como desidratação (quando falta líquido, o sangue fica mais concentrado) ou morar em lugar alto, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como perda de sangue, falta de ferro ou de vitaminas, ou excesso de líquido no corpo, entre outras condições que só um médico pode investigar.",
    perguntas: ["Eu estava bem hidratado no dia da coleta? Isso pode ter mudado este valor?", "Este resultado combina com o da minha hemoglobina?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "leucocitos", nome: "Leucócitos", aliases: ["leucocitos", "leucócitos", "globulos brancos", "glóbulos brancos"], unidade: "mil/mm³",
    oQueMede: "Os leucócitos são as células de defesa do corpo. Este é o total delas; o laudo também pode trazer a contagem separada de cada tipo (neutrófilos, linfócitos e outros), que o médico avalia em conjunto.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como infecções, inflamações, estresse do corpo (por exemplo, após cirurgia) ou uso de alguns medicamentos, como corticoides, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como alguns vírus, uso de certos medicamentos ou alterações na medula óssea, que é onde o sangue é produzido, entre outras condições que só um médico pode investigar.",
    perguntas: ["Pode haver relação com alguma infecção ou inflamação recente que eu tive?", "Os tipos separados de leucócitos (neutrófilos, linfócitos) mudam a leitura deste total?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "plaquetas", nome: "Plaquetas", aliases: ["plaquetas"], excluirSe: ["volume"], unidade: "mil/mm³",
    oQueMede: "As plaquetas são os pedacinhos de célula que ajudam o sangue a coagular, isto é, a estancar sangramentos formando uma espécie de tampão no local da lesão.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como inflamações, recuperação após cirurgia ou sangramento, ou falta de ferro, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como uso de alguns medicamentos, consumo de álcool, alterações no fígado, no baço ou na medula óssea, entre outras condições que só um médico pode investigar. Contagem muito baixa pede avaliação médica sem demora.",
    perguntas: ["Algum remédio que eu tomo pode baixar as minhas plaquetas?", "Preciso evitar algum esforço ou atividade enquanto estiver com este valor?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "glicose", nome: "Glicose", aliases: ["glicose", "glicemia"], excluirSe: ["média estimada", "media estimada", "gme", "urin"], unidade: "mg/dL",
    oQueMede: "A glicose é o açúcar que circula no sangue e serve de energia para o corpo. Este exame costuma ser feito em jejum e é um dos itens usados para acompanhar o risco e o controle do diabetes.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alimentação recente (quando o jejum não foi completo), uso de alguns medicamentos, como corticoides, ou alterações no pâncreas e no aproveitamento do açúcar pelo corpo, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como jejum prolongado, uso de medicamentos para diabetes ou consumo de álcool, entre outras condições que só um médico pode investigar.",
    perguntas: ["Devo repetir a glicose em jejum ou há outro exame que complemente este resultado?", "O meu jejum antes da coleta estava completo? Isso muda a leitura?"], especialidades: ["Endocrinologista", "Clínico geral"] },
  { id: "colesterol_total", nome: "Colesterol total", aliases: ["colesterol total"], unidade: "mg/dL",
    oQueMede: "O colesterol total é a soma das principais gorduras transportadas no sangue, incluindo o HDL e o LDL. Ele nunca é avaliado sozinho: o médico olha o conjunto das frações e o risco de cada pessoa.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alimentação rica em gorduras, tendência familiar (genética), alterações da tireoide ou dos rins, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa são menos comuns e podem estar associados a diferentes situações, como alimentação insuficiente ou alterações da tireoide e do fígado, entre outras condições que só um médico pode investigar.",
    perguntas: ["Olhando as frações juntas (HDL, LDL e triglicerídeos), como fica o meu conjunto?", "Preciso repetir este exame em quanto tempo?"], especialidades: ["Clínico geral", "Cardiologista"] },
  { id: "hdl", nome: "Colesterol HDL", aliases: ["hdl"], excluirSe: ["nao-hdl", "nao hdl"], unidade: "mg/dL",
    oQueMede: "O HDL é uma das frações do colesterol: ele recolhe parte do colesterol dos vasos e leva de volta ao fígado. Ele é avaliado sempre em conjunto com as outras frações (LDL e triglicerídeos) e com o risco de cada pessoa.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como a prática regular de atividade física, entre outras condições que só um médico pode investigar, sempre no conjunto das outras frações.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como sedentarismo, tabagismo, excesso de peso ou triglicerídeos altos, entre outras condições que só um médico pode investigar.",
    perguntas: ["O que, no meu caso, mais costuma influenciar esta fração protetora?", "Este valor compensa ou preocupa junto com o meu LDL?"], especialidades: ["Clínico geral", "Cardiologista"] },
  { id: "ldl", nome: "Colesterol LDL", aliases: ["ldl"], unidade: "mg/dL",
    oQueMede: "O LDL é a fração do colesterol que pode se depositar na parede das artérias ao longo dos anos. A meta dele muda de pessoa para pessoa: por isso, muitos laudos trazem uma tabela de metas conforme o risco de cada um, em vez de uma faixa única.",
    acima: "Valores acima da meta indicada para o seu perfil podem estar associados a diferentes situações, como alimentação rica em gordura saturada, tendência familiar (genética) ou alterações da tireoide, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa são menos comuns e devem ser avaliados pelo médico no seu contexto, junto com as demais frações do colesterol.",
    perguntas: ["Qual é a meta de LDL indicada para o meu perfil de risco?", "Alguém na minha família tem colesterol alto; isso interfere neste valor?"], especialidades: ["Clínico geral", "Cardiologista"] },
  { id: "triglicerideos", nome: "Triglicerídeos", aliases: ["triglicerideos", "triglicérides", "triglicerides"], unidade: "mg/dL",
    oQueMede: "Os triglicerídeos são um tipo de gordura do sangue, muito ligada à alimentação — principalmente açúcar, massas e álcool — e ao controle do açúcar no corpo. O resultado muda bastante conforme o jejum.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como excesso de açúcar e de peso, consumo de álcool, diabetes fora de controle ou uso de alguns medicamentos, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa são menos comuns e podem estar associados a alimentação insuficiente ou a jejum prolongado, entre outras condições que só um médico pode investigar.",
    perguntas: ["Açúcar, massas ou álcool na minha rotina podem ter relação com este valor?", "O jejum antes da coleta pode ter alterado este resultado?"], especialidades: ["Clínico geral", "Endocrinologista", "Cardiologista"] },
  { id: "ureia", nome: "Ureia", aliases: ["ureia", "uréia"], excluirSe: ["urin"], unidade: "mg/dL",
    oQueMede: "A ureia é um resíduo que sobra do aproveitamento das proteínas dos alimentos e é eliminado pelos rins. Ela sobe e desce com a alimentação e com a hidratação, por isso é avaliada junto com a creatinina.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como desidratação, alimentação muito rica em proteínas ou alterações no funcionamento dos rins, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como alimentação pobre em proteínas, ingestão de muito líquido ou alterações no fígado, entre outras condições que só um médico pode investigar.",
    perguntas: ["A minha hidratação ou a proteína da minha alimentação podem explicar este valor?", "Como este resultado se relaciona com a minha creatinina?"], especialidades: ["Nefrologista", "Clínico geral"] },
  { id: "creatinina", nome: "Creatinina", aliases: ["creatinina"], excluirSe: ["urin", "clearance", "depuracao"], unidade: "mg/dL",
    oQueMede: "A creatinina é um resíduo produzido pelos músculos e eliminado pelos rins; é o item mais usado para acompanhar o funcionamento dos rins. Quem tem mais massa muscular tende a ter valores um pouco maiores.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alterações no funcionamento dos rins, desidratação, uso de alguns medicamentos ou massa muscular muito grande, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como pouca massa muscular (comum em idosos e em pessoas acamadas), entre outras condições que só um médico pode investigar.",
    perguntas: ["Por este resultado, como o senhor avalia o funcionamento dos meus rins?", "Algum remédio que eu tomo pode alterar a creatinina?"], especialidades: ["Nefrologista", "Clínico geral"] },
  { id: "tgo", nome: "TGO (AST)", aliases: ["tgo", "ast", "aspartato", "transaminase oxalacética", "transaminase oxalacetica"], unidade: "U/L",
    oQueMede: "A TGO (também chamada de AST) é uma enzima presente no fígado, no coração e nos músculos. Como ela existe em vários órgãos, um valor alterado precisa ser interpretado junto com os outros exames.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como esforço muscular intenso recente (inclusive exercício), uso de medicamentos, consumo de álcool ou alterações no fígado, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa são menos comuns e devem ser avaliados pelo médico no seu contexto.",
    perguntas: ["Fiz esforço físico forte ou tomei algum remédio perto da coleta que possa explicar este valor?", "Preciso investigar o fígado ou os músculos com algum outro exame?"], especialidades: ["Clínico geral", "Hepatologista"] },
  { id: "tgp", nome: "TGP (ALT)", aliases: ["tgp", "alt", "alanina", "transaminase pirúvica", "transaminase piruvica"], unidade: "U/L",
    oQueMede: "A TGP (também chamada de ALT) é uma enzima encontrada principalmente no fígado; por isso, entre as enzimas, ela é a que mais aponta para esse órgão e ajuda a acompanhar a saúde dele.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como acúmulo de gordura no fígado, consumo de álcool, uso de medicamentos ou inflamações do fígado, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa são menos comuns e devem ser avaliados pelo médico no seu contexto.",
    perguntas: ["Algum remédio que eu tomo pode alterar esta enzima do fígado?", "Há algum exame complementar que ajude a entender este resultado no meu caso?"], especialidades: ["Clínico geral", "Hepatologista"] },
  { id: "tsh", nome: "TSH", aliases: ["tsh"], unidade: "µUI/mL",
    oQueMede: "O TSH é um hormônio produzido no cérebro que comanda a tireoide, a glândula que regula o ritmo do corpo (energia, peso, coração). Quando a tireoide trabalha pouco, o TSH costuma subir; quando ela acelera, o TSH costuma cair. A faixa muda na gravidez e com a idade.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações relacionadas ao funcionamento da tireoide, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações relacionadas ao funcionamento da tireoide ou ao uso de hormônio da tireoide, entre outras condições que só um médico pode investigar.",
    perguntas: ["Há algum outro exame da tireoide que complemente este resultado?", "Se eu tomo hormônio da tireoide, a minha dose pode ter relação com este valor?"], especialidades: ["Endocrinologista", "Clínico geral"] },
  { id: "hba1c", nome: "Hemoglobina glicada (HbA1c)", aliases: ["hemoglobina glicada", "hemoglobina glicosilada", "hba1c"], unidade: "%",
    oQueMede: "A hemoglobina glicada mostra a média do açúcar no sangue nos últimos 2 a 3 meses. Ela não depende do jejum do dia e é avaliada junto com a glicose.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como açúcar no sangue mais alto nos últimos meses, falta de ferro ou uso de alguns medicamentos, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como perda de sangue recente, alguns tipos de anemia ou alterações que mudam o tempo de vida das células vermelhas, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor combina com a minha glicose?", "Anemia ou outra condição minha pode mudar a leitura deste exame?"], especialidades: ["Endocrinologista", "Clínico geral"] },
  { id: "nao_hdl", nome: "Colesterol não-HDL", aliases: ["nao-hdl", "nao hdl"], unidade: "mg/dL",
    oQueMede: "O colesterol não-HDL é o colesterol total menos o HDL. Ele reúne as frações que podem se depositar nas artérias, e a meta muda conforme o risco de cada pessoa.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alimentação rica em gorduras, tendência familiar ou alterações da tireoide, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como alimentação insuficiente ou uso de medicamentos para o colesterol, entre outras condições que só um médico pode investigar.",
    perguntas: ["Qual é a meta deste valor para o meu perfil de risco?", "Como ele se relaciona com o meu LDL?"], especialidades: ["Clínico geral", "Cardiologista"] },
  { id: "ferritina", nome: "Ferritina", aliases: ["ferritina"], unidade: "ng/mL",
    oQueMede: "A ferritina é a proteína que guarda o ferro no corpo. Ela ajuda a avaliar o estoque de ferro, mas também pode subir quando há inflamação.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como inflamações, infecções, consumo de álcool, alterações no fígado ou excesso de ferro, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como estoque baixo de ferro, perda de sangue (inclusive menstruação intensa) ou pouco ferro na alimentação, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor mostra bem o meu estoque de ferro, ou uma inflamação pode ter interferido?", "Preciso de outros exames do ferro para completar a leitura?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "vitamina_d", nome: "Vitamina D (25-OH)", aliases: ["vitamina d", "25-hidroxi", "25 hidroxi", "25-oh"], unidade: "ng/mL",
    oQueMede: "A vitamina D ajuda o corpo a aproveitar o cálcio e participa da saúde dos ossos e dos músculos. A maior parte é produzida pela pele com a luz do sol.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como uso de suplementos em quantidade maior que a necessária, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como pouca exposição ao sol, dificuldade de absorção no intestino ou uso de alguns medicamentos, entre outras condições que só um médico pode investigar.",
    perguntas: ["Qual é o valor adequado para a minha idade e as minhas condições?", "Se eu já tomo suplemento, preciso rever isso com o senhor?"], especialidades: ["Endocrinologista", "Clínico geral"] },
  { id: "vitamina_b12", nome: "Vitamina B12", aliases: ["vitamina b12", "vitamina b 12", "cianocobalamina", "cobalamina"], unidade: "pg/mL",
    oQueMede: "A vitamina B12 participa da formação do sangue e do funcionamento dos nervos. Ela vem principalmente de alimentos de origem animal.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como uso de suplementos ou alterações no fígado ou no sangue, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como alimentação sem produtos de origem animal, dificuldade de absorção no estômago ou no intestino, ou uso prolongado de alguns medicamentos, entre outras condições que só um médico pode investigar.",
    perguntas: ["A minha alimentação ou algum remédio pode explicar este valor?", "Preciso de outro exame para confirmar este resultado?"], especialidades: ["Clínico geral", "Hematologista"] },
  { id: "acido_urico", nome: "Ácido úrico", aliases: ["acido urico"], unidade: "mg/dL",
    oQueMede: "O ácido úrico é um resíduo do aproveitamento de substâncias presentes nas células e em alguns alimentos. Ele é eliminado principalmente pelos rins.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como desidratação, consumo de álcool, alimentação rica em carnes e frutos do mar, uso de alguns medicamentos ou alterações nos rins, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como uso de alguns medicamentos ou alterações no fígado ou nos rins, entre outras condições que só um médico pode investigar.",
    perguntas: ["A minha alimentação ou algum remédio pode ter relação com este valor?", "Preciso acompanhar este valor mesmo sem sentir dor nas articulações?"], especialidades: ["Clínico geral", "Reumatologista"] },
  { id: "t4_livre", nome: "T4 livre", aliases: ["t4 livre", "t4l", "tiroxina livre"], unidade: "ng/dL",
    oQueMede: "O T4 livre é um hormônio produzido pela tireoide, na forma que fica pronta para o corpo usar. Ele é lido em conjunto com o TSH.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como tireoide acelerada ou uso de hormônio da tireoide, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como tireoide trabalhando pouco ou uso de alguns medicamentos, entre outras condições que só um médico pode investigar.",
    perguntas: ["Como fica a leitura deste valor junto com o meu TSH?", "Algum remédio ou suplemento, como a biotina, pode ter interferido?"], especialidades: ["Endocrinologista", "Clínico geral"] },
  { id: "ggt", nome: "Gama GT (GGT)", aliases: ["ggt", "gama gt", "gama-gt", "gama glutamil", "gamaglutamil", "gama-glutamil"], unidade: "U/L",
    oQueMede: "A Gama GT é uma enzima ligada ao fígado e às vias por onde passa a bile. Ela é avaliada junto com a TGO, a TGP e outros exames do fígado.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como consumo de álcool, uso de alguns medicamentos, gordura no fígado ou alterações nas vias da bile, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como variações sem importância clínica na maioria das vezes, entre outras condições que só um médico pode investigar.",
    perguntas: ["Algum remédio ou o consumo de álcool pode explicar este valor?", "Este resultado combina com a minha TGO e a minha TGP?"], especialidades: ["Clínico geral", "Hepatologista"] }
];

function itemPorId(id) {
  for (var i = 0; i < BIBLIOTECA.length; i++) if (BIBLIOTECA[i].id === id) return BIBLIOTECA[i];
  return null;
}
function itemPorNome(nome) {
  var n = normalizar(nome);
  for (var i = 0; i < BIBLIOTECA.length; i++) {
    if (normalizar(BIBLIOTECA[i].nome) === n) return BIBLIOTECA[i];
    for (var j = 0; j < BIBLIOTECA[i].aliases.length; j++)
      if (normalizar(BIBLIOTECA[i].aliases[j]) === n) return BIBLIOTECA[i];
  }
  return null;
}
function normalizar(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}
/* Leitura de número em formato brasileiro, sem multiplicar por 10 ou 1000:
   - "13,8" → 13,8 (vírgula é o decimal);
   - "1.234,56" → 1234,56 (ponto é milhar quando há vírgula);
   - "232.000" → 232000 (ponto de milhar: grupo único de 3 dígitos);
   - "0.9" / "13.8" → 0,9 / 13,8 (ponto decimal digitado pelo usuário). */
function parseNumero(txt) {
  if (txt === null || txt === undefined || txt === "") return null;
  var s = String(txt).trim().replace(/\s+/g, "");
  if (s === "") return null;
  var temVirgula = s.indexOf(",") !== -1;
  var temPonto = s.indexOf(".") !== -1;
  if (temVirgula && temPonto) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (temVirgula) {
    s = s.replace(",", ".");
  } else if (temPonto) {
    var partes = s.split(".");
    if (/^[1-9]\d{0,2}(\.\d{3}){2,}$/.test(s)) return parseFloat(s.replace(/\./g, ""));
    var milhar = partes.length === 2 && partes[1].length === 3 &&
      partes[0].length >= 1 && partes[0].length <= 3 && partes[0] !== "0";
    if (milhar) s = partes[0] + partes[1];
    /* senão, o ponto é decimal e fica como está */
  }
  var v = parseFloat(s);
  return isNaN(v) ? null : v;
}
function fmt(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return String(n).replace(".", ",");
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

/* ---------- Estado (só em memória; nada é salvo nem enviado) ---------- */
var estado = { itens: [] }; // itens: {itemId, nome, valor, unidade, min, max}

/* ---------- Navegação entre telas ---------- */
var TELAS = ["tela-inicio", "tela-entrada", "tela-conferencia", "tela-resultado", "tela-vacinas", "tela-resumo-doc", "tela-glossario"];
function mostrarTela(id) {
  TELAS.forEach(function (t) {
    document.getElementById(t).classList.toggle("escondida", t !== id);
  });
  document.body.classList.toggle("tela-interna", id !== "tela-inicio");
  window.scrollTo(0, 0);
  try {
    var h = document.getElementById(id).querySelector("h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  } catch (e) {}
}

/* ---------- Dados da pessoa + IMC informativo ---------- */
function dadosPessoa() {
  var sexoEl = document.getElementById("campo-sexo");
  return {
    idade: document.getElementById("campo-idade").value.trim(),
    altura: document.getElementById("campo-altura").value.trim(),
    peso: document.getElementById("campo-peso").value.trim(),
    sexo: sexoEl ? sexoEl.value : ""
  };
}
/* ---------- TFGe — estimativa do trabalho dos rins (v7, 2026-12-30) ----------
   Fórmula CKD-EPI 2021 (sem raça), a mesma que muitos laboratórios já
   imprimem no laudo a partir da creatinina, da idade e do sexo. O app
   mostra a ESTIMATIVA com as limitações declaradas e NUNCA a classifica
   em estágios: interpretar é do médico. Sem idade, sem sexo ou sem
   creatinina, não calcula. */
function calcularTFGe(creatinina, sexo, idade) {
  var scr = parseNumero(String(creatinina)), anos = parseNumero(String(idade));
  if (scr === null || scr <= 0 || anos === null || anos < 18) return null;
  if (sexo !== "F" && sexo !== "M") return null;
  var k = sexo === "F" ? 0.7 : 0.9, alfa = sexo === "F" ? -0.241 : -0.302;
  var r = scr / k;
  var v = 142 * Math.pow(Math.min(r, 1), alfa) * Math.pow(Math.max(r, 1), -1.200) * Math.pow(0.9938, anos);
  if (sexo === "F") v *= 1.012;
  return Math.round(v);
}
function textoTFGe(itens) {
  var d = dadosPessoa();
  var creat = null;
  itens.forEach(function (it) { if (it.itemId === "creatinina") creat = it; });
  if (!creat) return "";
  var tfge = calcularTFGe(creat.valor, d.sexo, d.idade);
  if (tfge === null) return "";
  return "Estimativa do trabalho dos rins (TFGe): " + tfge + " mL/min/1,73 m² — calculada da creatinina (" +
    fmt(creat.valor) + " mg/dL), da idade e do sexo informados, pela fórmula CKD-EPI 2021, a mesma que muitos laboratórios imprimem no laudo. " +
    "É uma estimativa com limitações (varia com massa muscular, alimentação e o método do laboratório): só um médico pode interpretá-la no seu contexto.";
}

/* ---------- VALORES CRÍTICOS POR ITEM (v7) ----------
   Limiares absolutos usuais de "valor de pânico" da medicina
   laboratorial. Eles só ELEVAM o alerta para urgência — nunca reduzem
   o nível que a regra proporcional já daria. Nas escalas do app
   (leucócitos e plaquetas em mil/mm³). */
var VALORES_CRITICOS = {
  hemoglobina: { min: 7, max: 20 },
  hematocrito: { min: 20, max: 60 },
  leucocitos: { min: 2, max: 30 },
  plaquetas: { min: 50, max: 1000 },
  glicose: { min: 50, max: 400 }
};

/* ---------- MEUS REMÉDIOS (v7) ----------
   Lista escrita pela própria pessoa (nome + como toma), salva só neste
   aparelho e incluída no resumo para o médico conferir. O app NÃO
   sugere doses, NÃO confere interações e NÃO substitui bula nenhuma:
   quem confere remédio é o médico e o farmacêutico. */
var CHAVE_MEDICAMENTOS = "entendaExame_medicamentos";
function medicamentos() {
  try {
    var lista = JSON.parse(window.localStorage.getItem(CHAVE_MEDICAMENTOS) || "[]");
    return Array.isArray(lista) ? lista.filter(function (m) { return m && m.nome; }) : [];
  } catch (e) { return []; }
}
function salvarMedicamentos(lista) {
  try { window.localStorage.setItem(CHAVE_MEDICAMENTOS, JSON.stringify(lista.slice(0, 30))); } catch (e) {}
}
function renderizarMedicamentos() {
  var area = document.getElementById("lista-medicamentos");
  if (!area) return;
  var lista = medicamentos();
  if (!lista.length) { area.innerHTML = '<p class="texto-apoio">Nenhum remédio anotado ainda.</p>'; return; }
  area.innerHTML = lista.map(function (m, i) {
    return '<div class="historico-item"><p>💊 <strong>' + esc(m.nome) + "</strong>" +
      (m.obs ? " — " + esc(m.obs) : "") + "</p>" +
      '<button class="botao-link" data-med-remover="' + i + '">Remover</button></div>';
  }).join("");
}

function calcularIMC() {
  var d = dadosPessoa();
  var a = parseNumero(d.altura), p = parseNumero(d.peso);
  if (!a || !p || a <= 0) return null;
  var m = a < 3 ? a : a / 100; /* altura digitada em metros (ex.: 1,70) também funciona */
  return Math.round((p / (m * m)) * 10) / 10;
}
function atualizarIMC() {
  var caixa = document.getElementById("texto-imc");
  var imc = calcularIMC();
  if (imc === null) { caixa.classList.add("escondida"); caixa.textContent = ""; return; }
  caixa.textContent = "IMC calculado: " + fmt(imc) + ". Como referência geral para adultos, a Organização Mundial da Saúde (OMS) usa a faixa de 18,5 a 24,9. Este número é apenas informativo, não é um diagnóstico — quem interpreta o seu contexto é o médico.";
  var idadeNum = parseNumero(dadosPessoa().idade);
  if (idadeNum !== null && idadeNum >= 60) {
    caixa.textContent += " Em pessoas com 60 anos ou mais, a leitura do IMC é diferente da de adultos jovens e é feita pelo médico, junto com outros dados.";
  }
  if (idadeNum !== null && idadeNum < 18) {
    caixa.textContent += " Atenção: para crianças e adolescentes, as faixas de IMC são diferentes das de adultos e são avaliadas pelo médico com tabelas próprias para a idade.";
  }
  caixa.classList.remove("escondida");
}
function resumoPessoaTexto() {
  var d = dadosPessoa(), partes = [];
  if (d.idade) partes.push("Idade: " + d.idade + " anos");
  if (d.altura) partes.push("Altura: " + d.altura + " cm");
  if (d.peso) partes.push("Peso: " + d.peso + " kg");
  var imc = calcularIMC();
  if (imc !== null) partes.push("IMC (informativo): " + fmt(imc));
  return partes.join(" · ");
}

/* ---------- Exame de demonstração (fictício) ---------- */
function itensDemo() {
  return [
    { itemId: "hemoglobina", nome: "Hemoglobina", valor: 13.8, unidade: "g/dL", min: 12.0, max: 15.5 },
    { itemId: "leucocitos", nome: "Leucócitos", valor: 6.4, unidade: "mil/mm³", min: 4.0, max: 11.0 },
    { itemId: "plaquetas", nome: "Plaquetas", valor: 232, unidade: "mil/mm³", min: 150, max: 450 },
    { itemId: "glicose", nome: "Glicose", valor: 128, unidade: "mg/dL", min: 70, max: 99 },
    { itemId: "colesterol_total", nome: "Colesterol total", valor: 212, unidade: "mg/dL", min: null, max: 200 },
    { itemId: "hdl", nome: "Colesterol HDL", valor: 34, unidade: "mg/dL", min: 40, max: null },
    { itemId: "triglicerideos", nome: "Triglicerídeos", valor: 330, unidade: "mg/dL", min: null, max: 150 },
    { itemId: "creatinina", nome: "Creatinina", valor: 0.9, unidade: "mg/dL", min: 0.5, max: 1.2 },
    { itemId: "tsh", nome: "TSH", valor: 2.1, unidade: "µUI/mL", min: 0.4, max: 4.5 }
  ];
}

/* ---------- Extração de texto do PDF (v10, 2027-01-01) ----------
   A biblioteca PDF.js é LOCAL (pasta vendor/, desde a v8).
   Lições que viraram código nesta versão:
   - NENHUMA falha é silenciosa: quem chama (processarArquivoPDF) trata
     erro, tempo esgotado e PDF sem texto, sempre com mensagem em
     linguagem simples e saídas (tentar de novo, foto, digitar).
   - O worker do PDF.js pode não carregar ou TRAVAR em navegadores
     embutidos de aplicativo (Instagram/Facebook — WKWebView do iOS).
     Por isso cada tentativa tem tempo limite próprio: se a leitura
     COM worker falhar ou passar de 30s sem terminar, o app tenta de
     novo SEM worker (leitura na thread principal — mais lenta, mas é
     o caminho que funciona nesses navegadores).
   - Progresso por página: quem chama recebe aoProgresso(pagina, total)
     e mostra o andamento. Entre uma página e outra, o app cede a vez
     para a tela respirar (setTimeout 0) e libera a página já lida
     (page.cleanup), para laudos de muitas páginas não estourarem a
     memória de aparelhos modestos. */
var LIMITE_PAGINAS_PDF = 60;
var TEMPO_COM_WORKER_MS = 30000;
var TEMPO_SEM_WORKER_MS = 60000;

function promessaComTempo(promessa, ms, codigoErro) {
  return Promise.race([
    promessa,
    new Promise(function (resolve, reject) {
      setTimeout(function () { reject(new Error(codigoErro)); }, ms);
    })
  ]);
}

function lerBytesDoArquivo(arquivo) {
  if (arquivo && typeof arquivo.arrayBuffer === "function") return arquivo.arrayBuffer();
  /* Navegadores antigos sem File.arrayBuffer: mesmo resultado via FileReader */
  return new Promise(function (resolve, reject) {
    var fr = new FileReader();
    fr.onload = function () { resolve(fr.result); };
    fr.onerror = function () { reject(new Error("falha-ao-abrir-arquivo")); };
    fr.readAsArrayBuffer(arquivo);
  });
}

function extrairTextoPDF(arquivo, aoProgresso) {
  return promessaComTempo(tentarExtrairPDF(arquivo, false, aoProgresso), TEMPO_COM_WORKER_MS, "tempo-esgotado")
    .catch(function () {
      return promessaComTempo(tentarExtrairPDF(arquivo, true, aoProgresso), TEMPO_SEM_WORKER_MS, "tempo-esgotado");
    });
}

function tentarExtrairPDF(arquivo, semWorker, aoProgresso) {
  return lerBytesDoArquivo(arquivo).then(function (buf) {
    if (typeof pdfjsLib === "undefined") throw new Error("sem-pdfjs");
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = window.__PDF_WORKER_URL__ || "vendor/pdf.worker.min.js";
    } catch (e) { /* se nem configurar o worker der, a tentativa sem worker cobre */ }
    var opcoes = { data: buf };
    if (semWorker) opcoes.disableWorker = true;
    var tarefa = pdfjsLib.getDocument(opcoes);
    return tarefa.promise.then(function (pdf) {
      var totalPag = Math.min(pdf.numPages, LIMITE_PAGINAS_PDF);
      if (aoProgresso) aoProgresso(0, totalPag);
      var texto = "";
      var cadeia = Promise.resolve();
      function encadear(num) {
        cadeia = cadeia.then(function () {
          return pdf.getPage(num).then(function (page) {
            return page.getTextContent().then(function (tc) {
              var linhas = {}, ordem = [];
              tc.items.forEach(function (it) {
                var y = Math.round(it.transform[5]);
                if (!linhas[y]) { linhas[y] = []; ordem.push(y); }
                linhas[y].push(it.str);
              });
              ordem.sort(function (a, b) { return b - a; });
              texto += "\n" + ordem.map(function (y) { return linhas[y].join(" "); }).join("\n");
              try { page.cleanup(); } catch (e) {}
              if (aoProgresso) aoProgresso(num, totalPag);
              /* cede a vez para a interface mostrar o progresso */
              return new Promise(function (r) { setTimeout(r, 0); });
            });
          });
        });
      }
      for (var p = 1; p <= totalPag; p++) encadear(p);
      return cadeia.then(function () {
        try { if (tarefa.destroy) tarefa.destroy(); } catch (e) {}
        return texto;
      });
    });
  });
}

/* ---------- Leitura do PDF: progresso visível e erro com saída (v10) ---------- */
function mostrarProgressoLeitura(pagina, total) {
  var caixa = document.getElementById("progresso-leitura");
  if (!caixa) return;
  var texto = document.getElementById("progresso-texto");
  var barra = document.getElementById("progresso-barra");
  caixa.classList.remove("escondida");
  if (total > 0) {
    texto.textContent = pagina > 0
      ? "Lendo seu exame… página " + pagina + " de " + total + "."
      : "Abrindo seu exame… ele tem " + total + (total === 1 ? " página." : " páginas.");
    barra.max = total;
    barra.value = pagina;
  } else {
    texto.textContent = "Abrindo seu exame…";
    barra.removeAttribute("value");
  }
}
function esconderProgressoLeitura() {
  var caixa = document.getElementById("progresso-leitura");
  if (caixa) caixa.classList.add("escondida");
}
function mostrarErroLeitura(mensagem) {
  esconderProgressoLeitura();
  var caixa = document.getElementById("erro-leitura");
  if (!caixa) return;
  document.getElementById("erro-leitura-texto").textContent = mensagem;
  caixa.classList.remove("escondida");
  if (caixa.scrollIntoView) setTimeout(function () { caixa.scrollIntoView({ block: "center" }); }, 50);
}
function esconderErroLeitura() {
  var caixa = document.getElementById("erro-leitura");
  if (caixa) caixa.classList.add("escondida");
}

/* Navegador embutido de aplicativo (Instagram, Facebook, Messenger e
   WKWebView genérico do iOS): serve SÓ para mostrar uma dica no
   início. O app foi feito para funcionar também nesses navegadores
   (a leitura sem worker é o caminho deles) — a dica nunca bloqueia. */
function navegadorEmbutidoDeApp() {
  var ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  if (/Instagram|FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return true;
  var ios = /iPhone|iPad|iPod/i.test(ua);
  if (ios && /AppleWebKit/i.test(ua) && !/Safari\//i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)) return true;
  return false;
}

/* Heurística de extração (melhorada em 2026-12-30, após o teste com 3
   laudos fictícios realistas — ver ../TESTE_LAUDOS.md):
   - Procura o alias do item numa linha do texto.
   - JANELA DE LINHAS: se na linha do item faltarem o valor ou a faixa,
     junta até 2 linhas seguintes ("Resultado:"/"Referência:" em linhas
     próprias, formato comum em vários laboratórios), parando se a linha
     seguinte for de OUTRO item da biblioteca — nunca rouba número do
     item vizinho.
   - Na janela, tenta achar a faixa "X a Y" / "X - Y", os limites
     "< X", "> X", "até/inferior a X", "acima de/superior a X" e o valor
     (preferindo o número após "Resultado:", quando ele existe).
   Item sem faixa no laudo continua sem faixa (min/max nulos) — e, pela
   guarda do semáforo, NUNCA vira "dentro da faixa". */
function extrairItensDoTexto(texto) {
  /* Extração v2 (2026-12-30, após teste com laudo real de 36 páginas):
     - apelidos curtos (tgp, alt, tsh...) casam como PALAVRA INTEIRA
       (antes "alt" casava dentro de "Alteração" e lia números errados);
     - linhas de índice/lista (3+ itens na mesma linha) são ignoradas;
     - datas, horas, hashes, tokens e "Pág. X de Y" são limpos antes;
     - o valor é procurado em "linha de resultado" (só número + unidade),
       para a frente e um pouco para trás (laudos DASA põem nome, faixa e
       valor em linhas separadas, e no TSH o valor vem antes do nome);
     - a faixa aceita as redações reais dos laboratórios: "N a M",
       "Inferior ou igual a N", "Superior a N", "Com jejum: Inferior a N";
       linhas de tabela por risco ("Muito Alto:", "Baixo:", trimestre)
       NÃO viram faixa geral;
     - contagens absolutas em /μL viram mil/mm³ (leucócitos e plaquetas);
     - leucócitos: o total fica nas linhas da "Série Branca", ACIMA do
       rótulo (abaixo dele começa a contagem diferencial, que não é o total). */
  var NUM = "\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d{1,4}(?:[.,]\\d+)?";
  var UNIDADES_LINHA = ["mg/dL", "g/dL", "U/L", "µUI/mL", "μUI/mL", "mUI/L", "mil/mm³", "milhões/mm³", "10^6/μL", "/μL", "/mm³", "%", "fL", "pg", "mm/h", "ng/mL", "pg/mL", "ng/dL"];

  function limparLinha(l) {
    return String(l)
      .replace(/\d{1,2}\/\d{1,2}\/\d{2,4}/g, " ")
      .replace(/\d{1,2}:\d{2}(:\d{2})?/g, " ")
      .replace(/p[áa]g\.?\s*\d+\s*de\s*\d+/gi, " ")
      .replace(/[0-9a-f]{20,}/gi, " ")
      .replace(/\d{7,}/g, " ");
  }
  function aliasCasa(def, linhaNorm) {
    if (def.excluirSe && def.excluirSe.some(function (x) { return linhaNorm.indexOf(normalizar(x)) !== -1; })) return false;
    return def.aliases.some(function (a) {
      var an = normalizar(a);
      if (an.length <= 4 && /^[a-z]+$/.test(an)) {
        return new RegExp("(^|[^a-z0-9])" + an + "([^a-z0-9]|$)").test(linhaNorm);
      }
      return linhaNorm.indexOf(an) !== -1;
    });
  }
  function qtosItensNaLinha(linhaNorm) {
    var n = 0;
    BIBLIOTECA.forEach(function (d) { if (aliasCasa(d, linhaNorm)) n++; });
    return n;
  }
  function faixaDeTexto(t) {
    var min = null, max = null, consumo = null;
    var m = t.match(new RegExp("(" + NUM + ")\\s*(?:a|à)\\s*(" + NUM + ")")) ||
            t.match(new RegExp("(" + NUM + ")\\s+[-–]\\s+(" + NUM + ")"));
    if (!m) {
      /* v13: faixa colada "70-99"; dois grupos de 4 dígitos são telefone */
      var mc = t.match(new RegExp("(?:^|[^\\d.,-])((" + NUM + ")[-–](" + NUM + "))(?![\\d-])"));
      if (mc && !/^\d{4}[-–]\d{4}$/.test(mc[1])) m = [mc[1], mc[2], mc[3]];
    }
    if (m) {
      var a = parseNumero(m[1]), b = parseNumero(m[2]);
      if (a !== null && b !== null && a < b) { min = a; max = b; consumo = m[0]; }
    }
    if (min === null && max === null) {
      var mAte = t.match(new RegExp("(?:inferior ou igual a|inferior ou igual|menor ou igual a|menor ou igual|inferior a|menor que|abaixo de|até|<=|≤)\\s*(" + NUM + ")", "i"));
      if (mAte) { max = parseNumero(mAte[1]); consumo = mAte[0]; }
      var mAcima = t.match(new RegExp("(?:superior ou igual a|superior ou igual|maior ou igual a|maior ou igual|superior a|maior que|acima de|>=|≥)\\s*(" + NUM + ")", "i"));
      if (mAcima) { min = parseNumero(mAcima[1]); if (!consumo) consumo = mAcima[0]; }
      if (min === null && max === null) {
        var mMenor = t.match(new RegExp("<\\s*(" + NUM + ")"));
        if (mMenor) { max = parseNumero(mMenor[1]); consumo = mMenor[0]; }
        var mMaior = t.match(new RegExp(">\\s*(" + NUM + ")"));
        if (mMaior) { min = parseNumero(mMaior[1]); if (!consumo) consumo = mMaior[0]; }
      }
    }
    return { min: min, max: max, consumo: consumo };
  }
  function linhaRotulada(linhaNorm) {
    /* linhas de tabela por risco ou por trimestre não são a faixa geral */
    return /^\s*(muito alto|alto|intermediario|baixo|risco|primeiro trimestre|segundo trimestre|terceiro trimestre|gestantes|pre-?\s?diabetes|diabetes|risco aumentado|deficiencia|insuficiencia|toxicidade|grupos? de risco)\b/.test(linhaNorm);
  }
  function valorDeLinhaResultado(linha) {
    var t = String(linha).trim();
    var m = t.match(new RegExp("^(" + NUM + ")\\s*(\\S.*)?$"));
    if (!m) return null;
    var resto = (m[2] || "").trim();
    if (resto === "") return { valor: parseNumero(m[1]), unidadeTxt: "" };
    for (var i = 0; i < UNIDADES_LINHA.length; i++) {
      if (resto === UNIDADES_LINHA[i]) return { valor: parseNumero(m[1]), unidadeTxt: resto };
    }
    return null;
  }
  function ehNomeDeOutroItem(linhaNorm, defAtual) {
    if (linhaNorm.length > 70) return false;
    return BIBLIOTECA.some(function (outro) {
      return outro.id !== defAtual.id && aliasCasa(outro, linhaNorm);
    });
  }

  var linhasRaw = texto.split(/\n/);
  var linhas = linhasRaw.map(limparLinha);
  var linhasNorm = linhas.map(function (l) { return normalizar(l); });

  function unidadeCombina(def, un) {
    function u(t) { return normalizar(t).replace(/[µμ]/g, "u"); }
    var a = u(def.unidade), b = u(un);
    if (a === b) return true;
    if (def.id === "leucocitos" || def.id === "plaquetas") return b === "/ul" || b === "/mm³";
    if (def.id === "tsh") return b === "mui/l";
    return false;
  }

  function analisarCandidato(def, idx) {
    /* leucócitos: total nas linhas acima (Série Branca) */
    if (def.id === "leucocitos") {
      for (var b = idx - 1; b >= Math.max(0, idx - 4); b--) {
        if (!/\/μL|\/mm³/.test(linhas[b])) continue;
        var f = faixaDeTexto(linhas[b]);
        if (f.min === null && f.max === null) continue;
        for (var v = idx - 1; v >= Math.max(0, idx - 4); v--) {
          if (v === b) continue;
          var mm = linhas[v].match(new RegExp("(" + NUM + ")\\s*(/μL|/mm³)"));
          if (mm) {
            var vv = parseNumero(mm[1]);
            if (vv !== null && vv !== f.min && vv !== f.max)
              return { valor: vv, min: f.min, max: f.max, unidadeTxt: mm[2] };
          }
        }
      }
    }
    var limite = Math.min(linhas.length - 1, idx + 10);
    var valor = null, unidadeTxt = "", min = null, max = null, consumoFaixa = null;
    /* faixa: linha a linha, da linha do nome em diante */
    for (var i = idx; i <= limite; i++) {
      if (i > idx && ehNomeDeOutroItem(linhasNorm[i], def)) break;
      if (linhaRotulada(linhasNorm[i])) continue;
      var fx = faixaDeTexto(linhas[i]);
      if (fx.min !== null || fx.max !== null) { min = fx.min; max = fx.max; consumoFaixa = fx.consumo; break; }
    }
    /* valor: linhas de resultado para a frente... */
    for (var j = idx + 1; j <= Math.min(linhas.length - 1, idx + 6); j++) {
      if (ehNomeDeOutroItem(linhasNorm[j], def)) break;
      var rv = valorDeLinhaResultado(linhas[j]);
      if (rv && rv.valor !== null && rv.valor !== min && rv.valor !== max) { valor = rv.valor; unidadeTxt = rv.unidadeTxt; break; }
    }
    /* ...e um pouco para trás (ex.: TSH, cujo valor precede a sigla) */
    if (valor === null) {
      for (var k = idx - 1; k >= Math.max(0, idx - 3); k--) {
        if (ehNomeDeOutroItem(linhasNorm[k], def)) break;
        if (/material|metodo|assinado/.test(linhasNorm[k])) continue;
        var rb = valorDeLinhaResultado(linhas[k]);
        if (rb && rb.valor !== null && rb.valor !== min && rb.valor !== max) { valor = rb.valor; unidadeTxt = rb.unidadeTxt; break; }
      }
    }
    /* reserva: número colado na unidade do item, fora do trecho da faixa */
    if (valor === null) {
      /* v13: a janela termina no próximo exame e só aceita a unidade do
         próprio item — antes, podia pegar o número do exame vizinho */
      var fimJ = idx + 1;
      while (fimJ <= limite && !ehNomeDeOutroItem(linhasNorm[fimJ], def)) fimJ++;
      var janelaTxt = linhas.slice(idx, fimJ).join(" ");
      if (consumoFaixa) janelaTxt = janelaTxt.replace(consumoFaixa, " ");
      var reU = new RegExp("(" + NUM + ")\\s*(milhões/mm³|mil/mm³|mg/dL|g/dL|U/L|µUI/mL|μUI/mL|mUI/L|ng/mL|pg/mL|ng/dL|/μL|/mm³|%)", "g");
      var mu;
      while ((mu = reU.exec(janelaTxt)) !== null) {
        var cand = parseNumero(mu[1]);
        if (cand !== null && cand !== min && cand !== max && unidadeCombina(def, mu[2])) { valor = cand; unidadeTxt = mu[2]; break; }
      }
    }
    /* v13: valor IGUAL ao limite da faixa (ex.: 99 com faixa 70 a 99) —
       só como último recurso, para não trocar o resultado pela faixa */
    if (valor === null) {
      var partesJ = [];
      for (var q = idx; q <= limite; q++) {
        if (q > idx && ehNomeDeOutroItem(linhasNorm[q], def)) break;
        if (linhaRotulada(linhasNorm[q])) continue;
        partesJ.push(linhas[q]);
      }
      var txtJ = partesJ.join(" ");
      if (consumoFaixa) txtJ = txtJ.replace(consumoFaixa, " ");
      reU.lastIndex = 0;
      var mj;
      while ((mj = reU.exec(txtJ)) !== null) {
        if (unidadeCombina(def, mj[2])) { valor = parseNumero(mj[1]); unidadeTxt = mj[2]; break; }
      }
    }
    if (valor === null) return null;
    return { valor: valor, min: min, max: max, unidadeTxt: unidadeTxt };
  }

  var encontrados = [];
  BIBLIOTECA.forEach(function (def) {
    var melhor = null, melhorPontos = -1;
    for (var idx = 0; idx < linhas.length; idx++) {
      if (!aliasCasa(def, linhasNorm[idx])) continue;
      if (linhas[idx].length > 90) continue;                 /* prosa não é nome de exame */
      if (qtosItensNaLinha(linhasNorm[idx]) >= 3) continue;  /* índice/lista de exames */
      if (/tabela de refer/.test(linhasNorm[idx])) continue;
      if (def.excluirSe && def.excluirSe.some(function (x) { return linhasNorm[idx].indexOf(normalizar(x)) !== -1; })) continue;
      var achado = analisarCandidato(def, idx);
      if (!achado) continue;
      var pontos = (achado.min !== null || achado.max !== null) ? 2 : 0;
      if (pontos > melhorPontos) { melhor = achado; melhorPontos = pontos; }
      if (melhorPontos === 2) break;
    }
    if (!melhor) return;
    var valor = melhor.valor, min = melhor.min, max = melhor.max;
    if ((def.id === "leucocitos" || def.id === "plaquetas") &&
        (melhor.unidadeTxt === "/μL" || melhor.unidadeTxt === "/mm³")) {
      valor = valor / 1000;
      if (min !== null) min = min / 1000;
      if (max !== null) max = max / 1000;
    }
    encontrados.push({ itemId: def.id, nome: def.nome, valor: valor, unidade: def.unidade, min: min, max: max });
  });
  return encontrados;
}

/* ---------- Escala de leucócitos e plaquetas (v13) ----------
   O laudo pode trazer "11.500 /mm³" e o app trabalha em "11,5 mil/mm³".
   Sem esta conversão, os valores críticos eram comparados na escala
   errada e um leucócito pouco acima da faixa virava "urgência". */
function ajustarEscala(it) {
  var corte = it.itemId === "leucocitos" ? 1000 : it.itemId === "plaquetas" ? 2000 : null;
  if (!corte) return it;
  function grande(n) { return n !== null && n !== undefined && n >= corte; }
  var faixaGrande = grande(it.min) || grande(it.max);
  if (!faixaGrande && !grande(it.valor)) return it;
  function conv(n) { return grande(n) ? n / 1000 : n; }
  var v = it.valor;
  if (grande(v) || (faixaGrande && v >= 100 && it.itemId === "leucocitos")) v = v / 1000;
  return { itemId: it.itemId, nome: it.nome, valor: v, unidade: "mil/mm³", min: conv(it.min), max: conv(it.max) };
}

/* ---------- Tela de conferência (obrigatória) ---------- */
function irParaConferencia(itens) {
  estado.itens = itens;
  var corpo = document.getElementById("corpo-tabela");
  corpo.innerHTML = "";
  itens.forEach(function (it) { corpo.appendChild(linhaConferencia(it)); });
  document.getElementById("resumo-pessoa-conferencia").textContent =
    resumoPessoaTexto() ? ("Seus dados informados: " + resumoPessoaTexto() + ".") : "";
  document.getElementById("erro-conferencia").classList.add("escondida");
  mostrarTela("tela-conferencia");
}
function linhaConferencia(it) {
  var tr = document.createElement("tr");
  var nm = esc(it.nome || "item");
  tr.innerHTML =
    '<td data-rotulo="Exame"><input class="campo-nome" data-campo="nome" aria-label="Nome do exame" value="' + esc(it.nome) + '"></td>' +
    '<td data-rotulo="Valor"><input data-campo="valor" inputmode="decimal" aria-label="Valor de ' + nm + '" value="' + (it.valor == null ? "" : fmt(it.valor)) + '"></td>' +
    '<td data-rotulo="Unidade"><input data-campo="unidade" aria-label="Unidade de ' + nm + '" value="' + esc(it.unidade || "") + '"></td>' +
    '<td data-rotulo="Referência mín."><input data-campo="min" inputmode="decimal" aria-label="Referência mínima de ' + nm + '" value="' + (it.min == null ? "" : fmt(it.min)) + '"></td>' +
    '<td data-rotulo="Referência máx."><input data-campo="max" inputmode="decimal" aria-label="Referência máxima de ' + nm + '" value="' + (it.max == null ? "" : fmt(it.max)) + '"></td>' +
    '<td><button class="btn-remover" title="Remover este item" aria-label="Remover ' + nm + '">✕</button></td>';
  tr.querySelector(".btn-remover").addEventListener("click", function () {
    if (window.confirm("Remover este item da conferência?")) tr.remove();
  });
  return tr;
}
function lerConferencia() {
  var linhas = document.querySelectorAll("#corpo-tabela tr"), itens = [], erro = null;
  linhas.forEach(function (tr) {
    function val(campo) { return tr.querySelector('[data-campo="' + campo + '"]').value.trim(); }
    var nome = val("nome"), valor = parseNumero(val("valor"));
    if (!nome && val("valor") === "") return; // linha vazia: ignora
    if (!nome || valor === null) { erro = "Há um item sem nome ou sem valor numérico. Corrija ou remova a linha antes de continuar."; return; }
    var def = itemPorNome(nome);
    var vMin = parseNumero(val("min")), vMax = parseNumero(val("max"));
    if (!erro && vMin !== null && vMax !== null && vMin > vMax) {
      erro = "Há um item com a referência mínima maior que a máxima (" + nome + "). Confira os valores de referência no seu laudo e corrija antes de continuar.";
    }
    itens.push(ajustarEscala({
      itemId: def ? def.id : null, nome: nome, valor: valor,
      unidade: val("unidade"), min: vMin, max: vMax
    }));
  });
  if (!erro && itens.length === 0) erro = "Nenhum exame na lista. Adicione ao menos um item conferido do seu laudo.";
  return { itens: itens, erro: erro };
}

/* ---------- Análise: classificação + alertas (regra no topo do arquivo) ---------- */
function classificar(it) {
  if (it.max !== null && it.valor > it.max) return "acima";
  if (it.min !== null && it.valor < it.min) return "abaixo";
  if (it.min === null && it.max === null) return "sem-faixa";
  return "dentro";
}
function nivelAlerta(it, classe) {
  /* v13: o valor crítico também vale para item SEM faixa no laudo */
  if (classe !== "dentro" && it.itemId && VALORES_CRITICOS[it.itemId]) {
    var vc = VALORES_CRITICOS[it.itemId];
    if (vc.max !== undefined && it.valor > vc.max) return "urgencia";
    if (vc.min !== undefined && it.valor < vc.min) return "urgencia";
  }
  if (classe === "acima" && it.max !== null && it.valor > 2 * it.max) return "urgencia";
  if (classe === "abaixo" && it.min !== null && it.valor < 0.5 * it.min) return "urgencia";
  if (classe === "acima" || classe === "abaixo") return "atencao";
  return null;
}

/* ---------- Semáforo do resultado (pedido do Raimundo, 2026-12-29) ----------
   Resume o exame inteiro pelo PIOR item, reutilizando os níveis de
   alerta acima (não duplica a regra):
   - VERMELHO (Urgência): há ao menos um item em nível "urgencia".
   - AMARELO (Atenção): há item fora da faixa, sem urgência.
   - VERDE (Dentro da faixa): todos os itens dentro da faixa do laudo.
   Acessibilidade: nunca só a cor — sempre selo com símbolo e texto.
   Linguagem segura (§6.4): o verde NUNCA afirma que a pessoa está
   saudável; diz apenas que os valores estão dentro da faixa do laudo,
   e a recomendação de rotina com o médico continua visível. */
function nivelSemaforo(urgencias, atencoes, semComparacao) {
  if (urgencias.length) return "urgencia";
  if (atencoes.length) return "atencao";
  if (semComparacao && semComparacao.length) return "semcomparacao";
  return "dentro";
}
var SEMAFORO = {
  dentro: { simbolo: "✓", rotulo: "Dentro da faixa",
    texto: "Todos os valores conferidos neste app estão dentro da faixa de referência do laudo. Mesmo assim, mantenha o acompanhamento de rotina com o seu médico e leve este exame às consultas — só um médico pode interpretar este resultado no seu contexto." },
  atencao: { simbolo: "!", rotulo: "Atenção",
    texto: "Alguns valores estão fora da faixa de referência do laudo — procure um médico nos próximos dias para avaliar este resultado." },
  urgencia: { simbolo: "!!", rotulo: "Urgência",
    texto: "Há valores muito fora do esperado — procure atendimento médico hoje ou um pronto atendimento e mostre este exame." },
  semcomparacao: { simbolo: "?", rotulo: "Sem comparação completa",
    texto: "Alguns itens não tinham faixa de referência para serem comparados automaticamente, por isso este resumo pode estar incompleto: os valores sem comparação não foram avaliados. Leve o laudo completo a um médico para a leitura de todos os itens — só um médico pode interpretar este resultado no seu contexto." }
};
function htmlSemaforo(nivel) {
  var s = SEMAFORO[nivel];
  var ativa = nivel === "urgencia" ? "vermelha" : nivel === "atencao" ? "amarela" : nivel === "dentro" ? "verde" : "";
  function luz(cor) {
    return '<span class="semaforo-luz luz-' + cor + (cor === ativa ? " acesa" : "") + '"></span>';
  }
  return '<div class="semaforo" role="img" aria-label="Semáforo do resultado: ' + s.rotulo + '">' +
    luz("vermelha") + luz("amarela") + luz("verde") + "</div>" +
    '<span class="selo-semaforo selo-semaforo-' + nivel + '">' + s.simbolo + " " + s.rotulo + "</span>";
}

/* ---------- OUVIR: leitura em voz alta (v2) ----------
   Provedor de voz: hoje usa a voz do próprio aparelho (SpeechSynthesis
   do navegador — gratuita, funciona sem internet e sem enviar texto a
   nenhum servidor).

   PONTO DE TROCA — VOZ PREMIUM (fase posterior, NÃO implementado):
   para usar a voz da ElevenLabs do Raimundo, a chamada deve sair de
   um serviço/backend DELE (a chave de API nunca pode ficar neste
   código do cliente). Nesse caso, troca-se apenas a implementação de
   ProvedorVoz.falar(), mantendo a mesma interface (falar/parar e os
   retornos aoFim/aoErro). Nenhuma chave de API existe neste arquivo. */
var ProvedorVoz = {
  suportado: function () { return typeof window !== "undefined" && "speechSynthesis" in window; },
  falar: function (texto, aoFim, aoErro) {
    if (!this.suportado()) { if (aoErro) aoErro(); return; }
    try {
      window.speechSynthesis.cancel();
      var fala = new SpeechSynthesisUtterance(texto);
      fala.lang = "pt-BR";
      fala.rate = 0.95; /* um pouco mais devagar: leitura calma */
      var vozes = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vozes.length; i++) {
        if ((vozes[i].lang || "").toLowerCase().indexOf("pt-br") === 0) { fala.voice = vozes[i]; break; }
      }
      if (aoFim) fala.onend = aoFim;
      if (aoErro) fala.onerror = aoErro;
      window.speechSynthesis.speak(fala);
    } catch (e) { if (aoErro) aoErro(); }
  },
  parar: function () {
    if (this.suportado()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }
};

function situacaoFalada(classe) {
  return classe === "dentro" ? "dentro da faixa de referência do laudo"
    : classe === "acima" ? "acima da faixa de referência do laudo"
    : classe === "abaixo" ? "abaixo da faixa de referência do laudo"
    : "sem faixa de referência para comparação automática";
}
function faixaFalada(it) {
  if (it.min === null && it.max === null) return "sem faixa de referência informada";
  if (it.min === null) return "referência do laudo: até " + fmt(it.max) + (it.unidade ? " " + it.unidade : "");
  if (it.max === null) return "referência do laudo: a partir de " + fmt(it.min) + (it.unidade ? " " + it.unidade : "");
  return "referência do laudo: de " + fmt(it.min) + " a " + fmt(it.max) + (it.unidade ? " " + it.unidade : "");
}
function textoItemFalado(it) {
  var classe = classificar(it);
  var def = it.itemId ? itemPorId(it.itemId) : itemPorNome(it.nome);
  var partes = [it.nome + ": " + fmt(it.valor) + (it.unidade ? " " + it.unidade : "") + ". " + faixaFalada(it) + ". Resultado: " + situacaoFalada(classe) + "."];
  if (def) {
    partes.push(def.oQueMede);
    if (classe === "acima") partes.push(def.acima);
    else if (classe === "abaixo") partes.push(def.abaixo);
    else if (classe === "dentro") partes.push("Neste item, o valor conferido está dentro da faixa de referência do seu laudo. Só um médico pode interpretar este resultado no seu contexto.");
  } else {
    partes.push("Este item não está na biblioteca de explicações deste piloto. Leve o laudo a um médico para a interpretação dele no seu contexto.");
  }
  return partes.join(" ");
}

/* ---------- MODO ACESSIBILIDADE (v2): letras grandes + alto contraste ----------
   Um toque no botão do topo. A preferência fica salva neste aparelho
   (localStorage, chave própria) e é reaplicada a cada abertura. */
var CHAVE_ACESSIBILIDADE = "entendaExame_acessivel";
function acessibilidadeAtiva() {
  try { return window.localStorage.getItem(CHAVE_ACESSIBILIDADE) === "1"; } catch (e) { return false; }
}
function aplicarAcessibilidade() {
  var ativa = acessibilidadeAtiva();
  document.body.classList.toggle("modo-acessivel", ativa);
  var btn = document.getElementById("btn-acessibilidade");
  if (btn) {
    btn.setAttribute("aria-pressed", ativa ? "true" : "false");
    btn.textContent = ativa ? "A+ Letras grandes e contraste: LIGADO (toque para desligar)" : "A+ Letras grandes e contraste";
  }
}
function alternarAcessibilidade() {
  try { window.localStorage.setItem(CHAVE_ACESSIBILIDADE, acessibilidadeAtiva() ? "0" : "1"); } catch (e) {}
  aplicarAcessibilidade();
}

/* ---------- COMPARAR EXAMES (v2) ----------
   O exame salvo fica NESTE aparelho (localStorage). A comparação é só
   numérica, contra a faixa de cada laudo: mostra valor anterior × atual
   e a situação de cada um. NUNCA diz que a saúde melhorou ou piorou —
   interpretar a evolução é papel do médico (ESPECIFICACAO §3.7). */
var CHAVE_EXAME_SALVO = "entendaExame_exameSalvo";
function exameSalvo() {
  try {
    var bruto = window.localStorage.getItem(CHAVE_EXAME_SALVO);
    if (!bruto) return null;
    var obj = JSON.parse(bruto);
    if (!obj || !Array.isArray(obj.itens) || obj.itens.length === 0) return null;
    return obj;
  } catch (e) { return null; }
}
var CHAVE_HISTORICO = "entendaExame_historico";
function historicoExames() {
  try {
    var bruto = window.localStorage.getItem(CHAVE_HISTORICO);
    var lista = bruto ? JSON.parse(bruto) : [];
    if (!Array.isArray(lista)) lista = [];
    var legado = exameSalvo();
    if (legado && !lista.some(function (e) { return e.data === legado.data; })) lista.unshift(legado);
    return lista.filter(function (e) { return e && Array.isArray(e.itens) && e.itens.length; });
  } catch (e) { return []; }
}
function salvarExameAtual() {
  if (!ultimoResultado || !ultimoResultado.itens.length) return false;
  try {
    var campoRet = document.getElementById("campo-retorno");
    var registro = { data: (document.getElementById("campo-data-coleta").value || hojeLocal()), itens: ultimoResultado.itens,
      retorno: campoRet && campoRet.value ? campoRet.value : null };
    window.localStorage.setItem(CHAVE_EXAME_SALVO, JSON.stringify(registro));
    var lista = historicoExames().filter(function (e) { return e.data !== registro.data; });
    lista.push(registro);
    /* v13: do mais novo para o mais antigo, pela data da coleta */
    lista.sort(function (a, b) { return String(a.data) < String(b.data) ? 1 : -1; });
    window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista.slice(0, 10)));
    return true;
  } catch (e) { return false; }
}
function apagarDoHistorico(data) {
  try {
    var lista = historicoExames().filter(function (e) { return e.data !== data; });
    window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista));
    var legado = exameSalvo();
    if (legado && legado.data === data) apagarExameSalvo();
  } catch (e) {}
}
function renderizarHistorico() {
  var area = document.getElementById("lista-historico");
  if (!area) return;
  var lista = historicoExames();
  if (!lista.length) { area.innerHTML = ""; return; }
  area.innerHTML = "<h3>Exames salvos neste aparelho</h3>" + lista.map(function (e) {
    var urg = [], ate = [], sem = [];
    e.itens.forEach(function (bruto) {
      var it = ajustarEscala(bruto);
      var c = classificar(it), n = nivelAlerta(it, c);
      if (n === "urgencia") urg.push(it); else if (n === "atencao") ate.push(it);
      if (c === "sem-faixa") sem.push(it);
    });
    var nivel = nivelSemaforo(urg, ate, sem);
    var cor = nivel === "urgencia" ? "#dc2626" : nivel === "atencao" ? "#d97706" : nivel === "dentro" ? "#16a34a" : "#6b7280";
    var partes = String(e.data || "").split("-");
    var dataBR = partes.length === 3 ? partes[2] + "/" + partes[1] + "/" + partes[0] : (e.data || "");
    var retTxt = "";
    if (e.retorno) {
      var pr = String(e.retorno).split("-");
      if (pr.length === 3) retTxt = " · ↩ retorno marcado pelo médico: " + pr[2] + "/" + pr[1] + "/" + pr[0];
    }
    return '<div class="historico-item"><p><span style="color:' + cor + '; font-size:1.3em;" aria-hidden="true">\u25CF</span> <strong>' + esc(dataBR) + "</strong> — " + e.itens.length + " itens · " + esc(SEMAFORO[nivel].rotulo) + retTxt + "</p>" +
      '<div class="linha-botoes"><button class="botao-secundario" data-hist-acao="comparar" data-hist-data="' + esc(e.data) + '">Comparar com o exame atual</button>' +
      '<button class="botao-secundario" data-hist-acao="apagar" data-hist-data="' + esc(e.data) + '">Apagar</button></div></div>';
  }).join("");
}
function apagarExameSalvo() {
  try { window.localStorage.removeItem(CHAVE_EXAME_SALVO); } catch (e) {}
}
/* Exame anterior FICTÍCIO, só para demonstrar a comparação no piloto. */
function itensDemoAnterior() {
  return [
    { itemId: "hemoglobina", nome: "Hemoglobina", valor: 13.2, unidade: "g/dL", min: 12.0, max: 15.5 },
    { itemId: "leucocitos", nome: "Leucócitos", valor: 7.1, unidade: "mil/mm³", min: 4.0, max: 11.0 },
    { itemId: "plaquetas", nome: "Plaquetas", valor: 210, unidade: "mil/mm³", min: 150, max: 450 },
    { itemId: "glicose", nome: "Glicose", valor: 142, unidade: "mg/dL", min: 70, max: 99 },
    { itemId: "colesterol_total", nome: "Colesterol total", valor: 225, unidade: "mg/dL", min: null, max: 200 },
    { itemId: "hdl", nome: "Colesterol HDL", valor: 38, unidade: "mg/dL", min: 40, max: null },
    { itemId: "triglicerideos", nome: "Triglicerídeos", valor: 260, unidade: "mg/dL", min: null, max: 150 },
    { itemId: "creatinina", nome: "Creatinina", valor: 1.0, unidade: "mg/dL", min: 0.5, max: 1.2 },
    { itemId: "tsh", nome: "TSH", valor: 2.8, unidade: "µUI/mL", min: 0.4, max: 4.5 }
  ];
}
function setaVariacao(antes, agora) {
  if (agora > antes) return "↑ subiu";
  if (agora < antes) return "↓ desceu";
  return "= ficou igual";
}
function compararExames(anterior, rotuloAnterior) {
  var area = document.getElementById("area-comparacao");
  var atuais = ultimoResultado ? ultimoResultado.itens : [];
  var html = '<div class="comparacao"><h3>Comparação de números: ' + esc(rotuloAnterior) + " × exame atual</h3>" +
    "<p>Esta comparação mostra apenas os <strong>números</strong> e a situação de cada valor em relação à faixa de referência do laudo da época. " +
    "<strong>Ela não diz se a sua saúde melhorou ou piorou</strong> — só um médico pode interpretar a evolução no seu contexto, junto com o seu histórico.</p>";
  anterior = anterior.map(ajustarEscala);
  var algumPar = false;
  atuais.forEach(function (it) {
    var ant = null;
    for (var i = 0; i < anterior.length; i++) {
      var a = anterior[i];
      if ((it.itemId && a.itemId && it.itemId === a.itemId) || normalizar(a.nome) === normalizar(it.nome)) { ant = a; break; }
    }
    if (!ant) return;
    algumPar = true;
    var sitAnt = situacaoFalada(classificar(ant)), sitAtual = situacaoFalada(classificar(it));
    var un = it.unidade ? " " + esc(it.unidade) : "";
    html += '<div class="comparacao-item"><h4>' + esc(it.nome) + "</h4>" +
      "<p>Antes: <strong>" + fmt(ant.valor) + un + "</strong> — " + esc(sitAnt) + ".</p>" +
      "<p>Agora: <strong>" + fmt(it.valor) + un + "</strong> — " + esc(sitAtual) + ".</p>" +
      "<p>Variação do número: " + setaVariacao(ant.valor, it.valor) + " (de " + fmt(ant.valor) + " para " + fmt(it.valor) + ").</p></div>";
  });
  if (!algumPar) html += "<p>Nenhum item em comum entre os dois exames para comparar.</p>";
  html += "</div>";
  area.innerHTML = html;
}


/* ---------- PERGUNTAS PARA LEVAR AO MÉDICO (v6, 2026-12-30) ----------
   Inspirado no material de educação do paciente dos grandes serviços de
   referência (ex.: UpToDate — educação do paciente): o app não responde
   nada no lugar do médico; ele ajuda a pessoa a CHEGAR PERGUNTANDO.
   Só entram perguntas dos itens FORA da faixa, mais duas gerais. */
var PERGUNTAS_GERAIS = ["Preciso repetir algum destes exames? Em quanto tempo?", "Algum remédio que eu tomo pode ter alterado estes resultados?"];
function perguntasParaMedico(itens) {
  var saida = [];
  itens.forEach(function (it) {
    var classe = classificar(it);
    if (classe !== "acima" && classe !== "abaixo") return;
    var def = it.itemId ? itemPorId(it.itemId) : itemPorNome(it.nome);
    if (def && def.perguntas) saida.push({ nome: it.nome, perguntas: def.perguntas });
  });
  return saida;
}

/* ---------- PERGUNTAS PARA FAZER AO MÉDICO — seção do resultado (v11, 2027-01-01) ----------
   Pedido do Raimundo: logo abaixo do farol, uma seção com perguntas
   prontas para a pessoa levar à consulta, montadas DO RESULTADO DELA.
   Regra §6.4 mantida: são PERGUNTAS ao médico — o app não embute
   diagnóstico, não nomeia doença como conclusão e não sugere remédio,
   dose ou tratamento. As perguntas por item são modelos fixos seguros
   (o que pode explicar / repetir em quanto tempo); as gerais mudam com
   o nível do farol. No farol de urgência, a primeira linha NÃO é
   pergunta: é a orientação de procurar atendimento agora, sem suavizar.
   Estes textos aguardam revisão do profissional de saúde, como os
   demais textos clínicos (REVISAO_MEDICA.md, §6.1). */
var PERGUNTAS_GERAIS_NIVEL = {
  urgencia: [
    "Com que rapidez devo ser atendido por causa deste resultado?",
    "Devo mostrar o laudo completo, e não só este resumo, no atendimento?",
    "Algum destes valores precisa ser repetido ou confirmado já no atendimento?"
  ],
  atencao: [
    "Olhando todos os meus exames juntos, o que merece mais atenção?",
    "Preciso repetir algum destes exames? Em quanto tempo?",
    "Há algum exame complementar que ajude a entender estes resultados?",
    "Em quanto tempo devo voltar para mostrar como os valores evoluíram?"
  ],
  dentro: [
    "Quando devo repetir estes exames de rotina?",
    "Há algum valor que valha a pena acompanhar nos próximos exames?",
    "Algum hábito da minha rotina pode ajudar a manter estes resultados assim?"
  ],
  semcomparacao: [
    "Alguns itens do meu laudo vieram sem faixa de referência: o senhor pode olhar esses itens no laudo completo?",
    "Preciso repetir algum destes exames? Em quanto tempo?",
    "Há algum exame complementar que ajude a completar a leitura deste exame?"
  ]
};
var ORIENTACAO_URGENCIA_PERGUNTAS = "Antes das perguntas: procure atendimento médico agora, hoje mesmo, e leve este exame e este resumo. Não espere a próxima consulta de rotina.";
function perguntasDoResultado(itens, nivel) {
  var porItem = [];
  itens.forEach(function (it) {
    var classe = classificar(it);
    if (classe !== "acima" && classe !== "abaixo") return;
    porItem.push({ nome: it.nome, perguntas: [
      "O que pode explicar o valor de " + it.nome + " " + classe + " da faixa neste exame?",
      "Preciso repetir o exame de " + it.nome + "? Em quanto tempo?"
    ] });
  });
  return {
    orientacao: nivel === "urgencia" ? ORIENTACAO_URGENCIA_PERGUNTAS : null,
    porItem: porItem,
    gerais: (PERGUNTAS_GERAIS_NIVEL[nivel] || PERGUNTAS_GERAIS_NIVEL.semcomparacao).slice()
  };
}
function htmlPerguntasDoResultado(itens, nivel) {
  var pr = perguntasDoResultado(itens, nivel);
  var h = '<div class="cartao" id="cartao-perguntas-medico">';
  h += "<h2>❓ Perguntas para fazer ao médico</h2>";
  h += '<p class="texto-apoio">Perguntas prontas, montadas a partir deste resultado, para você levar à consulta. Quem responde é o médico: o app só ajuda você a chegar perguntando. Elas também vão no resumo para o médico, na parte "Perguntas que quero fazer".</p>';
  if (pr.orientacao) h += '<div class="alerta alerta-urgencia"><p><strong>' + esc(pr.orientacao) + "</strong></p></div>";
  pr.porItem.forEach(function (p) {
    h += '<details class="detalhe-item"><summary>Sobre ' + esc(p.nome) + "</summary><ul>" +
      p.perguntas.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></details>";
  });
  h += '<div class="perguntas-item"><p><strong>Sobre o exame como um todo:</strong></p><ul>' +
    pr.gerais.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></div>";
  h += "</div>";
  return h;
}
function renderizarPerguntasMedico(itens, nivel) {
  var area = document.getElementById("perguntas-medico");
  if (area) area.innerHTML = htmlPerguntasDoResultado(itens, nivel);
}

/* ---------- ANOTAÇÕES DE QUEM FEZ O EXAME (v6) ----------
   Campo livre (remédios que toma, sintomas, dúvidas) que entra no
   resumo compartilhado e no impresso, com as palavras da própria pessoa.
   Nada é enviado a servidor: fica na tela e no texto que ela compartilha. */
var anotacoesPaciente = "";

/* ---------- GLOSSÁRIO: palavras do laudo, explicadas (v6) ----------
   Versão para o paciente do "guia de laboratórios/semiologia sem
   complicação" dos apps profissionais (WeMEDS/Whitebook): termos que
   aparecem no laudo, em linguagem simples, sem diagnóstico. */
var GLOSSARIO = [
  { termo: "Faixa de referência", texto: "É o intervalo de valores que o laboratório considera esperado para pessoas saudáveis, em geral. Cada laboratório define a sua, por isso o app sempre usa a faixa impressa no seu próprio laudo." },
  { termo: "Jejum", texto: "É o período sem comer (e, conforme o exame, sem beber) antes da coleta. Alguns resultados, como glicose e triglicerídeos, mudam bastante se o jejum não for completo." },
  { termo: "Enzima", texto: "É uma proteína que acelera reações do corpo. Enzimas como TGO e TGP ficam dentro das células; quando aparecem altas no sangue, o médico investiga o órgão de onde elas vieram." },
  { termo: "Hormônio", texto: "É um mensageiro químico que o corpo produz para comandar funções à distância — por exemplo, o TSH comanda a tireoide." },
  { termo: "Tireoide", texto: "É a glândula que fica na frente do pescoço e regula o ritmo do corpo: energia, peso, coração e temperatura." },
  { termo: "Anemia", texto: "É a redução da hemoglobina ou das células vermelhas abaixo do esperado, o que diminui o transporte de oxigênio. Tem muitas causas possíveis e só o médico pode investigar a de cada pessoa." },
  { termo: "Infecção", texto: "É a entrada e multiplicação de micróbios (vírus, bactérias) no corpo. Costuma movimentar as células de defesa (leucócitos)." },
  { termo: "Inflamação", texto: "É uma reação de defesa do corpo a uma agressão (infecção, lesão, doença). Nem toda inflamação é infecção." },
  { termo: "Coagulação", texto: "É o processo que estanca sangramentos, formando o coágulo. As plaquetas são parte central desse processo." },
  { termo: "Medula óssea", texto: "É a 'fábrica do sangue', que fica dentro dos ossos e produz hemácias, leucócitos e plaquetas." },
  { termo: "Função renal", texto: "É o trabalho dos rins de filtrar o sangue e eliminar resíduos na urina. Creatinina e ureia são os itens mais usados para acompanhar esse trabalho." },
  { termo: "Diabetes", texto: "É a condição em que o açúcar no sangue fica persistentemente alto porque o corpo não produz insulina suficiente ou não a aproveita bem. O diagnóstico é sempre do médico, com critérios próprios." },
  { termo: "Metabolismo", texto: "É o conjunto de reações químicas que mantém o corpo funcionando: transformar comida em energia, construir e renovar tecidos." },
  { termo: "Hemoglobina glicada (HbA1c)", texto: "É um exame que mostra a média do açúcar no sangue dos últimos 2 a 3 meses. Não precisa de jejum e costuma acompanhar a glicose na avaliação do diabetes." }
];
function renderizarGlossario() {
  var area = document.getElementById("lista-glossario");
  if (!area || area.dataset.pronto) return;
  area.innerHTML = GLOSSARIO.map(function (g) {
    return '<div class="item-resultado"><h3>' + esc(g.termo) + "</h3><p>" + esc(g.texto) + "</p></div>";
  }).join("") + '<p class="texto-apoio">Textos informativos elaborados a partir de literatura médica de referência (Tietz — Fundamentos de Química Clínica; Harrison — Medicina Interna; diretrizes da Sociedade Brasileira de Patologia Clínica/Medicina Laboratorial — SBPC/ML, da Sociedade Brasileira de Cardiologia e da American Diabetes Association), em linguagem simples. Conteúdo em revisão por profissional de saúde; não substitui a orientação do seu médico.</p>';
  area.dataset.pronto = "1";
}

/* ---------- RESUMO PARA O MÉDICO em texto (v2, compartilhável) ---------- */
function montarResumoMedicoTexto(itens, especialidades, urgencias, atencoes, semComparacao) {
  var d = dadosPessoa(), imc = calcularIMC();
  var nivelSem = nivelSemaforo(urgencias, atencoes, semComparacao || []);
  var L = [];
  L.push("RESUMO DO EXAME — GERADO PELO PACIENTE");
  L.push(AVISO_IA);
  L.push("Material de apoio gerado pelo próprio paciente com ferramenta informativa de inteligência artificial, a partir dos valores conferidos por ele. Não é um laudo nem um diagnóstico.");
  var dados = [];
  if (d.idade) dados.push("Idade: " + d.idade + " anos");
  if (d.altura) dados.push("Altura: " + d.altura + " cm");
  if (d.peso) dados.push("Peso: " + d.peso + " kg");
  if (imc !== null) dados.push("IMC (apenas informativo): " + fmt(imc));
  if (dados.length) L.push("Dados informados: " + dados.join(" · ") + ".");
  L.push("Semáforo deste exame: " + SEMAFORO[nivelSem].simbolo + " " + SEMAFORO[nivelSem].rotulo + ". " + SEMAFORO[nivelSem].texto);
  L.push("COMO ESTA LEITURA FOI FEITA: cada valor conferido pela pessoa foi comparado com a faixa de referência impressa no próprio laudo dela — não com uma tabela de fora. Item sem faixa no laudo consta como 'sem faixa para comparar' e não foi avaliado automaticamente. O semáforo segue o pior item do exame. Isto é uma leitura informativa dos números, não um diagnóstico.");
  L.push("");
  L.push("ITENS (valor × referência do próprio laudo):");
  itens.forEach(function (it) {
    var classe = classificar(it);
    var faixa = (it.min === null && it.max === null) ? "sem faixa informada"
      : (it.min === null ? "até " + fmt(it.max) : it.max === null ? "a partir de " + fmt(it.min) : fmt(it.min) + " a " + fmt(it.max));
    var sit = classe === "dentro" ? "dentro da faixa" : classe === "acima" ? "ACIMA da faixa" : classe === "abaixo" ? "ABAIXO da faixa" : "sem faixa para comparar";
    L.push("- " + it.nome + ": " + fmt(it.valor) + (it.unidade ? " " + it.unidade : "") + " | referência: " + faixa + " | " + sit);
  });
  var linhaTFGeTxt = textoTFGe(itens);
  if (linhaTFGeTxt) { L.push(""); L.push(linhaTFGeTxt); }
  var meds = medicamentos();
  if (meds.length) {
    L.push("");
    L.push("REMÉDIOS QUE A PESSOA INFORMA TOMAR (lista escrita por ela; o app não confere doses nem combinações — confira com o médico ou o farmacêutico):");
    meds.forEach(function (m) { L.push("- " + m.nome + (m.obs ? " — " + m.obs : "")); });
  }
  if (urgencias.length) L.push("Alerta de urgência gerado pelo app: valores muito fora do esperado em " + urgencias.map(function (i) { return i.nome; }).join(", ") + " — orientação exibida: procurar atendimento médico hoje / pronto atendimento.");
  if (atencoes.length) L.push("Alerta de atenção gerado pelo app: valores fora da faixa em " + atencoes.map(function (i) { return i.nome; }).join(", ") + " — orientação exibida: procurar um médico nos próximos dias.");
  L.push("Especialidade(s) sugerida(s) pelo app (orientação de caminho, não encaminhamento formal): " + especialidades.join(", ") + ".");
  var pq = perguntasParaMedico(itens);
  if (pq.length) {
    L.push("");
    L.push("PERGUNTAS SUGERIDAS PARA LEVAR AO MÉDICO (geradas pelo app a partir dos itens fora da faixa):");
    pq.forEach(function (p) {
      p.perguntas.forEach(function (q) { L.push("- (" + p.nome + ") " + q); });
    });
    PERGUNTAS_GERAIS.forEach(function (q) { L.push("- " + q); });
  }
  /* v11: seção própria da nova função — as perguntas montadas do resultado */
  var pr = perguntasDoResultado(itens, nivelSem);
  L.push("");
  L.push("PERGUNTAS QUE QUERO FAZER (montadas pelo app a partir deste resultado):");
  if (pr.orientacao) L.push("! " + pr.orientacao);
  pr.porItem.forEach(function (p) {
    p.perguntas.forEach(function (q) { L.push("- (" + p.nome + ") " + q); });
  });
  pr.gerais.forEach(function (q) { L.push("- " + q); });
  if (anotacoesPaciente) {
    L.push("");
    L.push("ANOTAÇÕES DE QUEM FEZ O EXAME (palavras da própria pessoa): " + anotacoesPaciente);
  }
  L.push(AVISO_IA);
  L.push("Resumo gerado com o app Exame na Mão — ferramenta informativa, não é um diagnóstico.");
  return L.join("\n");
}

/* Último resultado calculado (para ouvir, salvar, comparar e compartilhar) */
var ultimoResultado = null;

/* ---------- Régua da faixa (v13) ----------
   Desenho de apoio: mostra onde o valor está em relação à faixa do
   PRÓPRIO laudo. A informação também está em texto, ao lado. */
function htmlRegua(it) {
  if (it.min === null && it.max === null) return "";
  var de, ate;
  if (it.min !== null && it.max !== null) { var larg = (it.max - it.min) || Math.abs(it.max) || 1; de = it.min - larg / 2; ate = it.max + larg / 2; }
  else if (it.max !== null) { de = 0; ate = it.max * 1.6; }
  else { de = 0; ate = it.min * 2; }
  if (!(ate > de)) return "";
  function pos(n) { return Math.max(2, Math.min(98, (n - de) / (ate - de) * 100)); }
  var a = it.min === null ? 0 : pos(it.min), b = it.max === null ? 100 : pos(it.max);
  var fora = classificar(it) !== "dentro";
  return '<div class="regua" aria-hidden="true"><span class="regua-faixa" style="left:' + a + "%;width:" + (b - a) + '%"></span>' +
    '<span class="regua-marca' + (fora ? " regua-fora" : "") + '" style="left:' + pos(it.valor) + '%"></span></div>' +
    '<p class="regua-legenda" aria-hidden="true">Trecho verde: faixa do seu laudo. Ponto: o seu valor.</p>';
}
function dataBR(iso) {
  var p = String(iso || "").split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(iso || "");
}
function hojeLocal() {
  var d = new Date();
  return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
}
/* ---------- Evolução (v13): números do mesmo item ao longo do tempo ----------
   Só números e datas dos exames salvos; nunca diz se melhorou ou piorou.
   Unidades diferentes não entram no mesmo gráfico. */
function renderizarEvolucao() {
  var area = document.getElementById("area-evolucao");
  if (!area) return;
  var hist = historicoExames().slice().sort(function (a, b) { return String(a.data) < String(b.data) ? -1 : 1; });
  var html = "";
  BIBLIOTECA.forEach(function (def) {
    var pts = [];
    hist.forEach(function (e) {
      e.itens.forEach(function (bruto) {
        if (bruto.itemId !== def.id) return;
        var it = ajustarEscala(bruto);
        pts.push({ data: e.data, valor: it.valor, unidade: it.unidade || "" });
      });
    });
    if (pts.length < 2) return;
    var un = normalizar(pts[pts.length - 1].unidade);
    pts = pts.filter(function (p) { return normalizar(p.unidade) === un && typeof p.valor === "number"; });
    if (pts.length < 2) return;
    var vs = pts.map(function (p) { return p.valor; });
    var mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs), dif = (mx - mn) || 1;
    var t0 = Date.parse(pts[0].data), t1 = Date.parse(pts[pts.length - 1].data);
    var xy = pts.map(function (p, i) {
      var fx = t1 > t0 ? (Date.parse(p.data) - t0) / (t1 - t0) : i / (pts.length - 1);
      return [12 + 276 * fx, mx === mn ? 35 : 58 - 46 * (p.valor - mn) / dif];
    });
    html += '<details class="detalhe-item"><summary>' + esc(def.nome) + ": " + pts.map(function (p) { return fmt(p.valor); }).slice(-3).join(" → ") + " " + esc(pts[pts.length - 1].unidade) + "</summary>" +
      '<svg class="grafico-evolucao" viewBox="0 0 300 70" aria-hidden="true"><polyline points="' + xy.map(function (q) { return q.join(","); }).join(" ") + '" fill="none" stroke="#15803d" stroke-width="2.5"/>' +
      xy.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4.5" fill="#14532d"/>'; }).join("") + "</svg><ul>" +
      pts.map(function (p) { return "<li>" + esc(dataBR(p.data)) + ": <strong>" + fmt(p.valor) + " " + esc(p.unidade) + "</strong></li>"; }).join("") + "</ul></details>";
  });
  area.innerHTML = html ? "<h3>Evolução dos números</h3><p class=\"texto-apoio\">Toque em um exame para ver os valores ao longo do tempo. O gráfico mostra só os números: quem interpreta a evolução é o médico.</p>" + html : "";
}

/* ---------- Tela de resultado ---------- */
function mostrarResultado(itens) {
  var lista = document.getElementById("lista-resultados");
  var areaAlertas = document.getElementById("area-alertas");
  lista.innerHTML = ""; areaAlertas.innerHTML = "";

  var urgencias = [], atencoes = [], semComparacao = [], especialidades = [], cartoes = [];
  itens.forEach(function (it) {
    var classe = classificar(it), nivel = nivelAlerta(it, classe);
    if (nivel === "urgencia") urgencias.push(it);
    else if (nivel === "atencao") atencoes.push(it);
    if (classe === "sem-faixa") semComparacao.push(it);

    var def = it.itemId ? itemPorId(it.itemId) : itemPorNome(it.nome);
    if (def && (classe === "acima" || classe === "abaixo")) def.especialidades.forEach(function (e) {
      if (especialidades.indexOf(e) === -1) especialidades.push(e);
    });

    var faixaTxt = (it.min !== null || it.max !== null)
      ? "Referência do seu laudo: " + (it.min === null ? "até " + fmt(it.max) : it.max === null ? "a partir de " + fmt(it.min) : fmt(it.min) + " a " + fmt(it.max)) + (it.unidade ? " " + esc(it.unidade) : "")
      : "Este item foi conferido sem faixa de referência, por isso ele não foi comparado automaticamente. Leve o laudo ao médico para a leitura completa deste item.";
    var selo = classe === "dentro" ? '<span class="selo selo-dentro">dentro da faixa</span>'
      : classe === "acima" ? '<span class="selo selo-fora">acima da faixa</span>'
      : classe === "abaixo" ? '<span class="selo selo-fora">abaixo da faixa</span>'
      : '<span class="selo selo-semfaixa">sem faixa para comparar</span>';
    var etq = nivel === "urgencia" ? '<span class="etiqueta-alerta">merece atenção médica hoje</span>' : "";

    var html = '<h3><span class="nome-item">' + esc(it.nome) + "</span>" + selo + etq + "</h3>" +
      '<p class="valor-linha"><strong>' + fmt(it.valor) + (it.unidade ? " " + esc(it.unidade) : "") + "</strong></p>" +
      '<p class="texto-apoio">' + esc(faixaTxt) + "</p>" + htmlRegua(it);
    html += '<details class="detalhe-item"' + (nivel === "urgencia" ? " open" : "") + "><summary>Entender este item</summary>";
    if (def) {
      html += "<p>" + esc(def.oQueMede) + "</p>";
      if (classe === "acima") html += "<p>" + esc(def.acima) + "</p>";
      else if (classe === "abaixo") html += "<p>" + esc(def.abaixo) + "</p>";
      else if (classe === "dentro") html += "<p>Neste item, o valor conferido está dentro da faixa de referência do seu laudo. Só um médico pode interpretar este resultado no seu contexto, junto com o restante do exame e do seu histórico.</p>";
      if ((classe === "acima" || classe === "abaixo") && def.perguntas) {
        html += '<div class="perguntas-item"><p><strong>Perguntas sobre este item para fazer ao médico:</strong></p><ul>' +
          def.perguntas.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></div>";
      }
    } else {
      html += "<p>Este item não está na biblioteca de explicações deste piloto. Leve o laudo a um médico para a interpretação dele no seu contexto.</p>";
    }
    if (it.itemId === "creatinina") {
      var linhaTFGe = textoTFGe(itens);
      if (linhaTFGe) html += '<p class="tfge-linha">🫘 ' + esc(linhaTFGe) + "</p>";
    }
    html += "</details>";
    var div = document.createElement("div");
    div.className = "item-resultado" + (nivel === "urgencia" ? " item-urgencia" : nivel === "atencao" ? " item-atencao" : "");
    div.innerHTML = html;
    var btnOuvir = document.createElement("button");
    btnOuvir.className = "botao-secundario btn-ouvir-item";
    btnOuvir.textContent = "🔊 Ouvir este item";
    btnOuvir.addEventListener("click", function () { falarTexto(textoItemFalado(it)); });
    div.querySelector(".detalhe-item").appendChild(btnOuvir);
    /* v13: o que precisa de atenção vem primeiro na lista */
    cartoes.push({ ordem: nivel === "urgencia" ? 0 : nivel === "atencao" ? 1 : classe === "sem-faixa" ? 2 : 3, el: div });
  });
  [0, 1, 2, 3].forEach(function (o) {
    cartoes.forEach(function (c) { if (c.ordem === o) lista.appendChild(c.el); });
  });
  var nDentro = itens.filter(function (it) { return classificar(it) === "dentro"; }).length;
  var nFora = itens.filter(function (it) { var c = classificar(it); return c === "acima" || c === "abaixo"; }).length;
  document.getElementById("placar-resultado").innerHTML =
    '<span class="placar placar-fora"><strong>' + nFora + "</strong> fora da faixa</span>" +
    '<span class="placar placar-dentro"><strong>' + nDentro + "</strong> dentro da faixa</span>" +
    (semComparacao.length ? '<span class="placar"><strong>' + semComparacao.length + "</strong> sem faixa</span>" : "");

  if (urgencias.length) {
    var nomesU = urgencias.map(function (i) { return i.nome; }).join(", ");
    areaAlertas.innerHTML += '<div class="alerta alerta-urgencia"><h2>⚠️ Procure atendimento médico hoje</h2>' +
      "<p>Os seguintes valores estão <strong>muito fora do esperado</strong>: <strong>" + esc(nomesU) + "</strong>.</p>" +
      "<p>Procure atendimento médico hoje ou um pronto atendimento e mostre este exame. Este aviso não é um diagnóstico — ele apenas indica que esses valores merecem avaliação médica rápida.</p></div>";
  }
  if (atencoes.length) {
    var nomesA = atencoes.map(function (i) { return i.nome; }).join(", ");
    areaAlertas.innerHTML += '<div class="alerta alerta-atencao"><h2>Agende uma avaliação médica</h2>' +
      "<p>Os seguintes valores estão fora da faixa de referência do seu laudo: <strong>" + esc(nomesA) + "</strong>.</p>" +
      "<p>Procure um médico nos próximos dias para avaliar este resultado. Só um médico pode interpretar estes valores no seu contexto.</p></div>";
  }

  /* Semáforo do resultado (canto superior da tela): o pior item manda.
     Item sem faixa NÃO conta como "dentro da faixa": sem urgência/atenção,
     ele leva ao estado "sem comparação completa", nunca ao verde. */
  var nivelSem = nivelSemaforo(urgencias, atencoes, semComparacao);
  document.getElementById("semaforo-resultado").innerHTML = htmlSemaforo(nivelSem);
  document.getElementById("texto-semaforo").textContent = SEMAFORO[nivelSem].texto;

  /* v11: seção "Perguntas para fazer ao médico", logo abaixo do farol */
  renderizarPerguntasMedico(itens, nivelSem);

  /* Especialidades: clínico geral sempre como primeiro passo seguro */
  var esp = document.getElementById("texto-especialidade");
  var ordenadas = ["Clínico geral"].concat(especialidades.filter(function (e) { return e !== "Clínico geral"; }));
  if (especialidades.length === 0 && semComparacao.length > 0) {
    esp.innerHTML = "<p>Nenhum item conferido ficou fora da faixa de referência do laudo. Porém, alguns itens não tinham faixa de referência para comparação automática (<strong>" + esc(semComparacao.map(function (i) { return i.nome; }).join(", ")) + "</strong>), e a leitura deles precisa ser feita por um médico com o laudo completo. Para isso e para o acompanhamento geral da sua saúde, o <strong>clínico geral</strong> é o primeiro passo seguro.</p>";
  } else if (especialidades.length === 0) {
    esp.innerHTML = "<p>Nenhum item conferido ficou fora da faixa de referência do laudo. Para o acompanhamento geral da sua saúde e a leitura completa deste exame, o <strong>clínico geral</strong> é o primeiro passo seguro.</p>";
  } else {
    esp.innerHTML = "<p>Com base nos itens fora da faixa, o caminho mais seguro é começar pelo <strong>clínico geral</strong>, que pode avaliar o conjunto e encaminhar, se necessário. As especialidades relacionadas aos itens alterados são: <strong>" + esc(ordenadas.join(", ")) + "</strong>.</p>";
  }

  document.getElementById("resumo-pessoa-resultado").textContent =
    resumoPessoaTexto() ? ("Seus dados informados: " + resumoPessoaTexto() + ".") : "";

  montarResumoImpressao(itens, ordenadas, urgencias, atencoes, semComparacao);

  /* v2: guarda o resultado para ouvir, salvar, comparar e compartilhar */
  ultimoResultado = {
    itens: itens, especialidades: ordenadas,
    urgencias: urgencias, atencoes: atencoes, semComparacao: semComparacao,
    nivelSem: nivelSem
  };
  document.getElementById("area-comparacao").innerHTML = "";
  document.getElementById("status-comparacao").textContent = "";
  document.getElementById("status-voz").textContent = "";
  document.getElementById("status-compartilhar").textContent = "";
  document.getElementById("painel-copiar").classList.add("escondida");
  ultimoResultado.textoResumo = montarResumoMedicoTexto(itens, ordenadas, urgencias, atencoes, semComparacao);
  document.getElementById("btn-whatsapp").href =
    "https://wa.me/?text=" + encodeURIComponent(ultimoResultado.textoResumo);
  atualizarBotoesExameSalvo();

  mostrarTela("tela-resultado");
}

/* ---------- Voz: controles da tela de resultado (v2) ---------- */
function falarTexto(texto) {
  var status = document.getElementById("status-voz");
  var btnParar = document.getElementById("btn-parar-voz");
  if (!ProvedorVoz.suportado()) {
    status.textContent = "Este aparelho ou navegador não oferece leitura em voz alta. Os textos continuam todos na tela, em letras grandes no modo acessibilidade.";
    return;
  }
  status.textContent = "Lendo em voz alta… toque em 'Parar a leitura' para interromper.";
  btnParar.classList.remove("escondida");
  var fim = function () {
    status.textContent = "";
    btnParar.classList.add("escondida");
  };
  ProvedorVoz.falar(texto, fim, fim);
}
function textoResumoFalado() {
  if (!ultimoResultado) return "";
  var partes = ["Resumo deste exame. " + SEMAFORO[ultimoResultado.nivelSem].texto, AVISO_IA];
  ultimoResultado.itens.forEach(function (it) { partes.push(textoItemFalado(it)); });
  partes.push("Especialidade sugerida: " + ultimoResultado.especialidades.join(", ") + ". Esta sugestão é apenas uma orientação de caminho, não é um encaminhamento médico formal.");
  var pq = perguntasParaMedico(ultimoResultado.itens);
  if (pq.length) {
    partes.push("Perguntas sugeridas para levar ao médico:");
    pq.forEach(function (p) { p.perguntas.forEach(function (q) { partes.push(q); }); });
  }
  if (anotacoesPaciente) partes.push("Suas anotações: " + anotacoesPaciente);
  return partes.join(" ");
}

/* ---------- Exame salvo: estado dos botões (v2) ---------- */
function atualizarBotoesExameSalvo() {
  renderizarHistorico();
  renderizarEvolucao();
  var salvo = exameSalvo();
  var btnComparar = document.getElementById("btn-comparar-salvo");
  var btnApagar = document.getElementById("btn-apagar-salvo");
  if (salvo) {
    btnComparar.textContent = "Comparar com o exame salvo neste aparelho (" + (salvo.data || "data não registrada") + ")";
    btnComparar.classList.remove("escondida");
    btnApagar.classList.remove("escondida");
  } else {
    btnComparar.classList.add("escondida");
    btnApagar.classList.add("escondida");
  }
}

/* ---------- Resumo para impressão (window.print) ---------- */
function montarResumoImpressao(itens, especialidades, urgencias, atencoes, semComparacao) {
  var d = dadosPessoa(), imc = calcularIMC();
  var linhas = itens.map(function (it) {
    var classe = classificar(it);
    var faixa = (it.min === null && it.max === null) ? "—" :
      (it.min === null ? "até " + fmt(it.max) : it.max === null ? "a partir de " + fmt(it.min) : fmt(it.min) + " a " + fmt(it.max));
    var situacao = classe === "dentro" ? "dentro da faixa" : classe === "acima" ? "ACIMA da faixa" : classe === "abaixo" ? "ABAIXO da faixa" : "sem faixa informada";
    return "<tr" + (classe !== "dentro" && classe !== "sem-faixa" ? ' class="fora"' : "") + "><td>" + esc(it.nome) + "</td><td>" +
      fmt(it.valor) + (it.unidade ? " " + esc(it.unidade) : "") + "</td><td>" + esc(faixa) + "</td><td>" + situacao + "</td></tr>";
  }).join("");
  var nivelSemImp = nivelSemaforo(urgencias, atencoes, semComparacao || []);
  var corSem = nivelSemImp === "urgencia" ? "#dc2626" : nivelSemImp === "atencao" ? "#d97706" : nivelSemImp === "dentro" ? "#16a34a" : "#6b7280";
  var semaforoTxt = "<p><span style=\"color:" + corSem + "; font-size:1.5em;\" aria-hidden=\"true\">\u25CF</span> <strong>Semáforo deste exame: " + SEMAFORO[nivelSemImp].simbolo + " " + SEMAFORO[nivelSemImp].rotulo + ".</strong> " + esc(SEMAFORO[nivelSemImp].texto) + "</p>";
  var alertasTxt = "";
  if (urgencias.length) alertasTxt += "<p class=\"alerta-doc\"><strong>Alerta de urgência gerado pelo app:</strong> valores muito fora do esperado em " + esc(urgencias.map(function (i) { return i.nome; }).join(", ")) + " — orientação exibida: procurar atendimento médico hoje / pronto atendimento.</p>";
  if (atencoes.length) alertasTxt += "<p class=\"alerta-doc\"><strong>Alerta de atenção gerado pelo app:</strong> valores fora da faixa em " + esc(atencoes.map(function (i) { return i.nome; }).join(", ")) + " — orientação exibida: procurar um médico nos próximos dias.</p>";

  document.getElementById("resumo-impressao").innerHTML =
    "<h1>Resumo do exame — gerado pelo paciente</h1>" +
    '<p class="aviso-print">' + esc(AVISO_IA) + "</p>" +
    "<p>Resumo gerado pelo próprio paciente com ferramenta informativa de inteligência artificial, a partir dos valores conferidos por ele. Não é um laudo nem um diagnóstico.</p>" +
    "<p><strong>Dados informados:</strong> " +
      (d.idade ? "Idade: " + esc(d.idade) + " anos. " : "") +
      (d.altura ? "Altura: " + esc(d.altura) + " cm. " : "") +
      (d.peso ? "Peso: " + esc(d.peso) + " kg. " : "") +
      (imc !== null ? "IMC (apenas informativo): " + fmt(imc) + " — referência geral da OMS para adultos: 18,5 a 24,9." : "") +
    "</p>" +
    semaforoTxt +
    "<p><strong>Como esta leitura foi feita:</strong> cada valor conferido pela pessoa foi comparado com a faixa de referência impressa no próprio laudo dela — não com uma tabela de fora. Item sem faixa no laudo consta como \u201csem faixa informada\u201d e não foi avaliado automaticamente. O semáforo segue o pior item do exame. Isto é uma leitura informativa dos números, não um diagnóstico.</p>" +
    "<table><thead><tr><th>Exame</th><th>Valor</th><th>Referência do laudo</th><th>Situação</th></tr></thead><tbody>" + linhas + "</tbody></table>" +
    alertasTxt +
    (function () {
      var h0 = "";
      var lt = textoTFGe(itens);
      if (lt) h0 += "<p>" + esc(lt) + "</p>";
      var md = medicamentos();
      if (md.length) {
        h0 += "<p><strong>Remédios que a pessoa informa tomar</strong> (lista escrita por ela; o app não confere doses nem combinações):</p><ul>" +
          md.map(function (m) { return "<li>" + esc(m.nome) + (m.obs ? " — " + esc(m.obs) : "") + "</li>"; }).join("") + "</ul>";
      }
      return h0;
    })() +
    (function () {
      var pq = perguntasParaMedico(itens);
      if (!pq.length && !anotacoesPaciente) return "";
      var h = "";
      if (pq.length) {
        h += "<p><strong>Perguntas sugeridas para levar ao médico</strong> (a partir dos itens fora da faixa):</p><ul>" +
          pq.map(function (p) { return p.perguntas.map(function (q) { return "<li>(" + esc(p.nome) + ") " + esc(q) + "</li>"; }).join(""); }).join("") +
          PERGUNTAS_GERAIS.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul>";
      }
      if (anotacoesPaciente) h += "<p><strong>Anotações de quem fez o exame:</strong> " + esc(anotacoesPaciente) + "</p>";
      return h;
    })() +
    (function () {
      /* v11: as perguntas montadas do resultado entram também no impresso */
      var pr = perguntasDoResultado(itens, nivelSemImp);
      var h = "<p><strong>Perguntas que quero fazer</strong> (montadas pelo app a partir deste resultado):</p>";
      if (pr.orientacao) h += '<p class="alerta-doc"><strong>' + esc(pr.orientacao) + "</strong></p>";
      h += "<ul>" +
        pr.porItem.map(function (p) { return p.perguntas.map(function (q) { return "<li>(" + esc(p.nome) + ") " + esc(q) + "</li>"; }).join(""); }).join("") +
        pr.gerais.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul>";
      return h;
    })() +
    "<p><strong>Especialidade(s) sugerida(s) pelo app (orientação de caminho, não encaminhamento formal):</strong> " + esc(especialidades.join(", ")) + ".</p>" +
    '<p class="aviso-print">' + esc(AVISO_IA) + "</p>" +
    '<p class="texto-apoio">Resumo gerado com o app Exame na Mão — ferramenta informativa, não é um diagnóstico.</p>';
}

/* ---------- PDF GERADO PELO PRÓPRIO APP (v12, 2027-01-01) ----------
   Pedido do Raimundo: o botão de imprimir não abre a tela de impressão
   no navegador de dentro do Instagram (window.print não funciona lá) e
   ele quer o PDF justamente para ENVIAR PELO WHATSAPP. Solução: o app
   monta o PDF ele mesmo, aqui no aparelho, sem window.print e sem
   nenhuma biblioteca nova — um gerador mínimo e próprio de PDF de
   texto (A4, Helvetica do próprio padrão PDF, várias páginas), a
   partir do MESMO texto do resumo para o médico (montarResumoMedico-
   Texto): mesmo conteúdo, mesmos avisos, mesma identificação do app.
   Nada de conteúdo clínico novo: é só o resumo que o app já produz. */

/* Larguras das fontes Helvetica (unidades de 1/1000), tabela AFM
   resumida da faixa ASCII; fora dela, usam-se os mapas abaixo e o
   padrão 556. Servem só para quebrar as linhas sem estourar a margem. */
var PDF_LARG_ASCII = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,222,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
var PDF_LARG_ASCII_NEG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,611,975,667,667,722,722,667,611,778,722,278,556,667,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,222,556,611,556,556,556,278,611,611,278,278,556,278,889,611,611,611,389,556,278,611,556,722,556,556,500,334,260,334,584];
var PDF_LARG_ALTA = { 160:278, 161:333, 166:260, 168:333, 169:737, 170:370, 171:556, 172:584, 174:737, 175:333, 176:400, 177:584, 178:333, 179:333, 180:333, 181:556, 183:278, 184:333, 185:333, 186:365, 188:834, 189:834, 190:834, 191:611, 192:667, 193:667, 194:667, 195:667, 196:667, 197:667, 198:1000, 199:722, 200:667, 201:667, 202:667, 203:667, 204:278, 205:278, 206:278, 207:278, 208:722, 209:722, 210:778, 211:778, 212:778, 213:778, 214:778, 215:584, 216:778, 217:722, 218:722, 219:722, 220:722, 221:667, 222:667, 223:611, 230:889, 236:278, 237:278, 238:278, 239:278, 247:584, 253:500, 255:500 };
var PDF_LARG_ESPECIAL = { 128:556, 133:1000, 134:556, 135:556, 145:278, 146:278, 147:355, 148:355, 149:556, 150:556, 151:1000, 153:1000 };

/* Converte o texto do resumo para a sequência de bytes WinAnsi do PDF.
   Acentos do português passam direto (Latin-1 = WinAnsi acima de 160);
   pontuação tipográfica é mapeada; símbolos sem equivalente (✓,
   setas, emoji) são retirados — o texto ao redor continua dizendo o
   mesmo (ex.: "Semáforo deste exame: Dentro da faixa."). */
function pdfCodificarTexto(s) {
  var bytes = [];
  s = String(s == null ? "" : s);
  for (var i = 0; i < s.length; i++) {
    var cp = s.charCodeAt(i);
    if (cp === 0x2713 || cp === 0x2714 || cp === 0x2191 || cp === 0x2193) continue; /* ✓ e setas ↑↓: fora */
    if (cp === 0x2192) { bytes.push(45, 62); continue; } /* → vira -> */
    if (cp === 0x20AC) { bytes.push(128); continue; }
    if (cp === 0x2026) { bytes.push(133); continue; }
    if (cp === 0x2020) { bytes.push(134); continue; }
    if (cp === 0x2021) { bytes.push(135); continue; }
    if (cp === 0x2018) { bytes.push(145); continue; }
    if (cp === 0x2019) { bytes.push(146); continue; }
    if (cp === 0x201C) { bytes.push(147); continue; }
    if (cp === 0x201D) { bytes.push(148); continue; }
    if (cp === 0x2022) { bytes.push(149); continue; }
    if (cp === 0x2013) { bytes.push(150); continue; }
    if (cp === 0x2014) { bytes.push(151); continue; }
    if (cp === 0x2122) { bytes.push(153); continue; }
    if (cp === 0x03BC) { bytes.push(181); continue; } /* μ grego = µ */
    if (cp === 9) { bytes.push(32); continue; }
    if (cp < 32) continue;
    if (cp <= 255) { bytes.push(cp); continue; }
    /* qualquer outro símbolo sem equivalente: fora, sem quebrar o PDF */
  }
  return bytes;
}
function pdfLarguraByte(b, negrito) {
  if (b >= 32 && b <= 126) return (negrito ? PDF_LARG_ASCII_NEG : PDF_LARG_ASCII)[b - 32];
  if (b >= 128 && b <= 159) return PDF_LARG_ESPECIAL[b] || 556;
  if (b >= 160) return PDF_LARG_ALTA[b] || 556;
  return 556;
}
function pdfLarguraBytes(bytes, tamanho, negrito) {
  var soma = 0;
  for (var i = 0; i < bytes.length; i++) soma += pdfLarguraByte(bytes[i], negrito);
  return soma * tamanho / 1000;
}
/* Quebra uma linha (já codificada) em trechos que cabem na largura. */
function pdfQuebrarBytes(bytes, tamanho, negrito, larguraMax) {
  var palavras = [], atual = [];
  bytes.forEach(function (b) {
    if (b === 32) { if (atual.length) { palavras.push(atual); atual = []; } }
    else atual.push(b);
  });
  if (atual.length) palavras.push(atual);
  var linhas = [], linha = [];
  palavras.forEach(function (p) {
    var tentativa = linha.length ? linha.concat([32], p) : p;
    if (pdfLarguraBytes(tentativa, tamanho, negrito) <= larguraMax || !linha.length) linha = tentativa;
    else { linhas.push(linha); linha = p; }
  });
  if (linha.length || !linhas.length) linhas.push(linha);
  return linhas;
}
function pdfHex(bytes) {
  var h = "";
  for (var i = 0; i < bytes.length; i++) {
    var x = bytes[i].toString(16);
    h += (x.length < 2 ? "0" : "") + x;
  }
  return h;
}
/* Texto dos metadados (título/criador) em UTF-16BE com BOM — é a
   codificação que os leitores de PDF esperam fora do texto da página. */
function pdfHexUTF16(s) {
  var h = "feff";
  s = String(s == null ? "" : s);
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i).toString(16);
    while (c.length < 4) c = "0" + c;
    h += c;
  }
  return h;
}

/* Monta as páginas do PDF a partir do texto do resumo: devolve um
   array de páginas, cada uma com suas operações de desenho
   {fonte, tamanho, x, y, cinza, bytes}. */
function pdfMontarPaginas(texto) {
  var LARG_PAG = 595.28, MARGEM = 48, UTIL = LARG_PAG - 2 * MARGEM - 4;
  var TOPO = 782, FUNDO = 56;
  var paginas = [], ops = [];
  var y = TOPO;
  function novaPagina() { paginas.push(ops); ops = []; y = TOPO; }
  function desenhar(fonte, tamanho, x, bytesLinha, cinza) {
    ops.push({ fonte: fonte, tamanho: tamanho, x: x, y: y, cinza: cinza || 0, bytes: bytesLinha });
  }
  var brutas = String(texto == null ? "" : texto).split("\n");
  var primeiroTexto = true;
  brutas.forEach(function (bruta) {
    var linhaTxt = bruta.replace(/\s+$/, "");
    if (!linhaTxt) { y -= 7; if (y < FUNDO) novaPagina(); return; }
    var ehTitulo = primeiroTexto;
    primeiroTexto = false;
    var ehSecao = !ehTitulo && linhaTxt.length >= 4 && !/^- /.test(linhaTxt) &&
      /[A-ZÀ-Þ]/.test(linhaTxt) && linhaTxt === linhaTxt.toUpperCase();
    var ehUrgente = /^! /.test(linhaTxt);
    var ehItem = /^- /.test(linhaTxt);
    var fonte = (ehTitulo || ehSecao || ehUrgente) ? "F2" : "F1";
    var negrito = fonte === "F2";
    var tamanho = ehTitulo ? 15 : ehSecao ? 11.5 : 10.5;
    var altura = ehTitulo ? 24 : ehSecao ? 19 : 15;
    var recuo = ehItem ? 14 : 0;
    var corpo = ehUrgente ? linhaTxt.slice(2) : linhaTxt;
    var pedacos = pdfQuebrarBytes(pdfCodificarTexto(corpo), tamanho, negrito, UTIL - recuo);
    var precisa = (ehSecao ? 7 : 0) + altura * Math.min(pedacos.length, 2);
    if (y - precisa < FUNDO && ops.length) novaPagina();
    if (ehSecao) y -= 7;
    pedacos.forEach(function (pedaco, idx) {
      if (y - altura < FUNDO && ops.length) novaPagina();
      desenhar(fonte, tamanho, MARGEM + (idx > 0 ? recuo : 0), pedaco, 0);
      y -= altura;
    });
  });
  novaPagina();
  /* Rodapé de cada página: identificação do app + número da página. */
  var rodape = "Exame na Mão — resumo informativo, não é um diagnóstico";
  paginas.forEach(function (pg, i) {
    var txt = rodape + " · Página " + (i + 1) + " de " + paginas.length;
    var b = pdfCodificarTexto(txt);
    var x = (LARG_PAG - pdfLarguraBytes(b, 8, false)) / 2;
    pg.push({ fonte: "F1", tamanho: 8, x: x, y: 32, cinza: 0.35, bytes: b });
  });
  return paginas;
}

/* Gera os bytes do PDF completo (cabeçalho, objetos, xref) do resumo. */
function gerarBytesPDF(texto) {
  var paginas = pdfMontarPaginas(texto);
  var objetos = [];
  objetos[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  var filhos = paginas.map(function (_, i) { return (5 + 2 * i) + " 0 R"; }).join(" ");
  objetos[2] = "<< /Type /Pages /Kids [" + filhos + "] /Count " + paginas.length + " >>";
  objetos[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objetos[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  paginas.forEach(function (pg, i) {
    var numPagina = 5 + 2 * i, numFluxo = 6 + 2 * i;
    var fluxo = pg.map(function (op) {
      return "BT /" + op.fonte + " " + op.tamanho + " Tf " + op.cinza + " g 1 0 0 1 " +
        (Math.round(op.x * 100) / 100) + " " + (Math.round(op.y * 100) / 100) +
        " Tm <" + pdfHex(op.bytes) + "> Tj ET";
    }).join("\n");
    objetos[numPagina] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] " +
      "/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + numFluxo + " 0 R >>";
    objetos[numFluxo] = "<< /Length " + fluxo.length + " >>\nstream\n" + fluxo + "\nendstream";
  });
  var numInfo = 5 + 2 * paginas.length;
  objetos[numInfo] = "<< /Title <" + pdfHexUTF16("Resumo do exame — Exame na Mão") +
    "> /Creator <" + pdfHexUTF16("Exame na Mão — app informativo") + "> >>";
  var total = numInfo;
  var s = "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n";
  var desloc = {};
  for (var n = 1; n <= total; n++) {
    desloc[n] = s.length;
    s += n + " 0 obj\n" + objetos[n] + "\nendobj\n";
  }
  var inicioXref = s.length;
  s += "xref\n0 " + (total + 1) + "\n0000000000 65535 f \n";
  for (var m = 1; m <= total; m++) {
    var d = String(desloc[m]);
    while (d.length < 10) d = "0" + d;
    s += d + " 00000 n \n";
  }
  s += "trailer\n<< /Size " + (total + 1) + " /Root 1 0 R /Info " + numInfo + " 0 R >>\nstartxref\n" + inicioXref + "\n%%EOF";
  var bytes = new Uint8Array(s.length);
  for (var k = 0; k < s.length; k++) bytes[k] = s.charCodeAt(k) & 0xff;
  return bytes;
}

/* Cria o arquivo PDF do resumo atual (Blob + File, quando o aparelho
   oferece File). Devolve null quando não há resumo ou não há Blob. */
function gerarArquivoPDFResumo() {
  if (!ultimoResultado || !ultimoResultado.textoResumo) return null;
  if (typeof Blob === "undefined") return null;
  var bytes = gerarBytesPDF(ultimoResultado.textoResumo);
  var blob = new Blob([bytes], { type: "application/pdf" });
  var nome = "resumo-exame-na-mao.pdf";
  var arquivo = null;
  if (typeof File !== "undefined") {
    try { arquivo = new File([blob], nome, { type: "application/pdf" }); } catch (e) { arquivo = null; }
  }
  return { blob: blob, arquivo: arquivo, nome: nome };
}

/* Saída de reserva: baixa o PDF gerado no aparelho, para a pessoa
   anexar o arquivo na conversa (clipe do WhatsApp → documento). */
function baixarPDFResumo(blob, nome) {
  var status = document.getElementById("status-pdf");
  try {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { if (a.remove) a.remove(); } catch (e) { /* sem problema */ }
      try { URL.revokeObjectURL(url); } catch (e) { /* sem problema */ }
    }, 4000);
    if (status) status.textContent = "O PDF foi criado e baixado neste aparelho. Para enviar pelo WhatsApp: abra a conversa, toque no clipe (anexar), escolha “Documento” e selecione o arquivo “" + nome + "”.";
  } catch (e) {
    if (status) status.textContent = "Não consegui baixar o PDF neste aparelho. Volte ao resultado e use “Enviar o resumo pelo WhatsApp” ou “Copiar o resumo” — o conteúdo é o mesmo.";
  }
}

/* Ação principal da tela do resumo: gera o PDF e compartilha o ARQUIVO
   (navigator.share com files — abre a folha do iOS/Android, onde está
   o WhatsApp). Sem share de arquivo: baixa o PDF. Sem PDF: mensagem
   clara com as saídas que já existem (WhatsApp em texto / copiar). */
function compartilharPDFResumo() {
  var status = document.getElementById("status-pdf");
  var gerado = null;
  try { gerado = gerarArquivoPDFResumo(); } catch (e) { gerado = null; }
  if (!gerado) {
    if (status) status.textContent = "Não consegui criar o PDF neste aparelho. Volte ao resultado e use “Enviar o resumo pelo WhatsApp” ou “Copiar o resumo” — o conteúdo é o mesmo.";
    return;
  }
  var arquivo = gerado.arquivo;
  if (arquivo && typeof navigator !== "undefined" && navigator.canShare &&
      navigator.canShare({ files: [arquivo] }) && navigator.share) {
    navigator.share({ files: [arquivo], title: "Resumo do exame — Exame na Mão" }).then(function () {
      if (status) status.textContent = "PDF compartilhado.";
    }).catch(function (erro) {
      if (erro && erro.name === "AbortError") { if (status) status.textContent = ""; return; }
      baixarPDFResumo(gerado.blob, gerado.nome);
    });
  } else {
    baixarPDFResumo(gerado.blob, gerado.nome);
  }
}

/* ---------- PWA (v3, 2026-12-30): app instalável e offline ----------
   Registra o service worker (sw.js), que guarda os arquivos do próprio
   app para ele abrir e funcionar sem internet depois da primeira
   visita. Se o navegador não tiver service worker, o app segue normal
   (só não instala nem guarda cache). A biblioteca PDF.js é LOCAL
   (pasta vendor/, embutida desde a v8): o app não depende de CDN nem
   de internet para nada, nem para ler o PDF. */
if (typeof navigator !== "undefined" && "serviceWorker" in navigator &&
    typeof location !== "undefined" && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { /* segue sem PWA */ });
  });
}

/* ---------- Instalar na tela inicial (v13) ----------
   Android/Chrome oferece a instalação por evento; o iPhone não tem esse
   evento, por isso mostra o passo a passo. Já instalado: some o cartão. */
var pedidoInstalacao = null;
function appInstalado() {
  return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
}
function prepararInstalacao() {
  var cartao = document.getElementById("cartao-instalar"), btn = document.getElementById("btn-instalar");
  if (appInstalado()) { cartao.classList.add("escondida"); return; }
  var ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/.test(ua)) { document.getElementById("passos-iphone").open = true; document.getElementById("passos-android").classList.add("escondida"); }
  else if (/Android/.test(ua)) document.getElementById("passos-iphone").classList.add("escondida");
  if (pedidoInstalacao) btn.classList.remove("escondida");
  btn.addEventListener("click", function () {
    if (!pedidoInstalacao) return;
    var pedido = pedidoInstalacao;
    pedidoInstalacao = null;
    btn.classList.add("escondida");
    pedido.prompt();
  });
}
window.addEventListener("beforeinstallprompt", function (ev) {
  ev.preventDefault();
  pedidoInstalacao = ev;
  var btn = document.getElementById("btn-instalar");
  if (btn) btn.classList.remove("escondida");
});
window.addEventListener("appinstalled", function () {
  document.getElementById("btn-instalar").classList.add("escondida");
  document.getElementById("status-instalar").textContent = "Pronto: o app está na sua tela inicial.";
});

/* ---------- Ligações de eventos ---------- */
document.addEventListener("DOMContentLoaded", function () {
  var check = document.getElementById("check-consentimento");
  var btnComecar = document.getElementById("btn-comecar");
  check.addEventListener("change", function () { btnComecar.disabled = !check.checked; });
  btnComecar.addEventListener("click", function () { mostrarTela("tela-entrada"); });

  ["campo-idade", "campo-altura", "campo-peso"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", atualizarIMC);
  });

  var status = document.getElementById("status-leitura");

  /* Leitura do PDF (v10): progresso visível por página, tempo limite e
     NENHUMA falha silenciosa — qualquer problema cai na caixa de erro
     com mensagem simples e três saídas (tentar de novo, fotografar o
     laudo, digitar os valores). */
  document.getElementById("input-pdf").addEventListener("change", function (ev) {
    var arq = ev.target.files && ev.target.files[0];
    ev.target.value = ""; /* permite escolher o mesmo arquivo de novo após um erro */
    if (!arq) return;
    esconderErroLeitura();
    status.textContent = "";
    var tentativa = { encerrada: false };
    mostrarProgressoLeitura(0, 0);
    var leitura;
    try {
      leitura = extrairTextoPDF(arq, function (pagina, total) {
        if (!tentativa.encerrada) mostrarProgressoLeitura(pagina, total);
      });
    } catch (e) {
      leitura = Promise.reject(e);
    }
    leitura.then(function (texto) {
      tentativa.encerrada = true;
      esconderProgressoLeitura();
      var itens;
      try { itens = extrairItensDoTexto(texto); } catch (e) { itens = []; }
      if (itens.length === 0) {
        mostrarErroLeitura("Eu li o arquivo, mas não encontrei valores de exame escritos nele. Isso costuma acontecer quando o PDF é uma foto escaneada do laudo em papel (sem texto dentro do arquivo) ou quando o laboratório usa um formato que este piloto ainda não sabe ler. Você não fica sem saída: fotografe o laudo, ou digite os valores — nos dois caminhos, você confere tudo na próxima tela antes de qualquer explicação.");
      } else {
        irParaConferencia(itens);
      }
    }).catch(function (erro) {
      tentativa.encerrada = true;
      var msg = (erro && erro.message === "tempo-esgotado")
        ? "A leitura demorou demais e eu a interrompi, para o aplicativo não ficar travado. Isso pode acontecer com exames de muitas páginas em aparelhos mais simples. Tente de novo; se acontecer outra vez, fotografe o laudo ou digite os valores — você confere tudo na próxima tela."
        : "Não consegui ler este PDF. Ele pode estar danificado, protegido por senha ou ser uma foto escaneada do laudo. Nada foi perdido: tente de novo, fotografe o laudo em papel ou digite os valores — você confere tudo na próxima tela antes de qualquer explicação.";
      mostrarErroLeitura(msg);
    });
  });

  /* Saídas da caixa de erro de leitura (v10) */
  document.getElementById("btn-erro-tentar").addEventListener("click", function () {
    esconderErroLeitura();
    document.getElementById("input-pdf").click();
  });
  document.getElementById("btn-erro-foto").addEventListener("click", function () {
    esconderErroLeitura();
    document.getElementById("input-foto").click();
  });
  document.getElementById("btn-erro-digitar").addEventListener("click", function () {
    esconderErroLeitura();
    irParaConferencia([]);
  });

  /* Dica secundária para quem abriu por navegador embutido de app
     (Instagram/Facebook): aparece no início, não bloqueia nada. */
  if (navegadorEmbutidoDeApp()) {
    var avisoNav = document.getElementById("aviso-navegador-interno");
    if (avisoNav) avisoNav.classList.remove("escondida");
  }
  document.getElementById("btn-fechar-aviso-navegador").addEventListener("click", function () {
    document.getElementById("aviso-navegador-interno").classList.add("escondida");
  });

  document.getElementById("input-foto").addEventListener("change", function (ev) {
    var arq = ev.target.files[0];
    if (!arq) return;
    var url = URL.createObjectURL(arq);
    document.getElementById("preview-foto").src = url;
    document.getElementById("area-foto").classList.remove("escondida");
  });
  document.getElementById("btn-foto-continuar").addEventListener("click", function () {
    irParaConferencia([]);
  });

  document.getElementById("btn-demo").addEventListener("click", function () {
    status.textContent = "";
    irParaConferencia(itensDemo());
  });

  var select = document.getElementById("select-novo-item");
  BIBLIOTECA.forEach(function (def) {
    var op = document.createElement("option");
    op.value = def.id; op.textContent = def.nome;
    select.appendChild(op);
  });
  var opOutro = document.createElement("option");
  opOutro.value = "__outro"; opOutro.textContent = "Outro exame (digitar o nome)";
  select.appendChild(opOutro);

  document.getElementById("btn-adicionar").addEventListener("click", function () {
    var def = itemPorId(select.value);
    var novo = def
      ? { itemId: def.id, nome: def.nome, valor: null, unidade: def.unidade, min: null, max: null }
      : { itemId: null, nome: "", valor: null, unidade: "", min: null, max: null };
    document.getElementById("corpo-tabela").appendChild(linhaConferencia(novo));
  });

  document.getElementById("btn-analisar").addEventListener("click", function () {
    var r = lerConferencia();
    var caixaErro = document.getElementById("erro-conferencia");
    if (r.erro) {
      caixaErro.textContent = r.erro;
      caixaErro.classList.remove("escondida");
      if (caixaErro.scrollIntoView) setTimeout(function () { caixaErro.scrollIntoView({ block: "center" }); }, 50);
      return;
    }
    caixaErro.classList.add("escondida");
    estado.itens = r.itens;
    mostrarResultado(r.itens);
  });
  document.getElementById("btn-voltar-entrada").addEventListener("click", function () { mostrarTela("tela-entrada"); });

  /* Modo acessibilidade (v2): aplica a preferência salva e liga o botão */
  prepararInstalacao();
  aplicarAcessibilidade();
  document.getElementById("btn-acessibilidade").addEventListener("click", alternarAcessibilidade);
  if (ProvedorVoz.suportado() && window.speechSynthesis && window.speechSynthesis.getVoices) {
    /* alguns navegadores carregam as vozes de forma assíncrona */
    window.speechSynthesis.onvoiceschanged = function () {};
  }

  /* Voz (v2) */
  document.getElementById("btn-ouvir-resumo").addEventListener("click", function () { falarTexto(textoResumoFalado()); });
  document.getElementById("btn-parar-voz").addEventListener("click", function () {
    ProvedorVoz.parar();
    document.getElementById("status-voz").textContent = "";
    document.getElementById("btn-parar-voz").classList.add("escondida");
  });

  /* Comparar exames (v2) */
  document.getElementById("btn-salvar-exame").addEventListener("click", function () {
    var dataSalvar = document.getElementById("campo-data-coleta").value || hojeLocal();
    if (historicoExames().some(function (e) { return e.data === dataSalvar; }) &&
        !window.confirm("Já existe um exame salvo com a data " + dataBR(dataSalvar) + ". Quer trocar pelo exame atual?")) return;
    var ok = salvarExameAtual();
    document.getElementById("status-comparacao").textContent = ok
      ? "Exame salvo neste aparelho. Quando você fizer o próximo exame, poderá comparar os números aqui."
      : "Não foi possível salvar neste aparelho (armazenamento indisponível). Nada foi enviado a nenhum servidor.";
    atualizarBotoesExameSalvo();
  });
  document.getElementById("btn-comparar-salvo").addEventListener("click", function () {
    var salvo = exameSalvo();
    if (salvo) compararExames(salvo.itens, "exame salvo neste aparelho (" + (salvo.data || "data não registrada") + ")");
  });
  document.getElementById("btn-comparar-demo").addEventListener("click", function () {
    compararExames(itensDemoAnterior(), "exame anterior de demonstração (fictício)");
  });
  document.getElementById("btn-apagar-salvo").addEventListener("click", function () {
    var s = exameSalvo();
    apagarExameSalvo();
    if (s) apagarDoHistorico(s.data);
    document.getElementById("status-comparacao").textContent = "Exame salvo apagado deste aparelho.";
    document.getElementById("area-comparacao").innerHTML = "";
    atualizarBotoesExameSalvo();
  });

  /* Compartilhar resumo em texto (v2) */
  function copiarResumo() {
    var status = document.getElementById("status-compartilhar");
    var painel = document.getElementById("painel-copiar");
    var caixa = document.getElementById("texto-copiar");
    caixa.value = ultimoResultado.textoResumo || "";
    function manual() {
      painel.classList.remove("escondida");
      status.textContent = "Não consegui copiar sozinho neste aparelho — o resumo está na caixa abaixo, pronto para selecionar e copiar.";
      caixa.focus();
      caixa.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(caixa.value).then(function () {
        painel.classList.add("escondida");
        status.textContent = "Resumo copiado. Agora é só colar onde você quiser (por exemplo, numa conversa do WhatsApp) e enviar.";
      }).catch(manual);
    } else { manual(); }
  }

  document.getElementById("btn-copiar").addEventListener("click", function () {
    if (!ultimoResultado) return;
    copiarResumo();
  });

  document.getElementById("btn-compartilhar").addEventListener("click", function () {
    if (!ultimoResultado) return;
    var status = document.getElementById("status-compartilhar");
    var texto = ultimoResultado.textoResumo || "";
    if (navigator.share) {
      navigator.share({ title: "Resumo do exame — Exame na Mão", text: texto }).then(function () {
        status.textContent = "Resumo compartilhado.";
      }).catch(function (erro) {
        if (erro && erro.name === "AbortError") { status.textContent = ""; return; }
        copiarResumo();
      });
    } else {
      copiarResumo();
    }
  });

  document.getElementById("btn-imprimir").addEventListener("click", function () {
    document.getElementById("resumo-doc-conteudo").innerHTML =
      document.getElementById("resumo-impressao").innerHTML;
    mostrarTela("tela-resumo-doc");
  });
  document.getElementById("btn-imprimir-agora").addEventListener("click", function () { window.print(); });
  document.getElementById("btn-enviar-pdf").addEventListener("click", compartilharPDFResumo);
  document.getElementById("btn-voltar-resultado").addEventListener("click", function () { mostrarTela("tela-resultado"); });

  document.getElementById("btn-novo-exame").addEventListener("click", function () {
    ProvedorVoz.parar();
    anotacoesPaciente = "";
    var ca = document.getElementById("campo-anotacoes"); if (ca) ca.value = "";
    var cr = document.getElementById("campo-retorno"); if (cr) cr.value = "";
    document.getElementById("campo-data-coleta").value = "";
    estado.itens = [];
    mostrarTela("tela-entrada");
  });

  function atualizarResumoCompartilhado() {
    if (!ultimoResultado) return;
    ultimoResultado.textoResumo = montarResumoMedicoTexto(ultimoResultado.itens, ultimoResultado.especialidades,
      ultimoResultado.urgencias, ultimoResultado.atencoes, ultimoResultado.semComparacao);
    document.getElementById("btn-whatsapp").href =
      "https://wa.me/?text=" + encodeURIComponent(ultimoResultado.textoResumo);
    montarResumoImpressao(ultimoResultado.itens, ultimoResultado.especialidades,
      ultimoResultado.urgencias, ultimoResultado.atencoes, ultimoResultado.semComparacao);
  }

  renderizarMedicamentos();
  document.getElementById("btn-med-add").addEventListener("click", function () {
    var nome = document.getElementById("med-nome").value.trim();
    var obs = document.getElementById("med-obs").value.trim();
    if (!nome) { document.getElementById("med-nome").focus(); return; }
    var lista = medicamentos();
    lista.push({ nome: nome, obs: obs });
    salvarMedicamentos(lista);
    document.getElementById("med-nome").value = "";
    document.getElementById("med-obs").value = "";
    renderizarMedicamentos();
    atualizarResumoCompartilhado();
  });
  document.getElementById("lista-medicamentos").addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("[data-med-remover]") : null;
    if (!btn) return;
    var lista = medicamentos();
    lista.splice(parseInt(btn.getAttribute("data-med-remover"), 10), 1);
    salvarMedicamentos(lista);
    renderizarMedicamentos();
    atualizarResumoCompartilhado();
  });

  var campoAnot = document.getElementById("campo-anotacoes");
  if (campoAnot) campoAnot.addEventListener("input", function () {
    anotacoesPaciente = campoAnot.value.trim();
    atualizarResumoCompartilhado();
  });

  var listaHist = document.getElementById("lista-historico");
  if (listaHist) listaHist.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("[data-hist-acao]") : null;
    if (!btn) return;
    var data = btn.getAttribute("data-hist-data");
    var entrada = null;
    historicoExames().forEach(function (e) { if (e.data === data) entrada = e; });
    if (btn.getAttribute("data-hist-acao") === "comparar" && entrada) {
      var partes = String(data).split("-");
      var dataBR = partes.length === 3 ? partes[2] + "/" + partes[1] + "/" + partes[0] : data;
      compararExames(entrada.itens, "exame salvo de " + dataBR);
    } else if (btn.getAttribute("data-hist-acao") === "apagar") {
      apagarDoHistorico(data);
      document.getElementById("status-comparacao").textContent = "Exame de " + data + " apagado deste aparelho.";
      atualizarBotoesExameSalvo();
    }
  });

  if (typeof renderizarGlossario === "function") renderizarGlossario();
  document.querySelectorAll("[data-ir-glossario]").forEach(function (b) {
    b.addEventListener("click", function () { telaOrigemConhecimento = telaVisivel(); mostrarTela("tela-glossario"); });
  });
  document.getElementById("btn-voltar-glossario").addEventListener("click", function () { mostrarTela(telaOrigemConhecimento || "tela-inicio"); });

  var telaOrigemConhecimento = "tela-inicio";
  function telaVisivel() {
    for (var i = 0; i < TELAS.length; i++) {
      var el = document.getElementById(TELAS[i]);
      if (el && !el.classList.contains("escondida")) return TELAS[i];
    }
    return "tela-inicio";
  }

  /* Calendário de Vacinação (seção independente — vacinas.js) */
  if (typeof renderizarVacinas === "function") renderizarVacinas();
  document.querySelectorAll("[data-ir-vacinas]").forEach(function (b) {
    b.addEventListener("click", function () { telaOrigemConhecimento = telaVisivel(); mostrarTela("tela-vacinas"); });
  });
  document.getElementById("btn-voltar-vacinas").addEventListener("click", function () { mostrarTela(telaOrigemConhecimento || "tela-inicio"); });
});
