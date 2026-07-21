export interface Question {
  id: string;
  text: string;
  pillar: 'seiri' | 'seiton' | 'seiso' | 'seiketsu' | 'shitsuke';
  positiveAnswer: 'Sim' | 'Não';
}

export interface QuestionnaireTemplate {
  id: string;
  name: string;
  questions: Question[];
}

export const QUESTIONNAIRE_TEMPLATES: Record<string, QuestionnaireTemplate> = {
  administrativo: {
    id: 'administrativo',
    name: 'Administrativo',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'adm_q1', text: 'Há elementos desnecessários na área que atrapalham o tráfego?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'adm_q2', text: 'Há algum material desnecessário?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'adm_q3', text: 'Há algum equipamento quebrado? Ex.: Porta, cadeira, vidro e etc.', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'adm_q4', text: 'Em caso de equipamentos quebrados/itens desnecessários no local, existe chamado em aberto ou ação para solucionar?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'adm_q5', text: 'Os elementos pessoais estão nos locais definidos (mochilas, roupas, EPI, etc.)?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'adm_q6', text: 'Os Padrões disponíveis estão atualizados?', pillar: 'seiri', positiveAnswer: 'Sim' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'adm_q7', text: 'Existe identificação visível que mostre as gavetas, armários, etc?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'adm_q8', text: 'Existe no local Gestão à Vista de 5S, Padrão ou outras informações úteis para a gestão 5S?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'adm_q9', text: 'A área tem caixas ou recipientes para colocar resíduos e subprodutos que serão descartados adequadamente? (Coleta seletiva ou Lixos com tampa em áreas como banheiro e cozinha)', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'adm_q10', text: 'Todos os arquivos estão em pastas compatíveis com os Blocos de SPO e DPO? O Desktop está livre de arquivos soltos?', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'adm_q11', text: 'O chão está limpo? Verifique o cronograma de limpeza (Plano vs cumprimento)', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'adm_q12', text: 'As paredes e o telhado estão limpos? (sem teia de aranha ou poeira)', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'adm_q13', text: 'As janelas estão limpas? Verifique os vidros quebrados e outras questões', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'adm_q14', text: 'As áreas de vestiários e banheiros estão limpos e o cronograma de limpeza está atualizado e sendo cumpri-do?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'adm_q15', text: 'As mesas e cadeiras estão limpas? Livres de pó e alimentos?', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'adm_q16', text: 'O dono de cada área está definido e divulgado?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'adm_q17', text: 'Existem Planos de Ação para melhorar os resultados do 5S?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'adm_q18', text: 'A área tem uma rotina de limpeza com papéis e responsabilidades definidas, em uma frequência diária, semanal e mensal? (Cronograma de Limpeza, Retirada de recipientes de descarte de lixo)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'adm_q19', text: 'Há um plano de ação das auditorias de 5S? Os resultados estão acima de 85%?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'adm_q20', text: 'Os quadros de gestão à vista de 5S estão atualizados?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'adm_q21', text: 'Existe um KPI associado ao 5S que possa evoluir com as auditorias?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  },
  armazem: {
    id: 'armazem',
    name: 'Armazém',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'arm_q1', text: 'Há elementos desnecessários na área que atrapalham o tráfego?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'arm_q2', text: 'Há algum material desnecessário?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'arm_q3', text: 'Há algum equipamento quebrado? Ex.: Empilhadeira', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'arm_q4', text: 'Em caso de equipamentos quebrados/itens desnecessários no local, eles estão delimitados e bloqueados?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'arm_q5', text: 'Existe produto quebrado em local inadequado?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'arm_q6', text: 'Os elementos pessoais estão nos locais definidos (roupas, EPI, etc.)?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'arm_q7', text: 'Os Padrões disponíveis estão atualizados?', pillar: 'seiri', positiveAnswer: 'Sim' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'arm_q8', text: 'Existe um Layout claro que mostre cada área, equipamento, produtos, ferramentas, etc?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'arm_q9', text: 'Faixa de pedestres, equipamentos e outros locais importantes estão claramente delimitados?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'arm_q10', text: 'Existe no local Gestão à Vista de 5S, Padrão ou outras informações úteis para a gestão 5S?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'arm_q11', text: 'A área tem caixas ou recipientes para colocar resíduos e subprodutos que serão descartados adequadamente? (Coleta seletiva ou Lixos com tampa em áreas como banheiros e cozinha)', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'arm_q12', text: 'A área definiu uma padronização do kit de limpeza? (manutenção / reparações). Todos os produtos químicos são identificados corretamente e no local correspondente?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'arm_q13', text: 'O layout padrão está mantido? Checkpoint: Verifique LayOut real vs LayOut padronizado (equipamentos, produtos, caixas, prateleiras identificadas, etc)', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'arm_q14', text: 'O chão está limpo? Verifique o cronograma de limpeza', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'arm_q15', text: 'As paredes e o telhado estão limpos? (sem teia de aranha)', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'arm_q16', text: 'As janelas estão limpas? Verifique os vidros quebrados e outras questões', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'arm_q17', text: 'As áreas verdes estão com gramado conservado e as áreas concretadas livres de vegetação e entulhos', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'arm_q18', text: 'O dono de cada área está definido e divulgado?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'arm_q19', text: 'Existe um Plano de Ação para melhorar os resultados do 5S?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'arm_q20', text: 'A área tem uma rotina de limpeza com uma freqüência diária, semanal e mensal? (Cronograma de Limpeza, Retirada de recipientes de descarte de lixo)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'arm_q21', text: 'As áreas possuem rotina mensal de auditoria?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'arm_q22', text: 'Há um plano de ação das auditorias de 5s? Os resultados estão acima de 85%?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'arm_q23', text: 'Os quadros de gestão a vista de 5S estão atualizados?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'arm_q24', text: 'Há um plano de ação para resolver os problemas de 5S da área?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'arm_q25', text: 'A área pode mostrar evolução nos resultados de 5S?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  },
  banheiros: {
    id: 'banheiros',
    name: 'Banheiros',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'ban_q1', text: 'A área está livre de equipamentos e/ou objetos quebrados e/ou sem utilização na área? Todos os equipamentos e/ou objetos são necessários?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'ban_q2', text: 'A área está livre de materiais ou produtos de limpeza fora do local destinado?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'ban_q3', text: 'Os itens de reposição diária estão cheios? (ex. papel, sabão, bucha, detergente)', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'ban_q4', text: 'As não conformidades da área levantadas nas auditorias passadas foram tratadas? (Só pontuar "Sim" se 100% das ações deixadas na auditoria passada foram executadas)', pillar: 'seiri', positiveAnswer: 'Sim' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'ban_q5', text: 'A área tem odor compatível com a limpeza e a higiene do local?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'ban_q6', text: 'A área está livre de vazamentos ou piso molhado?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'ban_q7', text: 'Os funcionários respeitam as regras referentes a limpeza e conservação delocal pensando no próximo que vai utilizar?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'ban_q8', text: 'A área está livre de pragas e animais?', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'ban_q9', text: 'As placas e sinalizações estão em bom estado de conservação?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'ban_q10', text: 'Existe cronograma de limpeza na área? Está sendo cumprido?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'ban_q11', text: 'O lixo é recolhido com frequência?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'ban_q12', text: 'O piso e o teto estão limpos?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'ban_q13', text: 'De modo geral a área passa a impressão de ser um ambiente limpo?', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'ban_q14', text: 'A área está livre de alimentos ou restos de alimentos?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'ban_q15', text: 'Os itens quebrados ou danificados possuem chamado aberto?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'ban_q16', text: 'Os equipamentos, utensílios, ferramentas e materiais estão em bom estado de conservação?(ex: Chuveiros, Vasos sanitarios e pias...)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'ban_q17', text: 'As luminárias estão funcionando e estão em bom estado de conservação?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'ban_q18', text: 'O piso da área está em bom estado? (sem buracos, cerâmica faltando e/ou quebradas, etc)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'ban_q19', text: 'As paredes da área estão em bom estado (pintura não deve estar descascando, não deve estar danificada, etc)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'ban_q20', text: 'O reconhecimento do Programa 5s mensal, foi realizado na Supermatinal?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'ban_q21', text: 'Todos os quadros de gestão à vista estão preenchidos e atualizados?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'ban_q22', text: 'Foram cumpridos pelo menos 80% dos itens requisitados para cada um dos 4 primeiros Sensos deste check-list?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  },
  empilhadeiras: {
    id: 'empilhadeiras',
    name: 'Empilhadeiras',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'emp_q1', text: 'A cabine está livre de produtos, vasilhames e itens desnecessários?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'emp_q2', text: 'Os checklists da empilhadeira estão em local adequado, protegidos de poeira ou agua?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'emp_q3', text: 'Os estofados da cabine estão em bom estado (sem rasgo e sem ferro exposto)?', pillar: 'seiri', positiveAnswer: 'Sim' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'emp_q4', text: 'O suporte e tablet estão no local apropriado?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'emp_q5', text: 'A empilhadeira está livre de itens que representem condições inseguras? (Fiação solta, vidro trincado, arames soltos, etc)', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'emp_q6', text: 'A pintura da empilhadeira está conservada? Os adesivos refletivos e espelhos retrovisores estão em bom estado?', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'emp_q7', text: 'A cabine está sendo mantida limpa (sem restos de alimento, papeis, garrafas, plásticos etc.)?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'emp_q8', text: 'A empilhadeira está livre de papéis, plásticos e fios presos a sua estrutura?', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'emp_q9', text: 'A equipe sabe como funciona o fluxo de limpeza das empilhadeiras? (devem possuir um padrão com fluxo e RACI e equipe deve ter conhecimento)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'emp_q10', text: 'O empilhador sabe o significado dos 5S?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'emp_q11', text: 'O empilhador sabe que existe uma rotina de auditoria mensal? Se recorda da pontuação da última auditoria?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'emp_q12', text: 'O empilhador se recorda dos principais GAPs levantados?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'emp_q13', text: 'O empilhador sabe que existe um programa de reconhecimento para a melhor Equipe de 5S? Conseguem explicar como funciona o programa ?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  },
  carros: {
    id: 'carros',
    name: 'Carros',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'car_q1', text: 'IDENTIFICAÇÃO - O documento está atualizado e guardado no local correto?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'car_q2', text: 'CONDIÇÕES GERAIS - Existem ferramentas de segurança? Triângulo, macaco, chave de roda.?', pillar: 'seiri', positiveAnswer: 'Sim' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'car_q3', text: 'ARMAZENAMENTO - As áreas de armazenamento estão em ordem?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'car_q4', text: 'EXTINTOR - Caso seja obrigatório, o extintor encontra-se no local correto?', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'car_q5', text: 'BANCOS / ASSOALHO - Os bancos e assoalhos estão limpos? (sem poeira, alimentos)', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'car_q6', text: 'PARA-BRISA / VIDROS / RETROVISOR - O para-brisas, vidros das portas e retrovisores estão limpos? (sem manchas)', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'car_q7', text: 'VISUAL - O externo do carro encontra-se limpo? (livre de poeira densa ou de lama)', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'car_q8', text: 'ESTEPE - O estepe encontra-se devidamente guardado?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'car_q9', text: 'PNEUS - Os pneus dianteiros e traseiros estão em boas condições?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'car_q10', text: 'FAROL / SETAS - Estão funcionando perfeitamente?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'car_q11', text: 'SEGURANÇA - Em todos os cintos de segurança o sensor está funcionando?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'car_q12', text: 'MONITORAMENTO - As áreas possuem rotina mensal de auditoria?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'car_q13', text: 'EVOLUÇÃO - A área pode mostrar evolução nos resultados de 5S?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  },
  motos: {
    id: 'motos',
    name: 'Motos',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'mot_q1', text: 'ESTACIONAMENTO - Há elementos desnecessários na área que atrapalham o estacionamento?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'mot_q2', text: 'MATERIAIS - Há algum material desnecessário?', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'mot_q3', text: 'ACESSÓRIOS - Há algum acessório quebrado? Ex.: Baú traseiro, Retrovisor...', pillar: 'seiri', positiveAnswer: 'Não' },
      { id: 'mot_q4', text: 'IDENTIFICAÇÃO - Em caso de acessórios quebrados/peças danificadas, foi registrado ação para solucionar o problema?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'mot_q5', text: 'CONDIÇÕES GERAIS - Existe peça danificada? Ex.: farol, pedal, pisca seta.', pillar: 'seiri', positiveAnswer: 'Não' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'mot_q6', text: 'LAYOUT - Existe um Layout claro que mostre exatamente quais os EPI\'s obrigatórios?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'mot_q7', text: 'FAIXA DE PEDESTRE - Faixa de pedestres, está claramente delimitada?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'mot_q8', text: 'SINALIZAÇÃO - Existe no local placas padrões ou outras informações úteis para os condutores?', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'mot_q9', text: 'MOTOCICLETA - É seguido o cronograma de lavagem mensal?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'mot_q10', text: 'Limpeza - A motocicleta encontra-se aparentemente limpa?', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'mot_q11', text: 'CONSERVAÇÃO - Os pneus dianteiro e traseiro estão em bom estado?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'mot_q12', text: 'IDENTIFICAÇÃO - A motocicleta está devidamente identificada? Ex: número, nome.', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      { id: 'mot_q13', text: 'DOCUMENTAÇÃO - Os documentos da motocicleta estão atualizados e guardados no local correto?', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'mot_q14', text: 'CONHECIMENTO - O condutor sabe que existe uma rotina de auditoria mensal?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'mot_q15', text: 'EVOLUÇÃO - A área pode mostrar evolução nos resultados de 5S?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  },
  caminhoes_carretas: {
    id: 'caminhoes_carretas',
    name: 'Caminhões e Carretas',
    questions: [
      // SELEÇÃO (Seiri)
      { id: 'cam_q1', text: 'A cabine está livre de produtos, vasilhames e itens desnecessários?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'cam_q2', text: 'A documentação do veículo está em local adequado, dentro de pasta única, de fácil acesso e atualizado?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'cam_q3', text: 'Os estofados da cabine estão em bom estado (sem rasgo e sem ferro exposto)?', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'cam_q4', text: 'O aparelho utilizado pelo motorista se encontra em bom estado? (limpo, sem rachaduras na tela e/ou lascas)', pillar: 'seiri', positiveAnswer: 'Sim' },
      { id: 'cam_q5', text: 'As baias estão em bom estado de conservação (Sem rasgos, ferrugem e/ou pontas)?', pillar: 'seiri', positiveAnswer: 'Sim' },
      // ORGANIZAÇÃO (Seiton)
      { id: 'cam_q6', text: 'As notas/canhotos estão organizados a fim de simplificar a prestação financeira?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'cam_q7', text: 'Os chapatex estão separados em uma única baia e organizados?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'cam_q8', text: 'Os vasilhames estão separados por tipo no formato de torre para facilitar a conferência?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'cam_q9', text: 'Os plásticos e papelões estão guardados numa única baia de forma a simplificar o descarte?', pillar: 'seiton', positiveAnswer: 'Sim' },
      { id: 'cam_q10', text: 'Os pallets estão em bom estado de conservação (sem pontas soltas e/ou quebrados)', pillar: 'seiton', positiveAnswer: 'Sim' },
      // LIMPEZA (Seiso)
      { id: 'cam_q11', text: 'A cabine está sendo mantida limpa (sem restos de alimento, papeis, garrafas, plásticos etc.)?', pillar: 'seiso', positiveAnswer: 'Sim' },
      { id: 'cam_q12', text: 'As baias/lonas estão limpas? (sem cacos, papéis e/ou lacres)', pillar: 'seiso', positiveAnswer: 'Sim' },
      // CONSERVAÇÃO (Seiketsu)
      { id: 'cam_q13', text: 'A equipe sabe como funciona o fluxo de limpeza das baias? (CDD deve possuir um padrão com fluxo e RACI e equipe deve ter conhecimento)', pillar: 'seiketsu', positiveAnswer: 'Sim' },
      // AUTO-DISCIPLINA (Shitsuke)
      { id: 'cam_q14', text: 'A equipe sabe o significado dos 5S?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'cam_q15', text: 'A equipe sabe que existe uma rotina de auditoria mensal?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'cam_q16', text: 'A equipe se recorda dos principais GAPs levantados?', pillar: 'shitsuke', positiveAnswer: 'Sim' },
      { id: 'cam_q17', text: 'A equipe sabe que existe um programa de reconhecimento para a melhor Equipe de 5S? Conseguem explicar como funciona o programa e quem foram os ganhadores do último mês?', pillar: 'shitsuke', positiveAnswer: 'Sim' }
    ]
  }
};

export const getTemplateForArea = (areaId: string, department: string): QuestionnaireTemplate => {
  const normId = areaId.toLowerCase();
  const normDept = department.toLowerCase();

  if (normId.includes('banheiro')) {
    return QUESTIONNAIRE_TEMPLATES.banheiros;
  }
  if (normId.includes('empilhadeira') && !normId.includes('estacionamento')) {
    return QUESTIONNAIRE_TEMPLATES.empilhadeiras;
  }
  if (normId.includes('carro')) {
    return QUESTIONNAIRE_TEMPLATES.carros;
  }
  if (normId.includes('moto')) {
    return QUESTIONNAIRE_TEMPLATES.motos;
  }
  if (normId.includes('caminhao') || normId.includes('caminhões') || normId.includes('carreta')) {
    return QUESTIONNAIRE_TEMPLATES.caminhoes_carretas;
  }
  if (normDept.includes('administrativa') || normDept.includes('administrativo') || normId.startsWith('sala_') || normId === 'cozinha') {
    return QUESTIONNAIRE_TEMPLATES.administrativo;
  }
  return QUESTIONNAIRE_TEMPLATES.armazem;
};
