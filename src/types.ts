export interface Area {
  id: string;
  name: string;
  icon: string; // e.g. "commute", "business", "warehouse", "wc", "restaurant"
  department: string;
  manager: string;
  lastAudited?: string;
  lastAuditor?: string;
  visualReferenceUrl: string;
  scheduledDate?: string;
}

export interface AuditScores {
  seiri: number;     // Utilização (0, 5, 10)
  seiton: number;    // Arrumação (0, 5, 10)
  seiso: number;     // Limpeza (0, 5, 10)
  seiketsu: number;  // Padronização (0, 5, 10)
  shitsuke: number;  // Disciplina (0, 5, 10)
}

export interface Audit {
  id: string;
  date: string;
  areaId: string;
  auditor: string;
  scores: AuditScores;
  totalScore: number;  // sum of scores (0 - 50)
  percentage: number;  // (totalScore / 50) * 100
  comments: string;
  photoUrl?: string; // Data URL or external link
  status: 'Conforme' | 'Alerta' | 'Crítico' | 'Justificada';
  answers?: Record<string, 'Sim' | 'Não'>;
  isJustified?: boolean;
  justificationReason?: string;
}

export interface PendingAction {
  id: string;
  areaId: string;
  areaName: string;
  description: string;
  severity: 'Crítico' | 'Alerta';
  dateCreated: string;
  resolved: boolean;
  resolvedDate?: string;
  resolution?: string;
}

export interface UserProfile {
  name: string;
  role: string;
  avatarUrl: string;
  password?: string;
}
