import { Area, Audit, PendingAction, UserProfile } from './types';

export const initialAreas: Area[] = [
  // --- ADMINISTRATIVAS ---
  {
    id: 'sala_pecas',
    name: 'SALA - PEÇAS',
    icon: 'construction',
    department: 'Administrativas',
    manager: 'Juliana Costa',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_arquivos',
    name: 'SALA - ARQUIVOS',
    icon: 'folder_open',
    department: 'Administrativas',
    manager: 'Juliana Costa',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_cestas_basicas',
    name: 'SALA - CESTAS BÁSICAS',
    icon: 'shopping_basket',
    department: 'Administrativas',
    manager: 'Carlos Mendes',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_reuniao',
    name: 'SALA - REUNIÃO',
    icon: 'groups',
    department: 'Administrativas',
    manager: 'Juliana Costa',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_financeiro',
    name: 'SALA - FINANCEIRO',
    icon: 'payments',
    department: 'Administrativas',
    manager: 'Aline Souza',
    lastAudited: '09/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_fred',
    name: 'SALA - FRED',
    icon: 'person',
    department: 'Administrativas',
    manager: 'Fred Oliveira',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_olegario',
    name: 'SALA - OLEGÁRIO',
    icon: 'person',
    department: 'Administrativas',
    manager: 'Olegário Santos',
    lastAudited: '08/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_gestao',
    name: 'SALA - GESTÃO',
    icon: 'leaderboard',
    department: 'Administrativas',
    manager: 'Ricardo Souza',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'recepcao_adm',
    name: 'RECEPÇÃO ADM',
    icon: 'desk',
    department: 'Administrativas',
    manager: 'Ana Paula',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_gente',
    name: 'SALA - GENTE',
    icon: 'diversity_3',
    department: 'Administrativas',
    manager: 'Carla Silva',
    lastAudited: '05/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_vendas',
    name: 'SALA - VENDAS',
    icon: 'sell',
    department: 'Administrativas',
    manager: 'Juliana Costa',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_epi',
    name: 'SALA - EPI',
    icon: 'engineering',
    department: 'Administrativas',
    manager: 'Carlos Mendes',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_distribuicao',
    name: 'SALA - DISTRIBUIÇÃO',
    icon: 'local_shipping',
    department: 'Administrativas',
    manager: 'Roberto Silva',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_marketing',
    name: 'SALA - MARKETING',
    icon: 'campaign',
    department: 'Administrativas',
    manager: 'Juliana Costa',
    lastAudited: '06/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'sala_armazem_adm',
    name: 'SALA - ARMAZÉM',
    icon: 'warehouse',
    department: 'Administrativas',
    manager: 'Roberto Silva',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'cozinha',
    name: 'COZINHA',
    icon: 'restaurant',
    department: 'Administrativas',
    manager: 'Aline Souza',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },

  // --- ADMINISTRATIVAS BANHEIROS (Separados como solicitado) ---
  {
    id: 'banheiro_adm_masculin',
    name: 'Banheiro ADM_ Masculin',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Juliana Costa',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_adm_feminino',
    name: 'Banheiro ADM_ Feminino',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Juliana Costa',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_gente_feminino',
    name: 'Banheiro Gente_Feminino',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Carla Silva',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_cozinha_unisse',
    name: 'Banheiro Cozinha_Unisse',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Aline Souza',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_gestao',
    name: 'Banheiro - Gestão',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Ricardo Souza',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_reuniao',
    name: 'Banheiro - Reunião',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Juliana Costa',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },

  // --- ARMAZÉM ---
  {
    id: 'estacionamento_empilhadeiras',
    name: 'ESTACIONAMENTO DE EMPILHADEIRAS',
    icon: 'local_parking',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },
  {
    id: 'corredor_armazem',
    name: 'CORREDOR - ARMAZÉM',
    icon: 'navigation',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },
  {
    id: 'repack',
    name: 'REPACK',
    icon: 'inventory',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },
  {
    id: 'marketplace',
    name: 'MARKETPLACE',
    icon: 'storefront',
    department: 'Armazém',
    manager: 'Carlos Mendes',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },
  {
    id: 'picking',
    name: 'PICKING',
    icon: 'pan_tool_alt',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '13/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },
  {
    id: 'refugo',
    name: 'REFUGO',
    icon: 'shield',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '08/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },
  {
    id: 'retorno_rota',
    name: 'RETORNO DE ROTA',
    icon: 'keyboard_return',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '11/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },

  // --- ESTOQUE DESCARTÁVEL E RETORNÁVEL (É UM SÓ, COMO SOLICITADO) ---
  {
    id: 'estoque_descartavel_retornavel',
    name: 'ESTOQUE DESCARTÁVEL E RETORNÁVEL',
    icon: 'inventory_2',
    department: 'Armazém',
    manager: 'Roberto Silva',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI'
  },

  {
    id: 'auditorio',
    name: 'AUDITÓRIO',
    icon: 'co_present',
    department: 'Armazém',
    manager: 'Ana Paula',
    lastAudited: '09/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'cofre',
    name: 'COFRE',
    icon: 'lock',
    department: 'Armazém',
    manager: 'Aline Souza',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'portaria',
    name: 'PORTARIA',
    icon: 'meeting_room',
    department: 'Armazém',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
  },

  // --- ARMAZÉM BANHEIROS (Separados como solicitado) ---
  {
    id: 'banheiro_portaria_masc',
    name: 'Banheiro Portaria _Masc',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_armazem_mas',
    name: 'Banheiro Armazem _Mas',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Roberto Silva',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_armazem_fem',
    name: 'Banheiro Armazem _Fem',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Roberto Silva',
    lastAudited: '13/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'banheiro_externo_mascu',
    name: 'Banheiro Externo_Mascu',
    icon: 'wc',
    department: 'Banheiros',
    manager: 'Roberto Silva',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
  },

  // --- VEÍCULOS ---
  // Caminhões (24 Placas como solicitado)
  {
    id: 'caminhao_rwx_9e98',
    name: 'CAMINHÃO - RWX-9E98',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_qvz_0d74',
    name: 'CAMINHÃO - QVZ-0D74',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rxb_8a89',
    name: 'CAMINHÃO - RXB-8A89',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_qdu_7647',
    name: 'CAMINHÃO - QDU-7647',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_qvf_4359',
    name: 'CAMINHÃO - QVF-4359',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '09/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_qel_4953',
    name: 'CAMINHÃO - QEL-4953',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rwn_3f22',
    name: 'CAMINHÃO - RWN-3F22',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '08/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rwn_3f02',
    name: 'CAMINHÃO - RWN-3F02',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rxd_5f07',
    name: 'CAMINHÃO - RXD-5F07',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rxd_5e97',
    name: 'CAMINHÃO - RXD-5E97',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rxd_5e87',
    name: 'CAMINHÃO - RXD-5E87',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rxd_5e77',
    name: 'CAMINHÃO - RXD-5E77',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_rxd_5e67',
    name: 'CAMINHÃO - RXD-5E67',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szi4d24',
    name: 'CAMINHÃO - SZI4D24',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szi4d34',
    name: 'CAMINHÃO - SZI4D34',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '09/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szi4d44',
    name: 'CAMINHÃO - SZI4D44',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szr7a01',
    name: 'CAMINHÃO - SZR7A01',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szr7a11',
    name: 'CAMINHÃO - SZR7A11',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szr7a21',
    name: 'CAMINHÃO - SZR7A21',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_szr6j91',
    name: 'CAMINHÃO - SZR6J91',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_twg7f07',
    name: 'CAMINHÃO - TWG7F07',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_twa1g07',
    name: 'CAMINHÃO - TWA1G07',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_twa1g17',
    name: 'CAMINHÃO - TWA1G17',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'caminhao_twa1f97',
    name: 'CAMINHÃO - TWA1F97',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },

  // Carretas (15 Placas como solicitado)
  {
    id: 'carreta_rwv9i15_rxe2j85',
    name: 'CARRETA - RWV9I15/RXE2J85',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwv9h85_rxc3c25',
    name: 'CARRETA - RWV9H85/RXC3C25',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwv9h75_rxc3b95',
    name: 'CARRETA - RWV9H75/RXC3B95',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwv9h95_rxc3d45',
    name: 'CARRETA - RWV9H95/RXC3D45',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwv9i05_rxe2j95',
    name: 'CARRETA - RWV9I05/RXE2J95',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwv9h55_rxc3d75',
    name: 'CARRETA - RWV9H55/RXC3D75',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwv9h65_rxc3c45',
    name: 'CARRETA - RWV9H65/RXC3C45',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '08/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwk9g61_rws3c90',
    name: 'CARRETA - RWK9G61/RWS3C90',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwk9h01_rws3c80',
    name: 'CARRETA - RWK9H01/RWS3C80',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_rwk9h21_rws3d00',
    name: 'CARRETA - RWK9H21/RWS3D00',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_qvx8c88_qvt9c99',
    name: 'CARRETA - QVX8C88/QVT9C99',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_qvs7c50_qvx9c99',
    name: 'CARRETA - QVS7C50/QVX9C99',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_qvv8c88_qvx6c50',
    name: 'CARRETA - QVV8C88/QVX6C50',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '09/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_qvk9c99_qvl9i02',
    name: 'CARRETA - QVK9C99/QVL9I02',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carreta_tvt5d28',
    name: 'CARRETA - TVT5D28',
    icon: 'local_shipping',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },

  // Carros (5 Placas como solicitado)
  {
    id: 'carro_rww7e25',
    name: 'CARRO - RWW7E25',
    icon: 'directions_car',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carro_rww7e05',
    name: 'CARRO - RWW7E05',
    icon: 'directions_car',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carro_rww7d85',
    name: 'CARRO - RWW7D85',
    icon: 'directions_car',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carro_rxi2i57',
    name: 'CARRO - RXI2I57',
    icon: 'directions_car',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'carro_rwx7b10',
    name: 'CARRO - RWX7B10',
    icon: 'directions_car',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },

  // Motos (17 Placas como solicitado)
  {
    id: 'moto_qel8475',
    name: 'MOTO - QEL8475',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qem8333',
    name: 'MOTO - QEM8333',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qem8503',
    name: 'MOTO - QEM8503',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qel8425',
    name: 'MOTO - QEL8425',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '10/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qel8515',
    name: 'MOTO - QEL8515',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qem8463',
    name: 'MOTO - QEM8463',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '09/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qvc4681',
    name: 'MOTO - QVC4681',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qem8513',
    name: 'MOTO - QEM8513',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_rxj9d60',
    name: 'MOTO - RXJ9D60',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_rxh4b19',
    name: 'MOTO - RXH4B19',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_szd2a11',
    name: 'MOTO - SZD2A11',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_szl8e81',
    name: 'MOTO - SZL8E81',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_szv7i26',
    name: 'MOTO - SZV7I26',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qel8555',
    name: 'MOTO - QEL8555',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '11/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_qem8493',
    name: 'MOTO - QEM8493',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '12/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_szl0171',
    name: 'MOTO - SZL0171',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'moto_szt8h61',
    name: 'MOTO - SZT8H61',
    icon: 'two_wheeler',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },

  // Empilhadeiras (2 Placas como solicitado)
  {
    id: 'empilhadeira_emp_374',
    name: 'EMPILHADEIRA - EMP 374',
    icon: 'construction',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '13/07/2026',
    lastAuditor: 'Ricardo Souza',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'empilhadeira_emp_375',
    name: 'EMPILHADEIRA - EMP 375',
    icon: 'construction',
    department: 'Veículos',
    manager: 'Carlos Santos',
    lastAudited: '14/07/2026',
    lastAuditor: 'Audit User',
    visualReferenceUrl: 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
  }
];

export const initialAudits: Audit[] = [
  {
    id: 'audit-1',
    date: '14/07/2026',
    areaId: 'corredor_armazem',
    auditor: 'Audit User',
    scores: {
      seiri: 10,
      seiton: 5,
      seiso: 10,
      seiketsu: 5,
      shitsuke: 10
    },
    totalScore: 40,
    percentage: 80,
    comments: 'O corredor do armazém apresenta pallets vazios obstruindo temporariamente a passagem. Outras pilhas de pallets estão extremamente organizadas e limpas.',
    status: 'Conforme'
  },
  {
    id: 'audit-2',
    date: '13/07/2026',
    areaId: 'recepcao_adm',
    auditor: 'Ricardo Souza',
    scores: {
      seiri: 10,
      seiton: 10,
      seiso: 10,
      seiketsu: 10,
      shitsuke: 5
    },
    totalScore: 45,
    percentage: 90,
    comments: 'A recepção administrativa está impecável e organizada. Alguns fios soltos foram identificados atrás do balcão de atendimento.',
    status: 'Conforme'
  },
  {
    id: 'audit-3',
    date: '14/07/2026',
    areaId: 'caminhao_rwx_9e98',
    auditor: 'Audit User',
    scores: {
      seiri: 10,
      seiton: 10,
      seiso: 5,
      seiketsu: 10,
      shitsuke: 10
    },
    totalScore: 45,
    percentage: 90,
    comments: 'Caminhão com check-list de campo preenchido corretamente. Necessita reforçar limpeza externa da frota.',
    status: 'Conforme'
  },
  {
    id: 'audit-4',
    date: '14/07/2026',
    areaId: 'sala_gestao',
    auditor: 'Audit User',
    scores: {
      seiri: 10,
      seiton: 10,
      seiso: 10,
      seiketsu: 5,
      shitsuke: 10
    },
    totalScore: 45,
    percentage: 90,
    comments: 'Sala de gestão muito organizada. Identificado quadro visual com algumas atualizações atrasadas.',
    status: 'Conforme'
  },
  {
    id: 'audit-5',
    date: '14/07/2026',
    areaId: 'cozinha',
    auditor: 'Audit User',
    scores: {
      seiri: 5,
      seiton: 5,
      seiso: 5,
      seiketsu: 5,
      shitsuke: 5
    },
    totalScore: 25,
    percentage: 50,
    comments: 'Pia molhada e resíduos de alimentos não descartados adequadamente. Necessário treinamento em boas práticas de limpeza.',
    status: 'Crítico'
  }
];

export const initialPendingActions: PendingAction[] = [
  {
    id: 'action-1',
    areaId: 'corredor_armazem',
    areaName: 'CORREDOR - ARMAZÉM',
    description: 'Corredor do armazém obstruído com pallets de madeira vazios acumulados.',
    severity: 'Crítico',
    dateCreated: '14/07/2026',
    resolved: false
  },
  {
    id: 'action-2',
    areaId: 'cozinha',
    areaName: 'COZINHA',
    description: 'Limpeza geral profunda na área de preparo de alimentos e pia.',
    severity: 'Alerta',
    dateCreated: '14/07/2026',
    resolved: false
  },
  {
    id: 'action-3',
    areaId: 'recepcao_adm',
    areaName: 'RECEPÇÃO ADM',
    description: 'Fixar e organizar fiação solta de rede e energia sob o balcão da recepção.',
    severity: 'Alerta',
    dateCreated: '13/07/2026',
    resolved: false
  }
];

export const availableUsers: UserProfile[] = [
  {
    name: 'Ricardo Souza',
    role: 'Diretor de Ops',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuArutaexBcREOYBDdzL0XedGP41iGki-fzwhlqFQNWrixsVMU6Tp0cVSF2I30iS7RJhNSWcvSeNa-HmsoMBqRgwBWMs5mVIjLL8QjVoAI1l8EuZAFD6sSoPhrB1Ps4OaquIjxf0UMM-hDXjOr1yXEGapq0ao60v1H5lmTw2UnSoEGwKlvSS_sBFMSyhJVM8DazHtC55sWJj8FXoz30KNlMhbT3ydJQIHSIhswqeDYhd1ZlIDQA9Y4fJ12plQoTJBh42xxm8SMmVhrc'
  },
  {
    name: 'Audit User',
    role: 'Supervisor Nível 1',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBI25MrTkFBT9gX0gcjBL7ydTIVwrLXTljD6nXOxQruNfhfAQnOlyjsdc4FOqFPSbJf8Ur12Ix5hduE3YATTYz7ujph3Zxlv4XhRHh5ScgsjDJ7haEGS6OIQeL-RzvuJzEWPMhYn0I4QmonoiKzm3DRQW4zn2KMox7sqw41cC5s1CbggAluGpDv5wanJmUV1KG05Kd0X4fDxM2xHVNqEaD9OW6ZPlk8pNGe8Gpp1Ia89iS-g11YKSUoZVbRbUMzVAYEeZlbX3LOG8s'
  }
];
