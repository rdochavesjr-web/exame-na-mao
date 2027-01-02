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
    perguntas: ["Algum remédio ou o consumo de álcool pode explicar este valor?", "Este resultado combina com a minha TGO e a minha TGP?"], especialidades: ["Clínico geral", "Hepatologista"] },
  { id: "vcm", nome: "VCM", aliases: ["vcm", "volume corpuscular medio"], unidade: "fL",
    oQueMede: "O VCM mostra o tamanho médio das células vermelhas do sangue. Ele ajuda o médico a procurar a causa quando há anemia.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como falta de vitamina B12 ou de folato, consumo de álcool, alterações da tireoide ou uso de alguns medicamentos, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como falta de ferro ou características herdadas do sangue, como o traço de talassemia, entre outras condições que só um médico pode investigar.",
    perguntas: ["O tamanho das minhas células vermelhas ajuda a explicar a minha hemoglobina?", "Preciso investigar ferro, vitamina B12 ou folato?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "hcm", nome: "HCM", aliases: ["hcm", "hemoglobina corpuscular media"], excluirSe: ["concentracao"], unidade: "pg",
    oQueMede: "O HCM mostra a quantidade média de hemoglobina dentro de cada célula vermelha. Ele é lido junto com o VCM.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como células vermelhas maiores, como na falta de vitamina B12 ou de folato, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como falta de ferro ou características herdadas do sangue, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor combina com o meu VCM?", "Preciso investigar o ferro?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "chcm", nome: "CHCM", aliases: ["chcm", "concentracao de hemoglobina corpuscular", "concentracao da hemoglobina corpuscular"], unidade: "g/dL",
    oQueMede: "O CHCM mostra a concentração de hemoglobina dentro das células vermelhas. Ele completa a leitura do VCM e do HCM.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como interferência na amostra ou alterações no formato das células vermelhas, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como falta de ferro, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor muda a leitura do meu hemograma?", "Preciso repetir o hemograma?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "rdw", nome: "RDW", aliases: ["rdw"], semRegraDobro: true, unidade: "%",
    oQueMede: "O RDW mostra o quanto as células vermelhas variam de tamanho entre si.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como falta de ferro, de vitamina B12 ou de folato, ou recuperação depois de uma perda de sangue, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como variações em geral sem importância clínica, entre outras condições que só um médico pode investigar.",
    perguntas: ["A variação de tamanho das células aponta para alguma causa?", "Preciso investigar ferro ou vitaminas?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "neutrofilos", nome: "Neutrófilos", aliases: ["neutrofilos"], excluirSe: ["bastonete", "bastoes"], diferencial: true, unidade: "/mm³",
    oQueMede: "Os neutrófilos são as células de defesa mais numerosas e atuam principalmente contra bactérias.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como infecções, inflamações, estresse do corpo ou uso de corticoides, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como alguns vírus, uso de certos medicamentos ou alterações na medula óssea, entre outras condições que só um médico pode investigar.",
    perguntas: ["Tive alguma infecção ou tomei algum remédio que explique este valor?", "Com este valor, em que situação devo procurar atendimento se tiver febre?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "linfocitos", nome: "Linfócitos", aliases: ["linfocitos"], excluirSe: ["atipico", "reativo"], diferencial: true, semRegraDobro: true, unidade: "/mm³",
    oQueMede: "Os linfócitos são células de defesa que atuam contra vírus e guardam a memória das infecções.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como infecções por vírus ou alterações no sangue, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como infecções, uso de corticoides ou alterações da defesa do corpo, entre outras condições que só um médico pode investigar.",
    perguntas: ["Uma virose recente pode explicar este valor?", "Preciso repetir o hemograma? Em quanto tempo?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "monocitos", nome: "Monócitos", aliases: ["monocitos"], diferencial: true, semRegraDobro: true, unidade: "/mm³",
    oQueMede: "Os monócitos são células de defesa que ajudam a limpar e a reparar os tecidos.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como recuperação de infecções ou inflamações, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como uso de alguns medicamentos, e em geral não têm importância isoladamente, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor tem importância junto com o resto do meu hemograma?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "eosinofilos", nome: "Eosinófilos", aliases: ["eosinofilos"], diferencial: true, semRegraDobro: true, unidade: "/mm³",
    oQueMede: "Os eosinófilos são células de defesa ligadas a alergias e a alguns vermes.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alergias, asma, vermes ou reação a medicamentos, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como estresse do corpo ou uso de corticoides, e em geral não têm importância isoladamente, entre outras condições que só um médico pode investigar.",
    perguntas: ["Alergia, verme ou algum remédio pode explicar este valor?", "Preciso fazer exame de fezes?"], especialidades: ["Clínico geral", "Alergista", "Hematologista"] },
  { id: "basofilos", nome: "Basófilos", aliases: ["basofilos"], diferencial: true, semRegraDobro: true, unidade: "/mm³",
    oQueMede: "Os basófilos são as células de defesa menos numerosas e participam de reações alérgicas.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alergias, inflamações ou alterações no sangue, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como variações em geral sem importância clínica, entre outras condições que só um médico pode investigar.",
    perguntas: ["Este valor tem importância junto com o resto do meu hemograma?"], especialidades: ["Hematologista", "Clínico geral"] },
  { id: "sodio", nome: "Sódio", aliases: ["sodio"], excluirSe: ["fluoreto", "edta", "citrato", "heparina", "urin", "diclofenaco", "levotiroxina"], unidade: "mEq/L",
    oQueMede: "O sódio é um mineral que ajuda a controlar a quantidade de água no corpo e o funcionamento dos nervos e dos músculos.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como desidratação ou pouca ingestão de água, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como uso de diuréticos, excesso de líquido no corpo, vômitos ou diarreia, entre outras condições que só um médico pode investigar.",
    perguntas: ["Algum remédio que eu tomo, como diurético, pode ter mudado este valor?", "Preciso repetir este exame logo?"], especialidades: ["Clínico geral", "Nefrologista"] },
  { id: "potassio", nome: "Potássio", aliases: ["potassio"], excluirSe: ["edta", "urin", "losartana", "diclofenaco", "oxalato"], unidade: "mEq/L",
    oQueMede: "O potássio é um mineral essencial para o coração, os músculos e os nervos. Valores muito altos ou muito baixos precisam de avaliação rápida.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como alterações nos rins, uso de alguns remédios para pressão ou problema na coleta do sangue, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como uso de diuréticos, vômitos ou diarreia, entre outras condições que só um médico pode investigar.",
    perguntas: ["Preciso repetir este exame logo, para confirmar?", "Algum remédio que eu tomo pode mexer no potássio?"], especialidades: ["Clínico geral", "Nefrologista", "Cardiologista"] },
  { id: "pcr", nome: "Proteína C reativa (PCR)", aliases: ["pcr", "proteina c reativa"], excluirSe: ["ultrassens", "ultra sens", "ultra-sens", "tempo real", "polimerase", "rt-pcr"], unidade: "mg/L",
    oQueMede: "A PCR sobe quando há inflamação ou infecção no corpo. Ela não mostra em que lugar está o problema.",
    acima: "Valores acima da faixa podem estar associados a diferentes situações, como infecções, inflamações, lesões ou cirurgia recente, entre outras condições que só um médico pode investigar.",
    abaixo: "Valores abaixo da faixa podem estar associados a diferentes situações, como nenhuma alteração importante: valores baixos costumam ser o esperado, entre outras condições que só um médico pode investigar.",
    perguntas: ["O que pode explicar esta inflamação no meu caso?", "Preciso repetir para ver se o valor está caindo?"], especialidades: ["Clínico geral", "Reumatologista"] }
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
var TELAS = ["tela-inicio", "tela-entrada", "tela-conferencia", "tela-resultado", "tela-vacinas", "tela-resumo-doc", "tela-glossario", "tela-consulta", "tela-urina", "tela-historico"];
var telaDoExame = "tela-entrada";
/* v19: o resultado é dividido em quatro abas */
function mostrarAba(nome, focar) {
  ["resumo", "exames", "perguntas", "medico"].forEach(function (n) {
    var b = document.getElementById("aba-b-" + n), ativa = n === nome;
    b.setAttribute("aria-selected", ativa ? "true" : "false");
    b.tabIndex = ativa ? 0 : -1;
    document.getElementById("aba-" + n).classList.toggle("oculta", !ativa);
    if (ativa && focar) b.focus({ preventScroll: true });
  });
}
function dataCurta(iso) { var p = String(iso || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : ""; }
function resumoDoSalvo(e) {
  var fora = 0;
  e.itens.forEach(function (b) { var c = classificar(ajustarEscala(b)); if (c === "acima" || c === "abaixo") fora++; });
  return e.itens.length + (e.itens.length === 1 ? " exame, " : " exames, ") + (fora ? fora + " fora da faixa" : "nenhum fora da faixa");
}
function renderizarUltimoExame() {
  var area = document.getElementById("ultimo-exame"), e = historicoExames().slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; })[0], p = perfilAtual();
  area.innerHTML = e ? '<button class="ultimo" data-abrir-salvo="' + esc(e.data) + '"><small>Último exame salvo' + (p.nome ? " de " + esc(p.nome) : "") + "</small><strong>" + esc(dataCurta(e.data)) + "</strong><span>" + esc(resumoDoSalvo(e)) + "</span></button>" : "";
}
function abrirExameSalvo(data) {
  var e = historicoExames().filter(function (x) { return x.data === data; })[0];
  if (!e) return;
  ProvedorVoz.parar();
  anotacoesPaciente = ""; urinaMarcada = {}; renderizarUrina();
  ["campo-anotacoes", "campo-laboratorio", "campo-jejum"].forEach(function (c) { document.getElementById(c).value = ""; });
  document.getElementById("campo-data-coleta").value = e.data;
  document.getElementById("campo-retorno").value = e.retorno || "";
  estado.itens = e.itens.map(ajustarEscala);
  mostrarResultado(estado.itens);
}
function mostrarTela(id) {
  TELAS.forEach(function (t) {
    document.getElementById(t).classList.toggle("escondida", t !== id);
  });
  /* v19: menu de baixo. "Exame" volta para onde a pessoa parou */
  if (["tela-entrada", "tela-conferencia", "tela-resultado"].indexOf(id) !== -1) telaDoExame = id;
  var guia = id === "tela-inicio" ? "inicio" : id === "tela-historico" ? "historico" : (id === "tela-glossario" || id === "tela-vacinas" || id === "tela-urina") ? "aprender" : "exame";
  document.querySelectorAll("[data-menu]").forEach(function (b) {
    if (b.getAttribute("data-menu") === guia) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  if (id === "tela-historico") atualizarBotoesExameSalvo();
  if (id === "tela-inicio") renderizarUltimoExame();
  document.body.classList.toggle("tela-interna", id !== "tela-inicio");
  document.body.classList.toggle("modo-consulta", id === "tela-consulta");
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
  glicose: { min: 50, max: 400 },
  /* v16: limites da tabela do PNCQ (Programa Nacional de Controle de
     Qualidade), versão de 02/09/2025, para adultos e crianças */
  sodio: { min: 121, max: 159 },
  potassio: { min: 2.8, max: 6.1 },
  neutrofilos: { min: 600 },
  ureia: { max: 214 },
  creatinina: { max: 7.2 },
  acido_urico: { max: 12 },
  t4_livre: { max: 3.5 }
};
/* Neutrófilos: o limite vale para a contagem (por mm³), nunca para a % */
function valorParaCritico(it) {
  if (it.itemId !== "neutrofilos") return it.valor;
  var u = normalizar(it.unidade);
  if (u.indexOf("%") !== -1) return null;
  return u.indexOf("mil") === 0 ? it.valor * 1000 : it.valor;
}

/* ---------- MEUS REMÉDIOS (v7) ----------
   Lista escrita pela própria pessoa (nome + como toma), salva só neste
   aparelho e incluída no resumo para o médico conferir. O app NÃO
   sugere doses, NÃO confere interações e NÃO substitui bula nenhuma:
   quem confere remédio é o médico e o farmacêutico. */
/* ---------- PERFIS DA FAMÍLIA (v16) ----------
   Cada pessoa tem o próprio histórico e a própria lista de remédios,
   em chaves separadas do aparelho. O perfil principal usa as chaves
   antigas: quem já usava o app não perde nada. */
var CHAVE_ACEITE = "entendaExame_aceite";
var CHAVE_PERFIS = "entendaExame_perfis", CHAVE_PERFIL_ATUAL = "entendaExame_perfilAtual";
function perfis() {
  try {
    var l = JSON.parse(window.localStorage.getItem(CHAVE_PERFIS) || "[]");
    return Array.isArray(l) ? l.filter(function (p) { return p && /^p\d+$/.test(p.id) && typeof p.nome === "string"; }) : [];
  } catch (e) { return []; }
}
function perfilAtual() {
  try {
    var id = window.localStorage.getItem(CHAVE_PERFIL_ATUAL) || "";
    return perfis().filter(function (p) { return p.id === id; })[0] || { id: "", nome: "" };
  } catch (e) { return { id: "", nome: "" }; }
}
function chaveDoPerfil(base) { var p = perfilAtual(); return p.id ? base + "_" + p.id : base; }

var CHAVE_MEDICAMENTOS = "entendaExame_medicamentos";
function medicamentos() {
  try {
    var lista = JSON.parse(window.localStorage.getItem(chaveDoPerfil(CHAVE_MEDICAMENTOS)) || "[]");
    return Array.isArray(lista) ? lista.filter(function (m) { return m && m.nome; }) : [];
  } catch (e) { return []; }
}
function salvarMedicamentos(lista) {
  try { window.localStorage.setItem(chaveDoPerfil(CHAVE_MEDICAMENTOS), JSON.stringify(lista.slice(0, 30))); } catch (e) {}
}
function renderizarMedicamentos() {
  var area = document.getElementById("lista-medicamentos");
  if (!area) return;
  var lista = medicamentos();
  if (!lista.length) { area.innerHTML = '<p class="texto-apoio">Nenhum remédio anotado ainda.</p>'; return; }
  area.innerHTML = lista.map(function (m, i) {
    return '<div class="historico-item"><p><strong>' + esc(m.nome) + "</strong>" +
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
var temParteDeUrina = false;
var SO_NO_SANGUE = ["colesterol_total", "hdl", "ldl", "triglicerideos", "tgo", "tgp", "tsh", "t4_livre", "ferritina", "vitamina_d", "vitamina_b12", "ggt", "hba1c", "plaquetas", "hematocrito", "nao_hdl", "vcm"];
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
  var UNIDADES_LINHA = ["mg/dL", "g/dL", "U/L", "µUI/mL", "μUI/mL", "mUI/L", "mil/mm³", "milhões/mm³", "10^6/μL", "/μL", "/mm³", "%", "fL", "pg", "mm/h", "ng/mL", "pg/mL", "ng/dL", "mEq/L", "mmol/L", "mg/L"];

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

  /* v16: unidades escritas de outro jeito (mm3, mg/dl, /uL) */
  texto = String(texto).replace(/mm3\b/gi, "mm³").replace(/\/\s?(?:µ|u|mc)L\b/gi, "/μL")
    .replace(/\bmg\/dl\b/gi, "mg/dL").replace(/\bg\/dl\b/gi, "g/dL").replace(/\bu\/l\b/gi, "U/L").replace(/\bng\/ml\b/gi, "ng/mL")
    .replace(/\bpg\/ml\b/gi, "pg/mL").replace(/\bng\/dl\b/gi, "ng/dL").replace(/\bmeq\/l\b/gi, "mEq/L").replace(/\bmmol\/l\b/gi, "mmol/L").replace(/\bmg\/l\b/gi, "mg/L").replace(/\bfl\b/gi, "fL");
  /* v16: a parte de URINA sai daqui: nela, "hemácias", "leucócitos" e
     "glicose" têm outro significado e não podem virar exame de sangue */
  var emUrina = false;
  temParteDeUrina = false;
  texto = texto.split(/\n/).map(function (l) {
    var n = normalizar(l);
    if (/^\s*(exame de urina|urina tipo|urina rotina|urina i\b|urina 1\b|eas\b|e\.a\.s|sumario de urina|parcial de urina|urinalise|elementos anormais|urocultura)/.test(n)) { emUrina = true; temParteDeUrina = true; }
    else if (emUrina && (/^\s*(hemograma|eritrograma|leucograma|bioquimica|hormonios|material\s*:?\s*(sangue|soro|plasma))/.test(n) ||
      (n.length < 60 && BIBLIOTECA.some(function (d) { return SO_NO_SANGUE.indexOf(d.id) !== -1 && aliasCasa(d, n); })))) emUrina = false;
    return emUrina ? "" : l;
  }).join("\n");

  /* v17: notas, referências de artigos e explicações do laudo não são
     resultado. Antes, "Arq Bras Cardiol 2017;109:1-76" virava faixa "1 a 76"
     e "acima de 310 mg/dL em adultos..." virava valor de LDL. */
  var NOTA = /\b(arq|bras|cardiol|supl|suppl|jama|circulation|lancet|j clin|clin chem|et al|doi|diretriz|diretrizes|consenso|atualizacao da|sociedade brasileira|referencias? bibliograf|bibliografia)\b|hipercolesterolemia|indicativ|sugestiv|podem? (ser|indicar|sugerir|ocorrer)|^\s*(nota|obs|observac|fonte|comentario)/;
  texto = texto.split(/\n/).map(function (l) { return NOTA.test(normalizar(l)) ? "" : l; }).join("\n");

  var linhasRaw = texto.split(/\n/);
  var linhas = linhasRaw.map(limparLinha);
  var linhasNorm = linhas.map(function (l) { return normalizar(l); });

  function unidadeCombina(def, un) {
    function u(t) { return normalizar(t).replace(/[µμ]/g, "u"); }
    var a = u(def.unidade), b = u(un);
    if (a === b) return true;
    if (def.id === "leucocitos" || def.id === "plaquetas") return b === "/ul" || b === "/mm³";
    if (def.id === "tsh") return b === "mui/l";
    if (def.id === "sodio" || def.id === "potassio") return b === "mmol/l";
    if (def.id === "pcr") return b === "mg/dl";
    return false;
  }

  /* v16: contagem diferencial — a linha traz % e contagem, com duas
     faixas. Cada valor só é comparado com a faixa da MESMA unidade;
     com as duas completas, vale a contagem por mm³. */
  function analisarDiferencial(def, idx) {
    var partes = [linhas[idx]];
    for (var i = idx + 1; i <= Math.min(linhas.length - 1, idx + 5) && !ehNomeDeOutroItem(linhasNorm[i], def); i++) partes.push(linhas[i]);
    var t = partes.join(" "), faixas = [];
    var UN = "(%|/mm³|/μL)?";
    t = t.replace(new RegExp("(" + NUM + ")\\s*" + UN + "\\s*(?:a|à|-|–)\\s*(" + NUM + ")\\s*" + UN, "g"), function (tudo, a, u1, b, u2) {
      var x = parseNumero(a), y = parseNumero(b);
      if (x === null || y === null || x >= y) return tudo;
      faixas.push({ min: x, max: y, un: u2 || u1 || "" });
      return " ; ";
    });
    faixas.forEach(function (f) { f.pct = f.un ? f.un === "%" : f.max <= 100; });
    if (faixas.length === 2 && !faixas[0].un && !faixas[1].un) { faixas[0].pct = faixas[0].max <= faixas[1].max; faixas[1].pct = !faixas[0].pct; }
    var mP = t.match(new RegExp("(" + NUM + ")\\s*%")), mA = t.match(new RegExp("(" + NUM + ")\\s*(?:/mm³|/μL)"));
    var pct = mP ? parseNumero(mP[1]) : null, abs = mA ? parseNumero(mA[1]) : null;
    if (pct === null && abs === null) {
      var soltos = (t.match(new RegExp(NUM, "g")) || []).map(parseNumero);
      if (soltos.length === 1) { if (faixas.length === 1 && !faixas[0].pct) abs = soltos[0]; else if (soltos[0] <= 100) pct = soltos[0]; else abs = soltos[0]; }
      else if (soltos.length === 2 && soltos[0] <= 100) { pct = soltos[0]; abs = soltos[1]; }
    } else if (abs === null) {
      var resto = (t.replace(mP[0], " ").match(new RegExp(NUM, "g")) || []).map(parseNumero);
      if (resto.length === 1) abs = resto[0];
    }
    if (pct !== null && pct > 100) pct = null;
    var fP = null, fA = null;
    faixas.forEach(function (f) { if (f.pct) fP = fP || f; else fA = fA || f; });
    if (abs !== null && fA) return { valor: abs, min: fA.min, max: fA.max, unidadeTxt: "/mm³" };
    if (pct !== null && fP) return { valor: pct, min: fP.min, max: fP.max, unidadeTxt: "%" };
    if (abs !== null) return { valor: abs, min: null, max: null, unidadeTxt: "/mm³" };
    if (pct !== null) return { valor: pct, min: null, max: null, unidadeTxt: "%" };
    return null;
  }

  function analisarCandidato(def, idx) {
    if (def.diferencial) return analisarDiferencial(def, idx);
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
    /* v17: número com a unidade certa na própria linha do nome vale mais
       que um número solto nas linhas seguintes */
    var linhaNome = consumoFaixa ? linhas[idx].replace(consumoFaixa, " ") : linhas[idx];
    var reN = new RegExp("(" + NUM + ")\\s*(milhões/mm³|mil/mm³|mg/dL|g/dL|U/L|µUI/mL|μUI/mL|mUI/L|ng/mL|pg/mL|ng/dL|mEq/L|mmol/L|mg/L|fL|pg|/μL|/mm³|%)", "g"), mn;
    while ((mn = reN.exec(linhaNome)) !== null) {
      if (unidadeCombina(def, mn[2])) { valor = parseNumero(mn[1]); unidadeTxt = mn[2]; break; }
    }
    /* valor: linhas de resultado para a frente... */
    if (valor === null) for (var j = idx + 1; j <= Math.min(linhas.length - 1, idx + 6); j++) {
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
      var reU = new RegExp("(" + NUM + ")\\s*(milhões/mm³|mil/mm³|mg/dL|g/dL|U/L|µUI/mL|μUI/mL|mUI/L|ng/mL|pg/mL|ng/dL|mEq/L|mmol/L|mg/L|fL|pg|/μL|/mm³|%)", "g");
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
    encontrados.push({ itemId: def.id, nome: def.nome, valor: valor,
      unidade: def.diferencial ? melhor.unidadeTxt : (def.id === "pcr" || def.id === "sodio" || def.id === "potassio") && melhor.unidadeTxt ? melhor.unidadeTxt : def.unidade, min: min, max: max });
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

/* ---------- Coerência do colesterol (v17) ----------
   As frações fazem parte do total: nenhuma pode ser maior que ele. Se
   não fecha, há número trocado, e o app pede conferência. */
function incoerenciasColesterol(itens) {
  var v = {}, saida = [];
  itens.forEach(function (it) { if (it.itemId && typeof it.valor === "number" && /^(mg\/dl)?$/.test(normalizar(it.unidade))) v[it.itemId] = it.valor; });
  var total = v.colesterol_total;
  if (total === undefined) return saida;
  ["hdl", "ldl", "nao_hdl"].forEach(function (id) {
    if (v[id] !== undefined && v[id] > total) saida.push({ id: id, texto: itemPorId(id).nome + " (" + fmt(v[id]) + ") está maior que o colesterol total (" + fmt(total) + "), e isso não é possível. Confira os dois no laudo." });
  });
  if (!saida.length && v.hdl !== undefined && v.ldl !== undefined && v.hdl + v.ldl > total * 1.05)
    saida.push({ id: "ldl", texto: "HDL e LDL somados (" + fmt(Math.round((v.hdl + v.ldl) * 10) / 10) + ") passam do colesterol total (" + fmt(total) + "). Confira os três no laudo." });
  return saida;
}

/* ---------- Tela de conferência (obrigatória) ---------- */
var avisoJaVisto = "";
function irParaConferencia(itens, origem) {
  estado.itens = itens;
  var deFoto = origem === "foto";
  document.getElementById("conferencia-foto").classList.toggle("escondida", !deFoto);
  document.getElementById("check-foto").checked = false;
  document.getElementById("aviso-urina").classList.toggle("escondida", !(itens.length && temParteDeUrina && (deFoto || origem === "pdf")));
  avisoJaVisto = "";
  if (origem) itens.forEach(function (it) {
    it.suspeito = (it.max !== null && it.max > 0 && it.valor > 5 * it.max) || (it.min !== null && it.min > 0 && it.valor < it.min / 5);
    if (it.suspeito) it.textoAviso = "Confira a vírgula: este número está muito longe da faixa.";
  });
  if (origem) incoerenciasColesterol(itens).forEach(function (x) {
    itens.forEach(function (it) { if (it.itemId === x.id) { it.suspeito = true; it.textoAviso = x.texto; } });
  });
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
    '<td data-rotulo="Mínimo no laudo"><input data-campo="min" inputmode="decimal" aria-label="Referência mínima de ' + nm + '" value="' + (it.min == null ? "" : fmt(it.min)) + '"></td>' +
    '<td data-rotulo="Máximo no laudo"><input data-campo="max" inputmode="decimal" aria-label="Referência máxima de ' + nm + '" value="' + (it.max == null ? "" : fmt(it.max)) + '"></td>' +
    '<td><button class="btn-remover" title="Remover este item" aria-label="Remover ' + nm + '"><svg class="ic" aria-hidden="true"><use href="#i-fechar"/></svg></button></td>';
  if (it.suspeito) {
    var av = document.createElement("td");
    av.className = "aviso-virgula";
    av.textContent = it.textoAviso;
    tr.appendChild(av);
  }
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
  if (!erro && !document.getElementById("conferencia-foto").classList.contains("escondida") && !document.getElementById("check-foto").checked)
    erro = "Antes de continuar, compare cada número com a foto e marque a caixa de confirmação.";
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
    var vv = valorParaCritico(it);
    if (vv !== null && vc.max !== undefined && vv > vc.max) return "urgencia";
    if (vv !== null && vc.min !== undefined && vv < vc.min) return "urgencia";
  }
  /* v16: nos itens com semRegraDobro o dobro do limite não indica, sozinho, urgência */
  var defAlerta = it.itemId ? itemPorId(it.itemId) : null;
  if (defAlerta && defAlerta.semRegraDobro) return classe === "acima" || classe === "abaixo" ? "atencao" : null;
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
  document.documentElement.classList.toggle("letras-grandes", ativa);
  var btn = document.getElementById("btn-acessibilidade");
  if (btn) {
    btn.setAttribute("aria-pressed", ativa ? "true" : "false");
    btn.setAttribute("aria-label", ativa ? "Letras grandes e contraste: ligado. Toque para desligar" : "Ligar letras grandes e contraste");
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
    var bruto = window.localStorage.getItem(chaveDoPerfil(CHAVE_EXAME_SALVO));
    if (!bruto) return null;
    var obj = JSON.parse(bruto);
    if (!obj || !Array.isArray(obj.itens) || obj.itens.length === 0) return null;
    return obj;
  } catch (e) { return null; }
}
var CHAVE_HISTORICO = "entendaExame_historico";
function historicoExames() {
  try {
    var bruto = window.localStorage.getItem(chaveDoPerfil(CHAVE_HISTORICO));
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
    window.localStorage.setItem(chaveDoPerfil(CHAVE_EXAME_SALVO), JSON.stringify(registro));
    var lista = historicoExames().filter(function (e) { return e.data !== registro.data; });
    lista.push(registro);
    /* v13: do mais novo para o mais antigo, pela data da coleta */
    lista.sort(function (a, b) { return String(a.data) < String(b.data) ? 1 : -1; });
    window.localStorage.setItem(chaveDoPerfil(CHAVE_HISTORICO), JSON.stringify(lista.slice(0, 10)));
    return true;
  } catch (e) { return false; }
}
function apagarDoHistorico(data) {
  try {
    var lista = historicoExames().filter(function (e) { return e.data !== data; });
    window.localStorage.setItem(chaveDoPerfil(CHAVE_HISTORICO), JSON.stringify(lista));
    var legado = exameSalvo();
    if (legado && legado.data === data) apagarExameSalvo();
  } catch (e) {}
}
function renderizarHistorico() {
  var area = document.getElementById("lista-historico");
  if (!area) return;
  var lista = historicoExames();
  var p = perfilAtual();
  document.getElementById("historico-de-quem").textContent = p.nome ? "Exames de " + p.nome + ", guardados só neste aparelho." : "Seus exames, guardados só neste aparelho.";
  document.getElementById("historico-vazio").classList.toggle("escondida", lista.length > 0);
  if (!lista.length) { area.innerHTML = ""; return; }
  area.innerHTML = lista.map(function (e) {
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
    return '<div class="cartao salvo salvo-' + nivel + '"><button class="linha-acao" data-hist-acao="abrir" data-hist-data="' + esc(e.data) + '"><span><strong>' + esc(dataBR) + "</strong><small>" + esc(resumoDoSalvo(e)) + esc(retTxt.replace(" · ↩ ", ". R").replace("Rretorno", "Retorno")) + '</small></span><svg class="ic" aria-hidden="true"><use href="#i-seta"/></svg></button>' +
      '<div class="salvo-acoes">' + (ultimoResultado ? '<button class="botao-link" data-hist-acao="comparar" data-hist-data="' + esc(e.data) + '">Comparar com o exame aberto</button>' : "") +
      '<button class="botao-link" data-hist-acao="apagar" data-hist-data="' + esc(e.data) + '">Apagar</button></div></div>';
  }).join("");
}
function apagarExameSalvo() {
  try { window.localStorage.removeItem(chaveDoPerfil(CHAVE_EXAME_SALVO)); } catch (e) {}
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
  h += "<h2>Perguntas para fazer ao médico</h2>";
  h += '<p class="texto-apoio">Perguntas prontas, montadas a partir deste resultado, para você levar à consulta. Quem responde é o médico: o app só ajuda você a chegar perguntando. Elas também vão no resumo para o médico, na parte "Perguntas para a consulta".</p>';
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
/* v17: o texto do WhatsApp usa os MESMOS dados e a mesma ordem do PDF */
function montarResumoMedicoTexto(itens, especialidades, urgencias) {
  var m = dadosResumoMedico(itens, urgencias), L = [];
  function bloco(t, arr) { L.push("", t.toUpperCase()); arr.forEach(function (x) { L.push("- " + x); }); }
  L.push("RESUMO DE EXAMES LABORATORIAIS", "Preparado pelo paciente para a consulta. Emitido em " + m.emitido + ".", "");
  m.identificacao.forEach(function (c) { if (c.valor !== "não informado") L.push(c.rotulo + ": " + c.valor); });
  L.push("", fraseForaDaFaixa(m).toUpperCase());
  m.fora.forEach(function (l) { L.push("- " + l.nome + ": " + l.resultado + " | " + l.situacao + " (ref. " + l.referencia + ")" + (l.anterior !== "—" ? " | anterior " + l.anterior : "")); });
  m.grupos.forEach(function (g) {
    var resto = g.linhas.filter(function (l) { return !l.fora; });
    if (resto.length) bloco(g.nome, resto.map(function (l) { return l.nome + ": " + l.resultado + (l.referencia !== "—" ? " (ref. " + l.referencia + ")" : "") + (l.situacao === "na faixa" ? "" : " | " + l.situacao) + (l.anterior !== "—" ? " | anterior " + l.anterior : ""); }));
  });
  if (m.alerta) L.push("", m.alerta);
  if (textoUrina(m)) bloco("Urina (marcado pelo paciente)", textoUrina(m));
  bloco("Medicamentos em uso", m.remedios.length ? m.remedios : ["Não informado."]);
  if (m.anotacoes) bloco("Relato do paciente", [m.anotacoes]);
  bloco("Perguntas para a consulta", m.perguntas);
  if (m.retorno) L.push("", "Retorno já marcado pelo médico: " + m.retorno);
  L.push("", NOTA_RESUMO_MEDICO, "Exame na Mão, app idealizado por " + CRIADOR + ".");
  return L.join("\n");
}

/* Último resultado calculado (para ouvir, salvar, comparar e compartilhar) */
var ultimoResultado = null;

/* ---------- APRESENTAÇÃO CLÍNICA PARA O PACIENTE (v18) ----------
   Resultados por área do corpo, com o que cada grupo avalia. */
var AREAS = [
  { nome: "Sangue e defesa", tampa: "#7c5cc4", texto: "Mostra o transporte de oxigênio, as células de defesa e a coagulação.", ids: ["hemoglobina", "hematocrito", "hemacias", "vcm", "hcm", "chcm", "rdw", "leucocitos", "neutrofilos", "linfocitos", "monocitos", "eosinofilos", "basofilos", "plaquetas"] },
  { nome: "Açúcar no sangue", tampa: "#8a949c", texto: "Mostra o açúcar no dia da coleta e a média dos últimos meses.", ids: ["glicose", "hba1c"] },
  { nome: "Colesterol e gorduras", tampa: "#d9a521", texto: "Mostra as gorduras que circulam no sangue. O médico avalia o conjunto, não um número só.", ids: ["colesterol_total", "ldl", "hdl", "nao_hdl", "triglicerideos"] },
  { nome: "Rins e ácido úrico", tampa: "#d9a521", texto: "Mostra como os rins estão filtrando o sangue.", ids: ["creatinina", "ureia", "acido_urico"] },
  { nome: "Fígado", tampa: "#d9a521", texto: "Mostra enzimas que sobem quando o fígado, as vias da bile ou os músculos sofrem alguma agressão.", ids: ["tgo", "tgp", "ggt"] },
  { nome: "Tireoide", tampa: "#d9a521", texto: "Mostra a glândula que regula o ritmo do corpo: energia, peso e coração.", ids: ["tsh", "t4_livre"] },
  { nome: "Ferro e vitaminas", tampa: "#d9a521", texto: "Mostra reservas importantes para o sangue, os ossos e os nervos.", ids: ["ferritina", "vitamina_b12", "vitamina_d"] },
  { nome: "Minerais e inflamação", tampa: "#d9a521", texto: "Mostra o equilíbrio de minerais e sinais de inflamação.", ids: ["sodio", "potassio", "pcr"] }
];
/* Leituras em conjunto: explicam por que o médico olha certos exames
   juntos. Não dão nome de doença nem conduta. "quando" recebe a situação
   de cada exame: "acima", "abaixo", "dentro", "sem-faixa" ou undefined. */
var EM_CONJUNTO = [
  { id: "tireoide-lenta", area: "Tireoide", quando: function (c) { return c.tsh === "acima" && c.t4_livre === "abaixo"; },
    texto: "O TSH está acima e o T4 livre está abaixo da faixa. O T4 é o hormônio que a tireoide produz, e o TSH é o comando que pede mais produção. Quando o hormônio diminui, o comando costuma aumentar. Por isso, o médico lê os dois juntos e avalia se a tireoide está trabalhando menos do que deveria." },
  { id: "tireoide-comando", area: "Tireoide", quando: function (c) { return c.tsh === "acima" && c.t4_livre === "dentro"; },
    texto: "O TSH está acima da faixa, mas o hormônio da tireoide (T4 livre) está dentro dela. O médico costuma decidir se é melhor repetir ou acompanhar, conforme os sintomas e a idade." },
  { id: "tireoide-acelerada", area: "Tireoide", quando: function (c) { return c.tsh === "abaixo" && c.t4_livre === "acima"; },
    texto: "O TSH está abaixo e o T4 livre está acima da faixa. Quando há hormônio demais, o comando costuma diminuir. O médico lê os dois juntos e avalia se a tireoide está acelerada ou se há efeito de algum remédio." },
  { id: "sangue-pequenas", area: "Sangue e defesa", quando: function (c) { return c.hemoglobina === "abaixo" && c.vcm === "abaixo"; },
    texto: "A hemoglobina está abaixo da faixa e as células vermelhas estão menores que o esperado (VCM). Com esse conjunto, o médico costuma verificar o estoque de ferro e procurar a causa." },
  { id: "sangue-grandes", area: "Sangue e defesa", quando: function (c) { return c.hemoglobina === "abaixo" && c.vcm === "acima"; },
    texto: "A hemoglobina está abaixo da faixa e as células vermelhas estão maiores que o esperado (VCM). Com esse conjunto, o médico costuma verificar vitamina B12, folato e o uso de remédios." },
  { id: "sangue-varias", area: "Sangue e defesa", quando: function (c) { return [c.hemoglobina, c.leucocitos, c.plaquetas].filter(function (x) { return x === "abaixo"; }).length >= 2; },
    texto: "Mais de um tipo de célula do sangue está abaixo da faixa ao mesmo tempo. Esse conjunto merece avaliação médica sem demora, mesmo que cada valor pareça pouco alterado." },
  { id: "sangue-hemacias", area: "Sangue e defesa", quando: function (c) { return c.hemacias === "abaixo" && c.hemoglobina === "dentro" && c.hematocrito === "dentro"; },
    texto: "As hemácias estão abaixo da faixa, mas a hemoglobina e o hematócrito, que também avaliam o transporte de oxigênio, estão dentro dela. O médico considera os três juntos." },
  { id: "ferro", area: "Ferro e vitaminas", quando: function (c) { return c.hemoglobina === "abaixo" && c.ferritina === "abaixo"; },
    texto: "A ferritina, que mostra o estoque de ferro, e a hemoglobina estão abaixo da faixa. O médico costuma investigar por que o ferro está faltando." },
  { id: "acucar-dois", area: "Açúcar no sangue", quando: function (c) { return c.glicose === "acima" && c.hba1c === "acima"; },
    texto: "A glicose do dia e a média dos últimos meses (hemoglobina glicada) estão acima da faixa. Como as duas apontam na mesma direção, vale marcar a consulta e levar este resultado." },
  { id: "acucar-dia", area: "Açúcar no sangue", quando: function (c) { return c.glicose === "acima" && c.hba1c === "dentro"; },
    texto: "A glicose do dia está acima da faixa, mas a média dos últimos meses está dentro dela. Jejum incompleto, estresse ou remédios podem interferir. O médico avalia se é preciso repetir." },
  { id: "gorduras", area: "Colesterol e gorduras", quando: function (c) { return c.triglicerideos === "acima" && c.hdl === "abaixo"; },
    texto: "Os triglicerídeos estão acima e o HDL está abaixo da faixa. Os dois costumam mudar juntos conforme alimentação, peso, atividade física e açúcar no sangue." },
  { id: "rins", area: "Rins e ácido úrico", quando: function (c) { return c.creatinina === "acima" && c.ureia === "acima"; },
    texto: "A creatinina e a ureia estão acima da faixa. As duas são eliminadas pelos rins, por isso o médico avalia a hidratação, os remédios em uso e o funcionamento dos rins." },
  { id: "figado", area: "Fígado", quando: function (c) { return [c.tgo, c.tgp, c.ggt].filter(function (x) { return x === "acima"; }).length >= 2; },
    texto: "Mais de um exame ligado ao fígado está acima da faixa. Remédios, álcool, gordura no fígado e alterações na bile são causas que o médico costuma verificar. Conte tudo o que você toma, inclusive chás e suplementos." }
];
function leiturasEmConjunto(itens) {
  var c = {};
  itens.forEach(function (it) { if (it.itemId && !c[it.itemId]) c[it.itemId] = classificar(it); });
  return EM_CONJUNTO.filter(function (e) { return e.quando(c); });
}
/* Quanto passou do limite: só conta de subtração, em palavras simples */
function distanciaDaFaixa(it) {
  var c = classificar(it), lim = c === "acima" ? it.max : c === "abaixo" ? it.min : null;
  if (lim === null) return "";
  var dif = Math.abs(it.valor - lim), casas = Math.max(String(it.valor).split(".")[1] ? String(it.valor).split(".")[1].length : 0, String(lim).split(".")[1] ? String(lim).split(".")[1].length : 0);
  return fmt(Number(dif.toFixed(Math.min(3, casas)))) + (it.unidade ? " " + it.unidade : "") + (c === "acima" ? " acima do limite de " : " abaixo do mínimo de ") + fmt(lim);
}
function renderizarAreas(cartoes, itens, lista) {
  var conj = leiturasEmConjunto(itens), usados = [];
  var areas = AREAS.map(function (a) {
    var meus = [];
    a.ids.forEach(function (id) { cartoes.forEach(function (c) { if (c.it.itemId === id) { meus.push(c); usados.push(c); } }); });
    return { nome: a.nome, tampa: a.tampa, texto: a.texto, cartoes: meus };
  });
  areas.push({ nome: "Outros exames", texto: "Itens que o app ainda não explica. Leve o laudo ao médico.", cartoes: cartoes.filter(function (c) { return usados.indexOf(c) === -1; }) });
  areas = areas.filter(function (a) { return a.cartoes.length; });
  areas.forEach(function (a, i) { a.i = i; a.pior = Math.min.apply(null, a.cartoes.map(function (c) { return c.ordem; })); });
  areas.sort(function (x, y) { return x.pior - y.pior || x.i - y.i; });
  /* v19: cada área leva o tubo de coleta com a cor de tampa usual do exame */
  function tubo(a) { return '<svg class="tubo" style="--tampa:' + (a.tampa || "#8a949c") + '" aria-hidden="true"><use href="#i-tubo"/></svg>'; }
  var resumo = document.getElementById("resumo-areas");
  resumo.innerHTML = "";
  areas.forEach(function (a) {
    var fora = a.cartoes.filter(function (c) { return c.ordem < 2; }).length, sem = a.cartoes.filter(function (c) { return c.ordem === 2 || classificar(c.it) === "sem-faixa"; }).length;
    var sec = document.createElement("section");
    sec.className = "area-clinica";
    var selo = '<span class="area-selo ' + (fora ? "area-fora" : sem ? "area-sem" : "area-ok") + '">' + (fora ? fora + (fora === 1 ? " fora" : " fora") : sem ? "incompleta" : "na faixa") + "</span>";
    var bt = document.createElement("button");
    bt.className = "linha-acao";
    bt.innerHTML = tubo(a) + "<span><strong>" + esc(a.nome) + "</strong><small>" + esc(a.cartoes.slice(0, 3).map(function (c) { return c.it.nome; }).join(", ") + (a.cartoes.length > 3 ? " e mais " + (a.cartoes.length - 3) : "")) + "</small></span>" + selo + '<svg class="ic" aria-hidden="true"><use href="#i-seta"/></svg>';
    bt.addEventListener("click", function () {
      mostrarAba("exames");
      sec.scrollIntoView({ block: "start" });
      var t = sec.querySelector("h3"); t.tabIndex = -1; t.focus({ preventScroll: true });
    });
    resumo.appendChild(bt);
    sec.innerHTML = '<div class="area-topo">' + tubo(a) + '<h3>' + esc(a.nome) + '</h3><span class="area-selo ' + (fora ? "area-fora" : sem ? "area-sem" : "area-ok") + '">' +
      (fora ? fora + " de " + a.cartoes.length + (fora === 1 ? " merece atenção" : " merecem atenção") : sem ? "sem comparação completa" : "na faixa do laudo") + "</span></div>" +
      '<p class="area-texto">' + esc(a.texto) + "</p>" +
      conj.filter(function (e) { return e.area === a.nome; }).map(function (e) { return '<div class="em-conjunto"><p><strong>Lendo em conjunto</strong></p><p>' + esc(e.texto) + "</p></div>"; }).join("");
    a.cartoes.sort(function (x, y) { return x.ordem - y.ordem; }).forEach(function (c) {
      if (c.ordem !== 3) { sec.appendChild(c.el); return; }
      /* dentro da faixa: uma linha só, que abre com um toque */
      var d = document.createElement("details");
      d.className = "linha-ok";
      d.innerHTML = '<summary><span class="lo-nome">' + esc(c.it.nome) + '</span><span class="lo-valor">' + esc(fmt(c.it.valor) + (c.it.unidade ? " " + c.it.unidade : "")) + '</span><span class="lo-sit">✓ na faixa</span></summary>';
      d.appendChild(c.el);
      sec.appendChild(d);
      var dentro = c.el.querySelector(".detalhe-item");
      if (dentro) dentro.open = true;
    });
    lista.appendChild(sec);
  });
}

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
    "";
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

    var html = '<h4><span class="nome-item">' + esc(it.nome) + "</span>" + selo + etq + "</h4>" +
      '<p class="valor-linha"><strong>' + fmt(it.valor) + (it.unidade ? " " + esc(it.unidade) : "") + "</strong></p>" +
      (distanciaDaFaixa(it) ? '<p class="distancia">' + esc(distanciaDaFaixa(it)) + "</p>" : "") +
      '<p class="texto-apoio">' + esc(faixaTxt) + "</p>" + htmlRegua(it);
    html += '<details class="detalhe-item"' + (nivel === "urgencia" ? " open" : "") + "><summary>O que é e o que pode significar</summary>";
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
      if (linhaTFGe) html += '<p class="tfge-linha">' + esc(linhaTFGe) + "</p>";
    }
    html += "</details>";
    var div = document.createElement("div");
    div.className = "item-resultado" + (nivel === "urgencia" ? " item-urgencia" : nivel === "atencao" ? " item-atencao" : "");
    div.innerHTML = html;
    var btnOuvir = document.createElement("button");
    btnOuvir.className = "botao-secundario btn-ouvir-item";
    btnOuvir.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-som"/></svg>Ouvir este item';
    btnOuvir.addEventListener("click", function () { falarTexto(textoItemFalado(it)); });
    div.querySelector(".detalhe-item").appendChild(btnOuvir);
    /* v13: o que precisa de atenção vem primeiro na lista */
    cartoes.push({ it: it, ordem: nivel === "urgencia" ? 0 : nivel === "atencao" ? 1 : classe === "sem-faixa" ? 2 : 3, el: div });
  });
  renderizarAreas(cartoes, itens, lista);
  var idResumo = [valorCampo("campo-nome-paciente"), dadosPessoa().idade ? dadosPessoa().idade + " anos" : "", itens.length + (itens.length === 1 ? " exame conferido" : " exames conferidos")].filter(Boolean);
  document.getElementById("id-resultado").textContent = idResumo.join(" · ");
  var nDentro = itens.filter(function (it) { return classificar(it) === "dentro"; }).length;
  var nFora = itens.filter(function (it) { var c = classificar(it); return c === "acima" || c === "abaixo"; }).length;
  document.getElementById("placar-resultado").innerHTML =
    '<span class="placar placar-fora"><strong>' + nFora + "</strong> fora da faixa</span>" +
    '<span class="placar placar-dentro"><strong>' + nDentro + "</strong> dentro da faixa</span>" +
    (semComparacao.length ? '<span class="placar"><strong>' + semComparacao.length + "</strong> sem faixa</span>" : "");

  if (urgencias.length) {
    var nomesU = urgencias.map(function (i) { return i.nome; }).join(", ");
    areaAlertas.innerHTML += '<div class="alerta alerta-urgencia"><h2>Procure atendimento médico hoje</h2>' +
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
  document.getElementById("cartao-estado").className = "cartao estado estado-" + nivelSem;
  document.getElementById("status-salvar").textContent = "";
  mostrarAba("resumo");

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
  leiturasEmConjunto(ultimoResultado.itens).forEach(function (e) { partes.push("Lendo em conjunto: " + e.texto); });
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
  }
  document.getElementById("btn-comparar-demo").classList.toggle("escondida", !ultimoResultado);
}

var VERSAO_APP = "19";
var CRIADOR = "Raimundo Pereira Moreira Chaves Júnior";
/* ---------- RESUMO PARA O MÉDICO (v14, 2027-01-02) ----------
   Um só conjunto de dados alimenta a tela, a impressão e o PDF.
   Ordem de leitura de consulta: identificação, alterados, tabela por
   grupo (com o resultado anterior), remédios, relato e perguntas.
   Só dados: nenhuma hipótese diagnóstica e nenhuma conduta. */
var GRUPOS_CLINICOS = [
  { nome: "Hemograma", ids: ["hemoglobina", "hematocrito", "hemacias", "vcm", "hcm", "chcm", "rdw", "leucocitos", "neutrofilos", "linfocitos", "monocitos", "eosinofilos", "basofilos", "plaquetas"] },
  { nome: "Glicemia", ids: ["glicose", "hba1c"] },
  { nome: "Perfil lipídico", ids: ["colesterol_total", "hdl", "ldl", "nao_hdl", "triglicerideos"] },
  { nome: "Eletrólitos e inflamação", ids: ["sodio", "potassio", "pcr"] },
  { nome: "Função renal e ácido úrico", ids: ["creatinina", "ureia", "acido_urico"] },
  { nome: "Fígado", ids: ["tgo", "tgp", "ggt"] },
  { nome: "Tireoide", ids: ["tsh", "t4_livre"] },
  { nome: "Ferro e vitaminas", ids: ["ferritina", "vitamina_b12", "vitamina_d"] }
];
var NOTA_RESUMO_MEDICO = "Valores lidos do laudo ou digitados e conferidos pelo paciente; confirme no laudo original. Situação calculada só pela faixa de referência impressa no laudo. Gerado por ferramenta informativa com inteligência artificial; não é laudo nem diagnóstico.";
function valorCampo(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
function faixaCurta(it) {
  return (it.min === null && it.max === null) ? "não informada"
    : it.min === null ? "até " + fmt(it.max) : it.max === null ? "a partir de " + fmt(it.min) : fmt(it.min) + " a " + fmt(it.max);
}
/* Resultado anterior: o exame salvo mais recente ANTES desta coleta,
   e só quando a unidade é a mesma. */
function resultadoAnterior(it, dataAtual) {
  var achado = null;
  historicoExames().forEach(function (e) {
    if (!(String(e.data) < dataAtual) || (achado && String(e.data) <= achado.data)) return;
    e.itens.forEach(function (bruto) {
      var a = ajustarEscala(bruto);
      var mesmo = it.itemId ? a.itemId === it.itemId : normalizar(a.nome) === normalizar(it.nome);
      if (mesmo && typeof a.valor === "number" && normalizar(a.unidade) === normalizar(it.unidade)) achado = { valor: a.valor, data: String(e.data) };
    });
  });
  return achado;
}
function dadosResumoMedico(itens, urgencias) {
  var d = dadosPessoa(), imc = calcularIMC(), coleta = valorCampo("campo-data-coleta");
  var id = [];
  function campo(rotulo, valor) { id.push({ rotulo: rotulo, valor: valor || "não informado" }); }
  campo("Paciente", valorCampo("campo-nome-paciente"));
  campo("Idade", d.idade ? d.idade + " anos" : "");
  campo("Sexo", d.sexo === "F" ? "feminino" : d.sexo === "M" ? "masculino" : "");
  campo("Coleta", coleta ? dataBR(coleta) : "");
  campo("Laboratório", valorCampo("campo-laboratorio"));
  campo("Jejum", valorCampo("campo-jejum"));
  if (d.peso || d.altura) campo("Peso e altura", (d.peso ? d.peso.replace(".", ",") + " kg" : "peso não informado") + " / " + (d.altura ? d.altura + " cm" : "altura não informada"));
  if (imc !== null) campo("IMC", fmt(imc) + " kg/m²");
  var temAnterior = false;
  function linha(it) {
    var c = classificar(it), ant = resultadoAnterior(it, coleta || hojeLocal());
    if (ant) temAnterior = true;
    return { nome: it.nome, resultado: fmt(it.valor) + (it.unidade ? " " + it.unidade : ""), referencia: faixaCurta(it),
      situacao: c === "acima" ? "ACIMA" : c === "abaixo" ? "ABAIXO" : c === "dentro" ? "na faixa" : "sem faixa",
      fora: c === "acima" || c === "abaixo", anterior: ant ? fmt(ant.valor) + " (" + dataBR(ant.data) + ")" : "—" };
  }
  var usados = [], grupos = [];
  GRUPOS_CLINICOS.forEach(function (g) {
    var ls = [];
    g.ids.forEach(function (gid) {
      itens.forEach(function (it, i) {
        if (it.itemId !== gid) return;
        usados.push(i); ls.push(linha(it));
        if (gid === "creatinina") {
          var t = calcularTFGe(it.valor, d.sexo, d.idade);
          if (t !== null && normalizar(it.unidade) === "mg/dl") ls.push({ nome: "TFG estimada (CKD-EPI 2021)", resultado: t + " mL/min/1,73 m²", referencia: "—", situacao: "calculada", fora: false, anterior: "—" });
        }
      });
    });
    if (ls.length) grupos.push({ nome: g.nome, linhas: ls });
  });
  var outros = itens.filter(function (_, i) { return usados.indexOf(i) === -1; });
  if (outros.length) grupos.push({ nome: "Outros exames", linhas: outros.map(linha) });
  var fora = [];
  grupos.forEach(function (g) { g.linhas.forEach(function (l) { if (l.fora) fora.push(l); }); });
  var sem = itens.filter(function (it) { return classificar(it) === "sem-faixa"; }).length;
  var perguntas = [];
  if (fora.length) {
    var nomes = fora.map(function (l) { return l.nome; }).join(", ");
    perguntas.push("O que pode explicar os valores fora da faixa (" + nomes + ")?");
    perguntas.push("Preciso repetir algum destes exames ou fazer outro? Em quanto tempo?");
  } else perguntas.push("Quando devo repetir estes exames?");
  if (medicamentos().length) perguntas.push("Algum remédio que eu tomo pode ter alterado estes resultados?");
  var ret = valorCampo("campo-retorno");
  return {
    identificacao: id, grupos: grupos, fora: fora, total: itens.length, semFaixa: sem, temAnterior: temAnterior,
    alerta: urgencias.length ? "O app orientou o paciente a procurar atendimento no mesmo dia por: " + urgencias.map(function (i) { return i.nome; }).join(", ") +
      ". É uma regra automática (valor crítico predefinido, acima de 2 vezes o limite máximo ou abaixo da metade do mínimo), não uma avaliação clínica." : "",
    remedios: medicamentos().map(function (m) { return m.nome + (m.obs ? " — " + m.obs : ""); }),
    urina: achadosUrina("alterado").map(function (u) { return u.nome; }), urinaNormal: achadosUrina("normal").map(function (u) { return u.nome; }),
    anotacoes: anotacoesPaciente, perguntas: perguntas, retorno: ret ? dataBR(ret) : "", emitido: dataBR(hojeLocal())
  };
}
function textoUrina(m) {
  var l = [];
  if (m.urina.length) l.push("Presente ou alterado: " + m.urina.join(", ") + ".");
  if (m.urinaNormal.length) l.push("Ausente ou normal: " + m.urinaNormal.join(", ") + ".");
  return l.length ? l : null;
}
function fraseForaDaFaixa(m) {
  var t = m.fora.length ? m.fora.length + " de " + m.total + " resultados fora da faixa do laudo"
    : m.semFaixa === m.total ? "Nenhum resultado tinha faixa de referência para comparar" : "Nenhum resultado fora da faixa do laudo";
  if (m.semFaixa && m.semFaixa !== m.total) t += " (" + m.semFaixa + " sem faixa para comparar)";
  return t;
}
function montarResumoImpressao(itens, especialidades, urgencias) {
  var m = dadosResumoMedico(itens, urgencias);
  function lista(t, arr) { return "<h2>" + esc(t) + "</h2><ul>" + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  var nCol = m.temAnterior ? 5 : 4;
  document.getElementById("resumo-impressao").innerHTML = '<div class="resumo-medico"><h1>Resumo de exames laboratoriais</h1>' +
    '<p class="texto-apoio">Preparado pelo paciente para a consulta · emitido em ' + esc(m.emitido) + "</p>" +
    '<dl class="rm-id">' + m.identificacao.map(function (c) { return "<div><dt>" + esc(c.rotulo) + "</dt><dd>" + esc(c.valor) + "</dd></div>"; }).join("") + "</dl>" +
    '<div class="rm-alterados"><p><strong>' + esc(fraseForaDaFaixa(m)) + "</strong></p>" +
      (m.fora.length ? "<ul>" + m.fora.map(function (l) { return "<li><strong>" + esc(l.nome) + ": " + esc(l.resultado) + "</strong> — " + l.situacao + " (ref. " + esc(l.referencia) + ")</li>"; }).join("") + "</ul>" : "") + "</div>" +
    "<h2>Resultados</h2><div class=\"tabela-rolagem\"><table><thead><tr><th>Exame</th><th>Resultado</th><th>Ref. do laudo</th><th>Situação</th>" + (m.temAnterior ? "<th>Anterior</th>" : "") + "</tr></thead><tbody>" +
    m.grupos.map(function (g) {
      return '<tr class="rm-grupo"><th colspan="' + nCol + '">' + esc(g.nome) + "</th></tr>" + g.linhas.map(function (l) {
        return "<tr" + (l.fora ? ' class="fora"' : "") + "><td>" + esc(l.nome) + "</td><td>" + esc(l.resultado) + "</td><td>" + esc(l.referencia) + "</td><td>" + esc(l.situacao) + "</td>" + (m.temAnterior ? "<td>" + esc(l.anterior) + "</td>" : "") + "</tr>";
      }).join("");
    }).join("") + "</tbody></table></div>" +
    (m.alerta ? '<p class="rm-alerta">' + esc(m.alerta) + "</p>" : "") +
    (textoUrina(m) ? lista("Urina (marcado pelo paciente a partir do laudo)", textoUrina(m)) : "") +
    lista("Medicamentos em uso (informados pelo paciente)", m.remedios.length ? m.remedios : ["Não informado."]) +
    lista("Relato do paciente", [m.anotacoes || "Não informado."]) +
    lista("Perguntas para a consulta", m.perguntas) +
    (m.retorno ? "<p><strong>Retorno já marcado pelo médico:</strong> " + esc(m.retorno) + "</p>" : "") +
    '<p class="texto-apoio">' + esc(NOTA_RESUMO_MEDICO) + '</p><p class="texto-apoio">Exame na Mão · app idealizado por <strong>' + esc(CRIADOR) + "</strong></p></div>";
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

/* Monta as páginas do PDF clínico (v14). Cada página é uma lista de
   operações: texto {bytes, fonte, tamanho, x, y, cor} ou retângulo
   {ret: [x, y, largura, altura], cor}. Alterado nunca depende só da
   cor: vem em negrito e com a palavra ACIMA ou ABAIXO. */
function pdfMontarPaginas(m) {
  var LARG = 595.28, MG = 42, UTIL = LARG - 2 * MG, TOPO = 800, FUNDO = 66;
  var PRETO = "0.1 0.13 0.16", CINZA = "0.36 0.42 0.47", VERDE = "0.08 0.33 0.18", VERMELHO = "0.68 0.08 0.08";
  var paginas = [], ops = [], y = TOPO;
  function novaPagina() { paginas.push(ops); ops = []; y = TOPO; }
  function garantir(h) { if (y - h < FUNDO && ops.length) { novaPagina(); return true; } return false; }
  function ret(x, yy, w, h, cor) { ops.push({ ret: [x, yy, w, h], cor: cor }); }
  function escrever(bytes, x, yy, tam, neg, cor) { ops.push({ bytes: bytes, fonte: neg ? "F2" : "F1", tamanho: tam, x: x, y: yy, cor: cor || PRETO }); }
  function quebrar(t, tam, neg, w) {
    var saida = [];
    String(t == null ? "" : t).split("\n").forEach(function (parte) {
      pdfQuebrarBytes(pdfCodificarTexto(parte), tam, neg, w).forEach(function (l) {
        /* palavra maior que a coluna: corta em pedaços que cabem */
        while (pdfLarguraBytes(l, tam, neg) > w && l.length > 1) {
          var n = l.length - 1;
          while (n > 1 && pdfLarguraBytes(l.slice(0, n), tam, neg) > w) n--;
          saida.push(l.slice(0, n)); l = l.slice(n);
        }
        saida.push(l);
      });
    });
    return saida;
  }
  function paragrafo(t, op) {
    op = op || {};
    var tam = op.tam || 9.5, alt = tam * 1.38, rec = op.recuo || 0;
    quebrar(t, tam, op.neg, UTIL - rec - (op.margem || 0)).forEach(function (l, i) {
      garantir(alt);
      if (op.marca && i === 0) escrever(pdfCodificarTexto("•"), MG + rec - 9, y - tam, tam, false, CINZA);
      escrever(l, MG + rec, y - tam, tam, op.neg, op.cor);
      y -= alt;
    });
  }
  function secao(t) { y -= 9; garantir(40); paragrafo(t, { tam: 11, neg: true, cor: VERDE }); y -= 2; }

  /* Cabeçalho */
  paragrafo("Resumo de exames laboratoriais", { tam: 17, neg: true, cor: VERDE });
  paragrafo("Preparado pelo paciente para a consulta · emitido em " + m.emitido, { tam: 9, cor: CINZA });
  y -= 5; ret(MG, y, UTIL, 1, VERDE); y -= 8;

  /* Identificação: quatro colunas */
  var wc = UTIL / 4;
  for (var i = 0; i < m.identificacao.length; i += 4) {
    var cel = m.identificacao.slice(i, i + 4), maior = 1;
    var partes = cel.map(function (c) { var q = quebrar(c.valor, 9.5, true, wc - 8); maior = Math.max(maior, q.length); return q; });
    cel.forEach(function (c, k) {
      escrever(pdfCodificarTexto(c.rotulo), MG + k * wc, y - 8, 8, false, CINZA);
      partes[k].forEach(function (l, n) { escrever(l, MG + k * wc, y - 20 - n * 12, 9.5, true); });
    });
    y -= 14 + maior * 12 + 4;
  }

  /* Alterados, em destaque */
  y -= 4;
  var linhasDest = [];
  m.fora.forEach(function (l) {
    quebrar(l.nome + ": " + l.resultado + " — " + l.situacao + " (ref. " + l.referencia + ")", 10, true, UTIL - 24).forEach(function (b) { linhasDest.push(b); });
  });
  var emCaixa = linhasDest.length <= 14, hCaixa = 24 + linhasDest.length * 14 + (linhasDest.length ? 4 : 0);
  if (!emCaixa) hCaixa = 24;
  garantir(hCaixa);
  ret(MG, y - hCaixa, UTIL, hCaixa, m.fora.length ? "0.99 0.94 0.93" : "0.94 0.96 0.95");
  escrever(pdfCodificarTexto(fraseForaDaFaixa(m)), MG + 12, y - 16, 10.5, true, PRETO);
  if (emCaixa) linhasDest.forEach(function (b, n) { escrever(b, MG + 12, y - 33 - n * 14, 10, true, VERMELHO); });
  y -= hCaixa + 4;

  /* Tabela por grupo */
  secao("Resultados");
  var cols = m.temAnterior
    ? [["Exame", "nome", 152], ["Resultado", "resultado", 112], ["Ref. do laudo", "referencia", 84], ["Situação", "situacao", 58], ["Anterior", "anterior", UTIL - 406]]
    : [["Exame", "nome", 180], ["Resultado", "resultado", 135], ["Ref. do laudo", "referencia", 110], ["Situação", "situacao", UTIL - 425]];
  function cabecalho() {
    ret(MG, y - 17, UTIL, 17, VERDE);
    var x = MG;
    cols.forEach(function (c) { escrever(pdfCodificarTexto(c[0]), x + 6, y - 12, 8.5, true, "1 1 1"); x += c[2]; });
    y -= 17;
  }
  function linhaGrupo(nome) { ret(MG, y - 15, UTIL, 15, "0.9 0.94 0.92"); escrever(pdfCodificarTexto(nome), MG + 6, y - 11, 8.5, true, VERDE); y -= 15; }
  cabecalho();
  m.grupos.forEach(function (g) {
    if (garantir(48)) cabecalho(); /* grupo nunca fica sozinho no fim da página */
    linhaGrupo(g.nome);
    g.linhas.forEach(function (l) {
      var maiorL = 1;
      var textos = cols.map(function (c) { var q = quebrar(l[c[1]], 9.5, l.fora, c[2] - 9); maiorL = Math.max(maiorL, q.length); return q; });
      var h = 5 + maiorL * 11.5;
      if (garantir(h)) { cabecalho(); linhaGrupo(g.nome + " (continuação)"); }
      var x = MG;
      textos.forEach(function (q, k) {
        q.forEach(function (b, n) { escrever(b, x + 6, y - 11.5 - n * 11.5, 9.5, l.fora, l.fora ? VERMELHO : PRETO); });
        x += cols[k][2];
      });
      y -= h; ret(MG, y, UTIL, 0.5, "0.82 0.86 0.87");
    });
  });
  if (m.alerta) { y -= 7; paragrafo(m.alerta, { tam: 8.5, cor: PRETO }); }

  if (textoUrina(m)) {
    secao("Urina (marcado pelo paciente a partir do laudo)");
    textoUrina(m).forEach(function (t) { paragrafo(t, { recuo: 10, marca: true }); });
  }
  secao("Medicamentos em uso (informados pelo paciente)");
  (m.remedios.length ? m.remedios : ["Não informado."]).forEach(function (t) { paragrafo(t, { recuo: 10, marca: m.remedios.length > 0 }); });
  secao("Relato do paciente");
  paragrafo(m.anotacoes || "Não informado.", { recuo: 10 });
  secao("Perguntas para a consulta");
  m.perguntas.forEach(function (t) { paragrafo(t, { recuo: 10, marca: true }); });
  if (m.retorno) { y -= 5; paragrafo("Retorno já marcado pelo médico: " + m.retorno, { neg: true }); }

  /* Espaço para o médico, só se couber sem abrir outra página */
  if (y - 92 > FUNDO) {
    secao("Anotações do médico");
    for (var a = 0; a < 3; a++) { y -= 19; ret(MG, y, UTIL, 0.5, "0.65 0.7 0.72"); }
  }
  novaPagina();

  paginas.forEach(function (pg, n) {
    ops = pg;
    quebrar(NOTA_RESUMO_MEDICO, 7.5, false, UTIL).forEach(function (l, k) { escrever(l, MG, 48 - k * 9.5, 7.5, false, CINZA); });
    var b = pdfCodificarTexto("Exame na Mão · Página " + (n + 1) + " de " + paginas.length);
    escrever(b, LARG - MG - pdfLarguraBytes(b, 7.5, false), 18, 7.5, false, CINZA);
    escrever(pdfCodificarTexto("App idealizado por " + CRIADOR), MG, 18, 7.5, true, VERDE);
  });
  return paginas;
}

/* Gera os bytes do PDF completo (cabeçalho, objetos, xref) do resumo. */
function gerarBytesPDF(modelo) {
  var paginas = pdfMontarPaginas(modelo);
  var objetos = [];
  objetos[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  var filhos = paginas.map(function (_, i) { return (5 + 2 * i) + " 0 R"; }).join(" ");
  objetos[2] = "<< /Type /Pages /Kids [" + filhos + "] /Count " + paginas.length + " >>";
  objetos[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objetos[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  paginas.forEach(function (pg, i) {
    var numPagina = 5 + 2 * i, numFluxo = 6 + 2 * i;
    var fluxo = pg.map(function (op) {
      if (op.ret) return op.cor + " rg " + op.ret.map(function (v) { return Math.round(v * 100) / 100; }).join(" ") + " re f";
      return "BT /" + op.fonte + " " + op.tamanho + " Tf " + op.cor + " rg 1 0 0 1 " +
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
  var bytes = gerarBytesPDF(dadosResumoMedico(ultimoResultado.itens, ultimoResultado.urgencias));
  var blob = new Blob([bytes], { type: "application/pdf" });
  var nome = "resumo-exame-" + (valorCampo("campo-data-coleta") || hojeLocal()) + ".pdf";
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
    /* v17: versão nova instalada com o app aberto — na tela de início,
       recarrega sozinho; no meio de um exame, só avisa, para não perder nada */
    var jaTinha = !!navigator.serviceWorker.controller, feito = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!jaTinha || feito) return;
      feito = true;
      var inicio = document.getElementById("tela-inicio");
      if (inicio && !inicio.classList.contains("escondida")) { window.location.reload(); return; }
      var faixa = document.getElementById("aviso-versao");
      if (faixa) faixa.classList.remove("escondida");
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) reg.update().catch(function () {});
      });
    }).catch(function () { /* segue sem PWA */ });
  });
}

/* ---------- LER FOTO DO LAUDO (v16) ----------
   Reconhecimento de texto (Tesseract.js, licença Apache 2.0) rodando NO
   APARELHO. Os arquivos do leitor ficam em vendor/ e só são baixados do
   próprio site na primeira foto; a imagem nunca é enviada. */
var urlFoto = null, vezFoto = 0, leitorFoto = null;
function mostrarTextoProgresso(texto, pct) {
  document.getElementById("progresso-leitura").classList.remove("escondida");
  document.getElementById("progresso-texto").textContent = texto;
  document.getElementById("progresso-barra").value = Math.round(pct);
}
function encerrarLeitorFoto() {
  var l = leitorFoto;
  leitorFoto = null;
  if (l) { try { l.terminate(); } catch (e) {} }
}
function carregarLeitor() {
  if (window.Tesseract) return Promise.resolve();
  return new Promise(function (ok, falha) {
    var sc = document.createElement("script");
    sc.src = "vendor/ocr-tesseract.min.js";
    sc.onload = ok;
    sc.onerror = function () { sc.remove(); falha(new Error("leitor")); };
    document.head.appendChild(sc);
  });
}
function temSIMD() {
  try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; }
}
function prepararFoto(url) {
  return new Promise(function (ok, falha) {
    var img = new Image();
    img.onload = function () {
      var maior = Math.max(img.naturalWidth, img.naturalHeight);
      var k = maior > 2600 ? 2600 / maior : maior < 1800 ? Math.min(2, 1800 / maior) : 1;
      var c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      var x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      try {
        var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
        for (var i = 0; i < p.length; i += 4) { var g = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11; p[i] = p[i + 1] = p[i + 2] = g; }
        x.putImageData(d, 0, 0);
      } catch (e) {}
      ok(c);
    };
    img.onerror = function () { falha(new Error("imagem")); };
    img.src = url;
  });
}
/* Acerta só os símbolos que o leitor costuma trocar nas UNIDADES e os
   espaços entre colunas. Nenhum número é alterado. */
function corrigirTextoFoto(t) {
  return String(t).replace(/[ \t]+/g, " ")
    .replace(/\/ ?i?mm(?![a-z])[^\sA-Za-z0-9]*|\/ ?mmm[^\sA-Za-z0-9]*/gi, "/mm³")
    .replace(/\bm[go0q]\/d[lI1]\b/gi, "mg/dL").replace(/\bmE[gq9]\/[lI1]\b/gi, "mEq/L")
    .replace(/(^|[\s\d])[pµμu][uUIl1|]{1,4}\/m{0,2}L\b/gi, "$1 µUI/mL");
}
/* v17: depois da primeira foto, garante o leitor guardado para uso sem
   internet, mesmo se a foto veio antes de o modo offline ficar pronto */
function guardarLeitor() {
  if (!window.caches) return;
  caches.open("exame-na-mao-leitor-1").then(function (c) {
    ["ocr-tesseract.min.js", "ocr-worker.min.js", temSIMD() ? "ocr-core-simd.wasm.js" : "ocr-core.wasm.js", "por.traineddata.gz"].forEach(function (a) {
      var u = new URL("vendor/" + a, document.baseURI).href;
      c.match(u).then(function (tem) { if (!tem) return c.add(u); }).catch(function () {});
    });
  }).catch(function () {});
}
function lerFoto(url, aoProgresso) {
  function aqui(arquivo) { return new URL("vendor/" + arquivo, document.baseURI).href; }
  encerrarLeitorFoto();
  var meu = null;
  var trabalho = carregarLeitor().then(function () {
    return window.Tesseract.createWorker("por", 1, {
      workerPath: aqui("ocr-worker.min.js"), corePath: aqui(temSIMD() ? "ocr-core-simd.wasm.js" : "ocr-core.wasm.js"),
      langPath: aqui("").replace(/\/$/, ""), workerBlobURL: false, cacheMethod: "none", errorHandler: function () {},
      logger: function (m) { if (m.status === "recognizing text") aoProgresso("Lendo a foto…", 15 + 85 * m.progress); else aoProgresso("Preparando o leitor de fotos…", 8); }
    });
  }).then(function (w) {
    meu = leitorFoto = w;
    /* 6 = um bloco só: mantém nome, valor e faixa na mesma linha */
    return w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" });
  }).then(function () { return prepararFoto(url); }).then(function (c) { return meu.recognize(c); })
    .then(function (res) { return corrigirTextoFoto(res.data.text); });
  return promessaComTempo(trabalho, 150000, "tempo-esgotado").then(function (t) { encerrarLeitorFoto(); guardarLeitor(); return t; }, function (e) { encerrarLeitorFoto(); throw e; });
}

/* ---------- EXAME DE URINA (v16) ----------
   A pessoa marca o que veio no laudo; o app explica em linguagem
   simples. Não dá semáforo: o resultado depende muito dos sintomas. */
var URINA = [
  { id: "aspecto", nome: "Cor ou aspecto", texto: "A cor muda com a quantidade de água que a pessoa bebe, com alimentos e com remédios. Urina turva pode ter muco, cristais ou células." },
  { id: "proteinas", nome: "Proteínas", texto: "Pode aparecer depois de febre ou esforço físico forte. Quando se repete, o médico avalia os rins." },
  { id: "glicose", nome: "Glicose (açúcar)", texto: "Pode aparecer quando o açúcar do sangue está alto, ou pelo uso de alguns remédios para diabetes." },
  { id: "cetonas", nome: "Corpos cetônicos", texto: "Podem aparecer em jejum prolongado, dieta com pouco carboidrato, vômitos ou diabetes fora de controle." },
  { id: "sangue", nome: "Sangue, hemoglobina ou hemácias", texto: "Pode aparecer por menstruação, esforço físico, infecção, pedra nos rins ou outras causas que precisam ser investigadas." },
  { id: "leucocitos", nome: "Leucócitos (piócitos)", texto: "São células de defesa. Podem aparecer em infecção urinária, em inflamações ou por contaminação na coleta." },
  { id: "nitrito", nome: "Nitrito", texto: "Algumas bactérias produzem nitrito. O médico junta este dado com os sintomas e, se precisar, com a urocultura." },
  { id: "bacterias", nome: "Bactérias", texto: "Podem indicar infecção, mas também são comuns por contaminação na coleta. Sozinhas, não confirmam infecção." },
  { id: "bilirrubina", nome: "Bilirrubina ou urobilinogênio", texto: "Podem estar ligados ao fígado, à bile ou à destruição de células do sangue." },
  { id: "cristais", nome: "Cristais", texto: "São comuns e variam com a alimentação e com a água que a pessoa bebe. O médico avalia se há risco de pedra nos rins." },
  { id: "cilindros", nome: "Cilindros", texto: "São formados dentro dos rins. Alguns tipos são comuns, outros precisam de avaliação: veja no laudo qual é o tipo." }
];
var urinaMarcada = {};
function achadosUrina(valor) { return URINA.filter(function (u) { return urinaMarcada[u.id] === valor; }); }
function renderizarUrina() {
  document.getElementById("lista-urina").innerHTML = URINA.map(function (u) {
    var v = urinaMarcada[u.id] || "";
    function op(x, t) { return '<option value="' + x + '"' + (v === x ? " selected" : "") + ">" + t + "</option>"; }
    return '<div class="item-urina"><label class="campo-solto">' + esc(u.nome) + '<select data-urina="' + u.id + '">' +
      op("", "Não veio no laudo") + op("normal", "Ausente, negativo ou normal") + op("alterado", "Presente, positivo ou alterado") + "</select></label>" +
      (v === "alterado" ? "<p>" + esc(u.texto) + "</p>" : "") + "</div>";
  }).join("");
  var alt = achadosUrina("alterado"), h = "";
  if (urinaMarcada.glicose === "alterado" && urinaMarcada.cetonas === "alterado")
    h += '<div class="alerta alerta-urgencia"><h3>Procure atendimento médico hoje</h3><p>Glicose e corpos cetônicos juntos na urina precisam de avaliação rápida, principalmente em quem tem diabetes.</p></div>';
  if (alt.length) h += "<h3>Perguntas para a consulta</h3><ul><li>O que pode explicar " + esc(alt.map(function (u) { return u.nome.toLowerCase(); }).join(", ")) + " na minha urina?</li><li>A coleta pode ter interferido? Preciso repetir o exame ou fazer urocultura?</li></ul>";
  document.getElementById("resultado-urina").innerHTML = h;
}

/* ---------- Entregar arquivo (v15): compartilhar ou baixar ---------- */
function entregarArquivo(conteudo, nome, tipo, aoFim) {
  function baixar() {
    try {
      var url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
      var a = document.createElement("a");
      a.href = url; a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      aoFim("baixado");
    } catch (e) { aoFim("erro"); }
  }
  var arq = null;
  try { arq = new File([conteudo], nome, { type: tipo }); } catch (e) {}
  if (arq && navigator.share && navigator.canShare && navigator.canShare({ files: [arq] })) {
    navigator.share({ files: [arq] }).then(function () { aoFim("compartilhado"); }).catch(function (e) {
      if (e && e.name === "AbortError") aoFim("cancelado"); else baixar();
    });
  } else baixar();
}

/* ---------- Busca de exames (v15) ----------
   Consulta rápida da biblioteca, sem precisar ter um laudo na mão. */
function renderizarBusca() {
  var q = normalizar(document.getElementById("campo-busca-exame").value);
  var achados = BIBLIOTECA.filter(function (d) {
    return !q || [d.nome, d.oQueMede].concat(d.aliases).some(function (n) { return normalizar(n).indexOf(q) !== -1; });
  }).sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); });
  document.getElementById("status-busca").textContent = achados.length
    ? achados.length + (achados.length === 1 ? " exame encontrado." : " exames encontrados.")
    : "Não encontrei esse exame. Confira o nome no laudo ou pergunte ao laboratório.";
  document.getElementById("lista-busca").innerHTML = achados.map(function (d) {
    return '<details class="detalhe-item"><summary>' + esc(d.nome) + "</summary><p>" + esc(d.oQueMede) + "</p><p>" + esc(d.acima) + "</p><p>" + esc(d.abaixo) + "</p></details>";
  }).join("");
}

/* ---------- Modo consulta (v15): tela grande para mostrar ao médico ---------- */
function abrirModoConsulta() {
  if (!ultimoResultado) return;
  var m = dadosResumoMedico(ultimoResultado.itens, ultimoResultado.urgencias);
  function lista(t, arr) { return "<h3>" + esc(t) + "</h3><ul>" + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  var dentro = [], sem = [];
  m.grupos.forEach(function (g) { g.linhas.forEach(function (l) {
    if (l.situacao === "na faixa") dentro.push(l.nome + ": " + l.resultado);
    else if (!l.fora) sem.push(l.nome + ": " + l.resultado + (l.situacao === "calculada" ? " (calculada pelo app)" : " (sem faixa no laudo)"));
  }); });
  document.getElementById("conteudo-consulta").innerHTML =
    '<p class="mc-id">' + m.identificacao.filter(function (c) { return c.valor !== "não informado"; }).map(function (c) { return esc(c.rotulo) + ": <strong>" + esc(c.valor) + "</strong>"; }).join(" · ") + "</p>" +
    "<h3>" + esc(fraseForaDaFaixa(m)) + "</h3>" +
    m.fora.map(function (l) {
      return '<div class="mc-item"><span class="mc-nome">' + esc(l.nome) + '</span><span class="mc-valor">' + esc(l.resultado) + "</span><span>" + esc(l.situacao) + " · ref. " + esc(l.referencia) + (l.anterior !== "—" ? " · anterior " + esc(l.anterior) : "") + "</span></div>";
    }).join("") +
    (sem.length ? lista("Outros valores", sem) : "") + (dentro.length ? lista("Na faixa do laudo", dentro) : "") +
    (textoUrina(m) ? lista("Urina (marcado pelo paciente)", textoUrina(m)) : "") +
    lista("Medicamentos em uso", m.remedios.length ? m.remedios : ["Não informado."]) +
    (m.anotacoes ? lista("Relato do paciente", [m.anotacoes]) : "") + lista("Perguntas para a consulta", m.perguntas) +
    '<p class="texto-apoio">' + esc(NOTA_RESUMO_MEDICO) + "</p>";
  mostrarTela("tela-consulta");
}

/* ---------- Lembrete na agenda (v15): arquivo .ics, sem servidor ----------
   Usa só a data que o MÉDICO marcou. Não leva nenhum dado do exame. */
function textoICS(iso) {
  var d = iso.replace(/-/g, ""), p = iso.split("-");
  var f = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)).toISOString().slice(0, 10).replace(/-/g, "");
  var agora = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Exame na Mao//PT-BR", "BEGIN:VEVENT", "UID:" + d + "-" + Date.now() + "@exame-na-mao",
    "DTSTAMP:" + agora, "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + f, "SUMMARY:Retorno médico ou repetição de exame",
    "DESCRIPTION:Data marcada pelo seu médico. Leve o laudo completo.", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Retorno médico amanhã",
    "TRIGGER:-PT15H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}

/* ---------- Cópia de segurança (v15) ----------
   Um arquivo com histórico e remédios, criado e lido só no aparelho.
   Tudo o que entra é conferido campo a campo antes de ser gravado. */
function montarCopia() {
  return JSON.stringify({ app: "exame-na-mao", versao: 1, criadoEm: hojeLocal(), exames: historicoExames(), remedios: medicamentos() }, null, 1);
}
function dataValida(t) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(t))) return false;
  var d = new Date(t + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === t;
}
function restaurarCopia(texto) {
  var c = JSON.parse(texto);
  if (!c || c.app !== "exame-na-mao" || !Array.isArray(c.exames) || !Array.isArray(c.remedios)) throw new Error("formato");
  function txt(v) { return typeof v === "string" ? v.slice(0, 200) : ""; }
  function num(v) { return typeof v === "number" && isFinite(v) ? v : null; }
  var atuais = historicoExames(), datas = atuais.map(function (e) { return e.data; }), novos = 0, repetidos = 0;
  c.exames.forEach(function (e) {
    if (!e || !dataValida(e.data) || !Array.isArray(e.itens)) return;
    if (datas.indexOf(e.data) !== -1) { repetidos++; return; }
    var itens = e.itens.slice(0, 200).filter(function (i) { return i && txt(i.nome) && num(i.valor) !== null; }).map(function (i) {
      return { itemId: itemPorId(i.itemId) ? i.itemId : null, nome: txt(i.nome), valor: i.valor, unidade: txt(i.unidade), min: num(i.min), max: num(i.max) };
    });
    if (!itens.length) return;
    atuais.push({ data: e.data, itens: itens, retorno: dataValida(e.retorno) ? e.retorno : null });
    datas.push(e.data); novos++;
  });
  atuais.sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var cortados = Math.max(0, atuais.length - 10);
  atuais = atuais.slice(0, 10);
  var meds = medicamentos(), nMeds = 0;
  c.remedios.slice(0, 30).forEach(function (m) {
    if (!m || !txt(m.nome) || meds.length >= 30) return;
    if (meds.some(function (x) { return normalizar(x.nome) === normalizar(m.nome) && normalizar(x.obs) === normalizar(txt(m.obs)); })) return;
    meds.push({ nome: txt(m.nome), obs: txt(m.obs) }); nMeds++;
  });
  window.localStorage.setItem(chaveDoPerfil(CHAVE_HISTORICO), JSON.stringify(atuais));
  if (atuais.length) window.localStorage.setItem(chaveDoPerfil(CHAVE_EXAME_SALVO), JSON.stringify(atuais[0]));
  window.localStorage.setItem(chaveDoPerfil(CHAVE_MEDICAMENTOS), JSON.stringify(meds));
  return "Pronto: " + novos + " exame(s) e " + nMeds + " remédio(s) lidos da cópia." +
    (repetidos ? " " + repetidos + " exame(s) com data que já existia aqui foram mantidos como estavam." : "") +
    (cortados ? " O app guarda até 10 exames: ficaram de fora os " + cortados + " mais antigos." : "");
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
  if (!document.getElementById("tela-inicio")) return; /* revisao.html usa só os textos */
  var check = document.getElementById("check-consentimento");
  var btnComecar = document.getElementById("btn-comecar");
  check.addEventListener("change", function () { btnComecar.disabled = !check.checked; });
  function aplicarAceite() {
    var ok = false;
    try { ok = !!window.localStorage.getItem(CHAVE_ACEITE); } catch (e) {}
    document.body.classList.toggle("sem-aceite", !ok && !aceitouAgora);
  }
  var aceitouAgora = false;
  btnComecar.addEventListener("click", function () {
    aceitouAgora = true;
    try { window.localStorage.setItem(CHAVE_ACEITE, hojeLocal()); } catch (e) {}
    aplicarAceite();
    mostrarTela("tela-entrada");
  });
  aplicarAceite();
  document.querySelectorAll("#btn-ler-novo, #btn-vazio-ler").forEach(function (b) { b.addEventListener("click", function () { mostrarTela("tela-entrada"); }); });
  document.getElementById("btn-digitar").addEventListener("click", function () { esconderErroLeitura(); irParaConferencia([]); });
  document.querySelectorAll("[data-menu]").forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-menu");
      if (m === "aprender") { telaOrigemConhecimento = telaVisivel(); mostrarTela("tela-glossario"); }
      else mostrarTela(m === "inicio" ? "tela-inicio" : m === "historico" ? "tela-historico" : telaDoExame);
    });
  });
  var botoesAba = Array.prototype.slice.call(document.querySelectorAll("[data-aba]"));
  botoesAba.forEach(function (b, i) {
    b.addEventListener("click", function () {
      mostrarAba(b.getAttribute("data-aba"));
      window.scrollTo(0, 0);
    });
    b.addEventListener("keydown", function (ev) {
      var d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (d) { ev.preventDefault(); mostrarAba(botoesAba[(i + d + botoesAba.length) % botoesAba.length].getAttribute("data-aba"), true); }
    });
  });
  document.getElementById("ultimo-exame").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-abrir-salvo]");
    if (b) abrirExameSalvo(b.getAttribute("data-abrir-salvo"));
  });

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
        irParaConferencia(itens, "pdf");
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
    var arq = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!arq) return;
    esconderErroLeitura();
    status.textContent = "";
    if (urlFoto) URL.revokeObjectURL(urlFoto);
    urlFoto = URL.createObjectURL(arq);
    document.getElementById("preview-foto").src = urlFoto;
    document.getElementById("foto-conferencia").src = urlFoto;
    document.getElementById("area-foto").classList.remove("escondida");
    var vez = ++vezFoto;
    mostrarTextoProgresso("Preparando o leitor de fotos…", 0);
    lerFoto(urlFoto, function (texto, pct) { if (vez === vezFoto) mostrarTextoProgresso(texto, pct); }).then(function (texto) {
      if (vez !== vezFoto) return;
      esconderProgressoLeitura();
      var itens = [];
      try { itens = extrairItensDoTexto(texto); } catch (e) {}
      if (itens.length) irParaConferencia(itens, "foto");
      else mostrarErroLeitura("Não consegui encontrar os exames nesta foto. Tente de novo com boa luz, o papel esticado e a câmera bem de frente, uma página por vez. Se preferir, digite os valores.");
    }).catch(function (e) {
      if (vez !== vezFoto) return;
      esconderProgressoLeitura();
      mostrarErroLeitura(e && e.message === "tempo-esgotado"
        ? "A leitura da foto demorou demais e eu a interrompi. Tente uma foto só da parte com os resultados, ou digite os valores."
        : "Não consegui abrir o leitor de fotos. Na primeira vez, ele precisa de internet. Tente de novo ou digite os valores.");
    });
  });
  document.getElementById("btn-foto-continuar").addEventListener("click", function () {
    vezFoto++;
    encerrarLeitorFoto();
    esconderProgressoLeitura();
    irParaConferencia([], "foto");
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
    /* v17: avisa uma vez; se a pessoa conferiu e o laudo é assim mesmo, segue */
    var avisoCol = incoerenciasColesterol(r.itens).map(function (x) { return x.texto; }).join(" ");
    if (avisoCol && avisoCol !== avisoJaVisto) {
      avisoJaVisto = avisoCol;
      caixaErro.textContent = avisoCol + " Corrija o número. Se o laudo estiver mesmo assim, toque de novo no botão para continuar.";
      caixaErro.classList.remove("escondida");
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
    document.getElementById("status-salvar").textContent = ok
      ? "Exame de " + dataCurta(dataSalvar) + " salvo no histórico. Se a data da coleta for outra, mude na aba Médico e salve de novo."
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
    atualizarResumoCompartilhado(); /* v14: pega os dados da consulta já preenchidos */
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
    ["campo-data-coleta", "campo-laboratorio", "campo-jejum"].forEach(function (c) { document.getElementById(c).value = ""; });
    estado.itens = [];
    urinaMarcada = {}; renderizarUrina();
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

  /* v16: perfis e urina */
  function limparExameAtual() {
    ProvedorVoz.parar();
    ultimoResultado = null; anotacoesPaciente = ""; urinaMarcada = {};
    ["campo-anotacoes", "campo-retorno", "campo-data-coleta", "campo-laboratorio", "campo-jejum", "campo-idade", "campo-sexo", "campo-altura", "campo-peso"].forEach(function (c) { document.getElementById(c).value = ""; });
    atualizarIMC();
    renderizarUrina();
  }
  function renderizarPerfis() {
    var atual = perfilAtual(), sel = document.getElementById("select-perfil");
    sel.innerHTML = '<option value="">Eu (perfil principal)</option>' + perfis().map(function (p) { return '<option value="' + p.id + '">' + esc(p.nome) + "</option>"; }).join("");
    sel.value = atual.id;
    document.getElementById("btn-perfil-apagar").classList.toggle("escondida", !atual.id);
    document.getElementById("campo-nome-paciente").value = atual.nome;
    renderizarMedicamentos();
    atualizarBotoesExameSalvo();
  }
  function usarPerfil(id) {
    try { window.localStorage.setItem(CHAVE_PERFIL_ATUAL, id); } catch (e) {}
    limparExameAtual();
    renderizarPerfis();
    document.getElementById("status-perfil").textContent = id ? "Agora os exames e remédios são de " + perfilAtual().nome + "." : "Agora os exames e remédios são seus.";
  }
  document.getElementById("select-perfil").addEventListener("change", function (ev) { usarPerfil(ev.target.value); });
  document.getElementById("btn-perfil-criar").addEventListener("click", function () {
    var campo = document.getElementById("campo-perfil-novo"), nome = campo.value.trim().slice(0, 60), l = perfis();
    var st = document.getElementById("status-perfil");
    if (!nome) { st.textContent = "Escreva o nome da pessoa."; campo.focus(); return; }
    if (l.length >= 10) { st.textContent = "O app guarda até 10 perfis além do seu."; return; }
    var id = "p" + Date.now();
    l.push({ id: id, nome: nome });
    try { window.localStorage.setItem(CHAVE_PERFIS, JSON.stringify(l)); } catch (e) { st.textContent = "Não consegui guardar neste aparelho."; return; }
    campo.value = "";
    usarPerfil(id);
  });
  document.getElementById("btn-perfil-apagar").addEventListener("click", function () {
    var p = perfilAtual();
    if (!p.id || !window.confirm("Apagar " + p.nome + " e todos os exames e remédios salvos dessa pessoa? Isso não pode ser desfeito.")) return;
    try {
      [CHAVE_MEDICAMENTOS, CHAVE_EXAME_SALVO, CHAVE_HISTORICO].forEach(function (c) { window.localStorage.removeItem(c + "_" + p.id); });
      window.localStorage.setItem(CHAVE_PERFIS, JSON.stringify(perfis().filter(function (x) { return x.id !== p.id; })));
    } catch (e) {}
    usarPerfil("");
  });
  document.getElementById("numero-versao").textContent = VERSAO_APP;
  document.getElementById("btn-atualizar-versao").addEventListener("click", function () { window.location.reload(); });
  renderizarPerfis();
  renderizarUrina();
  mostrarAba("resumo");
  renderizarUltimoExame();
  document.getElementById("lista-urina").addEventListener("change", function (ev) {
    var id = ev.target.getAttribute("data-urina");
    if (!id) return;
    urinaMarcada[id] = ev.target.value;
    renderizarUrina();
    var volta = document.querySelector('[data-urina="' + id + '"]');
    if (volta) volta.focus({ preventScroll: true });
    atualizarResumoCompartilhado();
  });
  document.querySelectorAll("[data-ir-urina]").forEach(function (b) {
    b.addEventListener("click", function () { origemUrina = telaVisivel(); mostrarTela("tela-urina"); });
  });
  var origemUrina = "tela-entrada";
  document.getElementById("btn-voltar-urina").addEventListener("click", function () { mostrarTela(origemUrina); });

  /* v15: busca, modo consulta, agenda e cópia de segurança */
  renderizarBusca();
  document.getElementById("campo-busca-exame").addEventListener("input", renderizarBusca);
  document.getElementById("btn-modo-consulta").addEventListener("click", abrirModoConsulta);
  document.getElementById("btn-sair-consulta").addEventListener("click", function () { mostrarTela("tela-resultado"); });
  document.getElementById("btn-agenda").addEventListener("click", function () {
    var st = document.getElementById("status-agenda"), dt = valorCampo("campo-retorno");
    if (!dataValida(dt)) { st.textContent = "Primeiro, preencha acima a data que o médico marcou."; return; }
    entregarArquivo(textoICS(dt), "retorno-medico.ics", "text/calendar", function (r) {
      st.textContent = r === "erro" ? "Não consegui criar o lembrete neste aparelho." : r === "cancelado" ? "" : "Lembrete criado. Abra o arquivo retorno-medico.ics e confirme na sua agenda.";
    });
  });
  document.getElementById("btn-copia-criar").addEventListener("click", function () {
    var st = document.getElementById("status-copia");
    if (!historicoExames().length && !medicamentos().length) { st.textContent = "Ainda não há exames salvos nem remédios para copiar."; return; }
    entregarArquivo(montarCopia(), "copia-exame-na-mao-" + hojeLocal() + ".json", "application/json", function (r) {
      st.textContent = r === "erro" ? "Não consegui criar a cópia neste aparelho." : r === "cancelado" ? "" : "Cópia criada. Guarde o arquivo em um lugar só seu.";
    });
  });
  document.getElementById("input-copia").addEventListener("change", function (ev) {
    var arq = ev.target.files && ev.target.files[0], st = document.getElementById("status-copia");
    ev.target.value = "";
    if (!arq) return;
    if (arq.size > 2000000) { st.textContent = "Este arquivo é grande demais para ser uma cópia do app. Nada foi alterado."; return; }
    var leitor = new FileReader();
    leitor.onload = function () {
      try { st.textContent = restaurarCopia(String(leitor.result)); renderizarMedicamentos(); atualizarResumoCompartilhado(); }
      catch (e) { st.textContent = "Não consegui ler este arquivo como cópia do app. Escolha o arquivo que começa com copia-exame-na-mao."; }
    };
    leitor.onerror = function () { st.textContent = "Não consegui abrir este arquivo."; };
    leitor.readAsText(arq);
  });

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
    } else if (btn.getAttribute("data-hist-acao") === "abrir") {
      abrirExameSalvo(data);
    } else if (btn.getAttribute("data-hist-acao") === "apagar") {
      if (!window.confirm("Apagar o exame de " + dataCurta(data) + " deste aparelho? Isso não pode ser desfeito.")) return;
      apagarDoHistorico(data);
      document.getElementById("status-comparacao").textContent = "Exame de " + dataCurta(data) + " apagado deste aparelho.";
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
