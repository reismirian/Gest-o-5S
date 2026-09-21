import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Area, Audit, PendingAction, UserProfile, AuditScores } from './types';
import { initialAreas, initialAudits, initialPendingActions, availableUsers } from './mockData';
import { getTemplateForArea } from './questions';
import RadarChart5S from './components/RadarChart5S';
import BarChart5S from './components/BarChart5S';
import MonthlyTrendChart from './components/MonthlyTrendChart';
import AreaModal from './components/AreaModal';
import AuditDetailsModal from './components/AuditDetailsModal';
import PendingActionsModal from './components/PendingActionsModal';
import CreateActionPlanModal from './components/CreateActionPlanModal';
import MonthlyReportModal from './components/MonthlyReportModal';
import { 
  isSupabaseConfigured, 
  supabase, 
  fetchAreas, 
  saveArea, 
  fetchAudits, 
  saveAudit, 
  fetchPendingActions, 
  savePendingAction, 
  fetchUserProfiles, 
  saveUserProfile,
  fetchAuditPhoto
} from './lib/supabase';

const safeLocalStorageSet = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Erro de cota de armazenamento local excedida para a chave "${key}":`, error);
    
    // Se o erro for na chave de auditorias, tentamos limpar as fotos antigas de forma progressiva para liberar espaço
    if (key === '5s_audits') {
      try {
        const auditsList = JSON.parse(value);
        if (Array.isArray(auditsList)) {
          let cleanedAudits = [...auditsList];
          let strippedCount = 0;
          
          // Vamos varrer as auditorias e remover as fotos de forma progressiva (começando do início, as mais antigas)
          for (let i = 0; i < cleanedAudits.length; i++) {
            if (cleanedAudits[i].photoUrl) {
              cleanedAudits[i] = { ...cleanedAudits[i], photoUrl: undefined };
              strippedCount++;
              try {
                localStorage.setItem('5s_audits', JSON.stringify(cleanedAudits));
                console.log(`Espaço liberado com sucesso em 5s_audits! Removidas fotos de ${strippedCount} auditoria(s) mais antiga(s).`);
                return; // Resolvido com sucesso!
              } catch (innerError) {
                // Se continuar falhando, continua removendo fotos adicionais
              }
            }
          }
          
          // Se ainda falhar mesmo removendo todas as fotos, limitamos a quantidade de auditorias (mantendo apenas as 12 mais recentes)
          if (cleanedAudits.length > 12) {
            cleanedAudits = cleanedAudits.slice(-12);
            try {
              localStorage.setItem('5s_audits', JSON.stringify(cleanedAudits));
              console.log('Espaço crítico! Mantidas apenas as 12 auditorias mais recentes em 5s_audits.');
              return;
            } catch (innerError) {
              // Falha contínua
            }
          }
          
          // Fallback supremo: Salvar sem nenhuma foto
          const noPhotos = auditsList.map(a => ({ ...a, photoUrl: undefined }));
          try {
            localStorage.setItem('5s_audits', JSON.stringify(noPhotos));
            console.log('Salvas todas as auditorias sem fotos devido a limitação extrema de armazenamento.');
          } catch (finalError) {
            console.error('Incapaz de salvar auditorias mesmo sem fotos:', finalError);
          }
        }
      } catch (parseError) {
        console.error('Erro ao processar auditorias para liberação de espaço:', parseError);
      }
    }
  }
};

export const isSeptemberAudit = (dateStr: string): boolean => {
  if (!dateStr) return false;
  const str = String(dateStr).toLowerCase().trim();
  if (str.includes('setembro')) return true;
  const partsSlash = str.split('/');
  if (partsSlash.length === 3) {
    const month = parseInt(partsSlash[1], 10);
    return month === 9;
  }
  const partsHyphen = str.split('-');
  if (partsHyphen.length === 3) {
    if (partsHyphen[0].length === 4) {
      const month = parseInt(partsHyphen[1], 10);
      return month === 9;
    } else {
      const month = parseInt(partsHyphen[1], 10);
      return month === 9;
    }
  }
  return false;
};

export default function App() {
  // --- Persistent States (LocalStorage) ---
  const [areas, setAreas] = useState<Area[]>(() => {
    const saved = localStorage.getItem('5s_areas');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0 && (!parsed.some((a: any) => a.id === 'sala_pecas') || !parsed.some((a: any) => a.id === 'retorno_rota') || !parsed.some((a: any) => a.id === 'motos') || !parsed.some((a: any) => a.department === 'Banheiros') || parsed.some((a: any) => a.id === 'refugio'))) {
          safeLocalStorageSet('5s_areas', JSON.stringify(initialAreas));
          return initialAreas;
        }
        return parsed;
      } catch (e) {
        return initialAreas;
      }
    }
    return initialAreas;
  });

  const [audits, setAudits] = useState<Audit[]>(() => {
    const saved = localStorage.getItem('5s_audits');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Desconsiderar auditorias de setembro
          const valid = parsed.filter((a: Audit) => !isSeptemberAudit(a.date));
          if (valid.length > 0 && !valid.some((a: any) => a.areaId === 'corredor_armazem')) {
            return initialAudits.filter(a => !isSeptemberAudit(a.date));
          }
          if (valid.length > 0) return valid;
        }
        return initialAudits.filter(a => !isSeptemberAudit(a.date));
      } catch (e) {
        return initialAudits.filter(a => !isSeptemberAudit(a.date));
      }
    }
    return initialAudits.filter(a => !isSeptemberAudit(a.date));
  });

  const [pendingActions, setPendingActions] = useState<PendingAction[]>(() => {
    const saved = localStorage.getItem('5s_pending_actions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0 && !parsed.some((a: any) => a.areaId === 'corredor_armazem')) {
          return initialPendingActions;
        }
        return parsed;
      } catch (e) {
        return initialPendingActions;
      }
    }
    return initialPendingActions;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('5s_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return availableUsers[0];
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('5s_authenticated') === 'true';
  });

  const [userCredentials, setUserCredentials] = useState<Record<string, { password?: string; role: string; avatarUrl?: string }>>(() => {
    const saved = localStorage.getItem('5s_user_credentials');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {};
  });

  // Sync to localStorage
  useEffect(() => {
    safeLocalStorageSet('5s_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    safeLocalStorageSet('5s_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    safeLocalStorageSet('5s_user_credentials', JSON.stringify(userCredentials));
  }, [userCredentials]);

  useEffect(() => {
    safeLocalStorageSet('5s_areas', JSON.stringify(areas));
  }, [areas]);

  // Limpeza proativa de auditorias de setembro (desconsideradas pelo sistema)
  useEffect(() => {
    setAudits(prev => {
      const filtered = prev.filter(a => !isSeptemberAudit(a.date));
      if (filtered.length !== prev.length) {
        const lite = filtered.map(a => ({ ...a, photoUrl: undefined }));
        safeLocalStorageSet('5s_audits', JSON.stringify(lite));
        return filtered;
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    // Para economizar espaço e evitar QuotaExceededError, removemos a foto (base64) antes de salvar no localStorage
    // Garantir que auditorias de setembro continuem desconsideradas
    const liteAudits = audits
      .filter(a => !isSeptemberAudit(a.date))
      .map(a => ({ ...a, photoUrl: undefined }));
    safeLocalStorageSet('5s_audits', JSON.stringify(liteAudits));
  }, [audits]);

  useEffect(() => {
    safeLocalStorageSet('5s_pending_actions', JSON.stringify(pendingActions));
  }, [pendingActions]);

  const [pendingJustifications, setPendingJustifications] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('5s_pending_justifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return {};
      }
    }
    return {};
  });

  const [pendingSearchQuery, setPendingSearchQuery] = useState('');
  const [pendingDeptFilter, setPendingDeptFilter] = useState<'Todos' | 'Administrativas' | 'Armazém' | 'Banheiros' | 'Veículos'>('Todos');
  const [tempJustifications, setTempJustifications] = useState<Record<string, string>>({});
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    safeLocalStorageSet('5s_pending_justifications', JSON.stringify(pendingJustifications));
  }, [pendingJustifications]);

  const loadFromSupabase = async () => {
    if (!isSupabaseConfigured) return;
    console.log('Sincronizando dados com o Supabase...');
    
    const dbAreas = await fetchAreas();
    if (dbAreas === null) {
      setSupabaseError('Não foi possível conectar às tabelas do Supabase.');
      return;
    } else {
      setSupabaseError(null);
    }

    if (dbAreas.length === 0) {
      console.log('Semeando áreas padrão no Supabase...');
      for (const area of areas) {
        await saveArea(area);
      }
    } else {
      setAreas(dbAreas);
    }
    
    const dbAudits = await fetchAudits();
    if (dbAudits) {
      setAudits(dbAudits.filter(a => !isSeptemberAudit(a.date)));
    }
    
    const dbPendingActions = await fetchPendingActions();
    if (dbPendingActions) {
      setPendingActions(dbPendingActions);
    }
    
    const dbUsers = await fetchUserProfiles();
    if (dbUsers === null || dbUsers.length === 0) {
      console.log('Semeando perfis padrão no Supabase...');
      const r1 = {
        name: 'Ricardo Souza',
        role: 'Diretor de Ops',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuArutaexBcREOYBDdzL0XedGP41iGki-fzwhlqFQNWrixsVMU6Tp0cVSF2I30iS7RJhNSWcvSeNa-HmsoMBqRgwBWMs5mVIjLL8QjVoAI1l8EuZAFD6sSoPhrB1Ps4OaquIjxf0UMM-hDXjOr1yXEGapq0ao60v1H5lmTw2UnSoEGwKlvSS_sBFMSyhJVM8DazHtC55sWJj8FXoz30KNlMhbT3ydJQIHSIhswqeDYhd1ZlIDQA9Y4fJ12plQoTJBh42xxm8SMmVhrc'
      };
      const r2 = {
        name: 'Audit User',
        role: 'Supervisor Nível 1',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBI25MrTkFBT9gX0gcjBL7ydTIVwrLXTljD6nXOxQruNfhfAQnOlyjsdc4FOqFPSbJf8Ur12Ix5hduE3YATTYz7ujph3Zxlv4XhRHh5ScgsjDJ7haEGS6OIQeL-RzvuJzEWPMhYn0I4QmonoiKzm3DRQW4zn2KMox7sqw41cC5s1CbggAluGpDv5wanJmUV1KG05Kd0X4fDxM2xHVNqEaD9OW6ZPlk8pNGe8Gpp1Ia89iS-g11YKSUoZVbRbUMzVAYEeZlbX3LOG8s'
      };
      await saveUserProfile(r1, '123');
      await saveUserProfile(r2, '123');
      setUserCredentials({
        'Ricardo Souza': { role: r1.role, avatarUrl: r1.avatarUrl, password: '123' },
        'Audit User': { role: r2.role, avatarUrl: r2.avatarUrl, password: '123' }
      });
    } else {
      setUserCredentials(prev => {
        const updated = { ...prev };
        dbUsers.forEach(u => {
          updated[u.name] = {
            role: u.role,
            avatarUrl: u.avatarUrl,
            password: u.password || '123'
          };
        });
        return updated;
      });
    }
  };

  // Load initial data from Supabase if configured
  useEffect(() => {
    loadFromSupabase();
  }, []);

  // --- UI Layout & Routing States ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'areas' | 'nova-auditoria' | 'planos-acao' | 'historico'>('dashboard');
  const [selectedDepartment, setSelectedDepartment] = useState<'Administrativas' | 'Armazém' | 'Veículos' | 'Banheiros'>('Armazém');
  const [selectedAreaId, setSelectedAreaId] = useState<string>('corredor_armazem');
  const [areasVehicleFilter, setAreasVehicleFilter] = useState<'Todos' | 'Caminhão' | 'Carreta' | 'Carro' | 'Moto' | 'Empilhadeira'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Conforme' | 'Alerta' | 'Crítico'>('Todos');
  const [selectedMonthFilter, setSelectedMonthFilter] = useState<string>('Todos');
  const [showNotification, setShowNotification] = useState<string | null>(null);

  const isSupervisor = currentUser.role.toLowerCase().includes('supervisor');

  const handleTabChange = (tab: 'dashboard' | 'areas' | 'nova-auditoria' | 'planos-acao' | 'historico') => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  // Force Supervisor to stay in Nova Auditoria tab
  useEffect(() => {
    if (isSupervisor && activeTab !== 'nova-auditoria') {
      setActiveTab('nova-auditoria');
    }
  }, [currentUser, activeTab, isSupervisor]);

  // --- Action Plans Screen States ---
  const [plansSearchQuery, setPlansSearchQuery] = useState('');
  const [plansStatusFilter, setPlansStatusFilter] = useState<'Todos' | 'Pendentes' | 'Resolvidos'>('Todos');
  const [plansSeverityFilter, setPlansSeverityFilter] = useState<'Todos' | 'Crítico' | 'Alerta'>('Todos');
  const [plansAreaFilter, setPlansAreaFilter] = useState('Todas');
  const [actionResolutionText, setActionResolutionText] = useState<Record<string, string>>({});
  const [isCreatePlanModalOpen, setIsCreatePlanModalOpen] = useState(false);

  // --- Modals States ---
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [isPendingModalOpen, setIsPendingModalOpen] = useState(false);
  const [selectedAuditForDetails, setSelectedAuditForDetails] = useState<Audit | null>(null);
  const [isAuditDetailsModalOpen, setIsAuditDetailsModalOpen] = useState(false);
  const [isMonthlyReportModalOpen, setIsMonthlyReportModalOpen] = useState(false);

  const handleOpenAuditDetails = async (audit: Audit) => {
    setSelectedAuditForDetails(audit);
    setIsAuditDetailsModalOpen(true);
    
    if (!audit.photoUrl && isSupabaseConfigured) {
      const photo = await fetchAuditPhoto(audit.id);
      if (photo) {
        setSelectedAuditForDetails(prev => prev && prev.id === audit.id ? { ...prev, photoUrl: photo } : prev);
        setAudits(prev => prev.map(a => a.id === audit.id ? { ...a, photoUrl: photo } : a));
      }
    }
  };

  // --- New Audit Form State ---
  const [formAreaId, setFormAreaId] = useState('corredor_armazem');
  const [formDepartment, setFormDepartment] = useState<'Administrativas' | 'Armazém' | 'Banheiros' | 'Veículos'>('Armazém');
  const [formVehicleType, setFormVehicleType] = useState<'caminhao' | 'carreta' | 'carro' | 'moto'>('caminhao');
  const [formAuditor, setFormAuditor] = useState(currentUser.name);
  const [formDate, setFormDate] = useState(() => {
    const now = new Date();
    // Como auditorias de setembro estão desconsideradas, sugerir data válida fora de setembro
    if (now.getMonth() === 8 && now.getFullYear() === 2026) {
      return '2026-07-14';
    }
    return now.toISOString().split('T')[0];
  });

  // Synchronize department and vehicle type when formAreaId is updated from outside
  useEffect(() => {
    const area = areas.find(a => a.id === formAreaId);
    if (area) {
      setFormDepartment(area.department as any);
      if (area.department === 'Veículos') {
        const nameUpper = area.name.toUpperCase();
        if (nameUpper.includes('CAMINHÃO')) setFormVehicleType('caminhao');
        else if (nameUpper.includes('CARRETA')) setFormVehicleType('carreta');
        else if (nameUpper.includes('CARRO')) setFormVehicleType('carro');
        else if (nameUpper.includes('MOTO')) setFormVehicleType('moto');
      }
    }
  }, [formAreaId, areas]);
  const [formScores, setFormScores] = useState<AuditScores>({
    seiri: 10,
    seiton: 5,
    seiso: 10,
    seiketsu: 5,
    shitsuke: 5
  });
  const [formComments, setFormComments] = useState('');
  const [formPhotoUrl, setFormPhotoUrl] = useState<string | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, 'Sim' | 'Não'>>({});

  // Reset/Initialize questions when formAreaId changes
  useEffect(() => {
    const area = areas.find(a => a.id === formAreaId) || areas[0];
    if (area) {
      const template = getTemplateForArea(area.id, area.department);
      const initialAnswers: Record<string, 'Sim' | 'Não'> = {};
      template.questions.forEach((q) => {
        initialAnswers[q.id] = q.positiveAnswer;
      });
      setQuestionAnswers(initialAnswers);
    }
  }, [formAreaId, areas]);

  // Recalculate 5S scores when questionAnswers changes
  useEffect(() => {
    const area = areas.find(a => a.id === formAreaId) || areas[0];
    if (!area) return;
    const template = getTemplateForArea(area.id, area.department);

    const pillars: ('seiri' | 'seiton' | 'seiso' | 'seiketsu' | 'shitsuke')[] = ['seiri', 'seiton', 'seiso', 'seiketsu', 'shitsuke'];
    const newScores: AuditScores = {
      seiri: 10,
      seiton: 10,
      seiso: 10,
      seiketsu: 10,
      shitsuke: 10
    };

    pillars.forEach((p) => {
      const pQuestions = template.questions.filter(q => q.pillar === p);
      if (pQuestions.length === 0) {
        newScores[p] = 10;
        return;
      }
      const compliantCount = pQuestions.filter(q => questionAnswers[q.id] === q.positiveAnswer).length;
      newScores[p] = Math.round((compliantCount / pQuestions.length) * 10);
    });

    setFormScores(newScores);
  }, [questionAnswers, formAreaId, areas]);

  // Update auditor input when active profile changes
  useEffect(() => {
    setFormAuditor(currentUser.name);
  }, [currentUser]);

  // --- Calculations for Dashboard ---
  const monthNamesPT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const getMonthAndYearFromDateStr = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return {
        month: parseInt(parts[1], 10) - 1,
        year: parseInt(parts[2], 10)
      };
    }
    const partsHyphen = dateStr.split('-');
    if (partsHyphen.length === 3) {
      return {
        month: parseInt(partsHyphen[1], 10) - 1,
        year: parseInt(partsHyphen[0], 10)
      };
    }
    return null;
  };

  const getAuditMonthYearLabel = (dateStr: string) => {
    const my = getMonthAndYearFromDateStr(dateStr);
    if (!my) return 'Outro';
    return `${monthNamesPT[my.month]}/${my.year}`;
  };

  const availableMonths = useMemo(() => {
    return (Array.from(
      new Set(
        audits
          .filter(a => !isSeptemberAudit(a.date))
          .map(a => getAuditMonthYearLabel(a.date))
      )
    ) as string[])
    .filter(m => !m.toLowerCase().includes('setembro'))
    .sort((a, b) => {
      const parseMY = (str: string) => {
        const parts = str.split('/');
        if (parts.length !== 2) return 0;
        const mIdx = monthNamesPT.indexOf(parts[0]);
        const y = parseInt(parts[1], 10);
        return y * 12 + mIdx;
      };
      return parseMY(a) - parseMY(b);
    });
  }, [audits]);

  const dashboardAudits = useMemo(() => {
    const validAudits = audits.filter(a => !isSeptemberAudit(a.date));
    return selectedMonthFilter === 'Todos'
      ? validAudits
      : validAudits.filter(a => getAuditMonthYearLabel(a.date) === selectedMonthFilter);
  }, [audits, selectedMonthFilter]);

  // Evaluated audits (excluding justified/dispensadas from score averages)
  const evaluableDashboardAudits = useMemo(() => {
    return dashboardAudits.filter(a => !a.isJustified && a.status !== 'Justificada');
  }, [dashboardAudits]);

  // Average company-wide score (excludes justified)
  const companyScore = Math.round(
    evaluableDashboardAudits.length > 0
      ? (evaluableDashboardAudits.reduce((acc, curr) => acc + curr.percentage, 0) / evaluableDashboardAudits.length)
      : 0
  );

  const currentMonth = new Date().getMonth(); // 0-11
  const currentYear = new Date().getFullYear();

  // Latest audited month calculation (desconsiderando auditorias de setembro)
  const latestAuditedMonthLabel = useMemo(() => {
    if (selectedMonthFilter !== 'Todos' && !selectedMonthFilter.toLowerCase().includes('setembro')) {
      return selectedMonthFilter;
    }
    if (availableMonths.length > 0) {
      return availableMonths[availableMonths.length - 1];
    }
    return 'Julho/2026';
  }, [selectedMonthFilter, availableMonths]);

  // Audits in the latest audited month (excluding justified and September)
  const latestMonthAudits = useMemo(() => {
    return audits.filter(a => {
      if (a.isJustified || a.status === 'Justificada' || isSeptemberAudit(a.date)) return false;
      return getAuditMonthYearLabel(a.date) === latestAuditedMonthLabel;
    });
  }, [audits, latestAuditedMonthLabel]);

  // Average general audit score of the latest month
  const latestMonthScore = useMemo(() => {
    if (latestMonthAudits.length === 0) return 0;
    const total = latestMonthAudits.reduce((acc, curr) => acc + curr.percentage, 0);
    return Math.round(total / latestMonthAudits.length);
  }, [latestMonthAudits]);

  // Most recent audit date in the month
  const latestMonthMostRecentAudit = useMemo(() => {
    if (latestMonthAudits.length === 0) return null;
    return [...latestMonthAudits].sort((a, b) => {
      const [da, ma, ya] = a.date.split('/').map(Number);
      const [db, mb, yb] = b.date.split('/').map(Number);
      const dateA = new Date(ya || 2026, (ma || 1) - 1, da || 1).getTime();
      const dateB = new Date(yb || 2026, (mb || 1) - 1, db || 1).getTime();
      return dateB - dateA;
    })[0];
  }, [latestMonthAudits]);

  const latestMonthStatus = latestMonthScore >= 80 ? 'Conforme' : latestMonthScore >= 60 ? 'Alerta' : 'Crítico';

  // Latest single audit details for fallback
  const latestAudit = audits.find(a => !a.isJustified && a.status !== 'Justificada' && !isSeptemberAudit(a.date)) || audits[0];

  const auditsThisMonth = audits.filter(a => {
    if (isSeptemberAudit(a.date)) return false;
    const my = getMonthAndYearFromDateStr(a.date);
    return my && my.month === currentMonth && my.year === currentYear;
  });

  // Compliance rate: percentage of audits with score >= 70% (35/50)
  const complianceRate = evaluableDashboardAudits.length > 0
    ? Number(((evaluableDashboardAudits.filter(a => a.percentage >= 70).length / evaluableDashboardAudits.length) * 100).toFixed(1))
    : 0;

  // Average per pillar
  const calculatePillarAverage = (key: keyof AuditScores) => {
    if (evaluableDashboardAudits.length === 0) return 0;
    const sum = evaluableDashboardAudits.reduce((acc, curr) => acc + curr.scores[key], 0);
    // Convert 0-10 score to 0-100 percentage
    return Math.round((sum / (evaluableDashboardAudits.length * 10)) * 100);
  };

  const pillarAverages = {
    seiri: calculatePillarAverage('seiri'),
    seiton: calculatePillarAverage('seiton'),
    seiso: calculatePillarAverage('seiso'),
    seiketsu: calculatePillarAverage('seiketsu'),
    shitsuke: calculatePillarAverage('shitsuke'),
  };

  // Top 5 areas with highest average score (with vehicles grouped by general category, not individual plates)
  const vehicleCategories = [
    { key: 'Caminhão', name: 'Caminhões', icon: 'local_shipping' },
    { key: 'Carreta', name: 'Carretas', icon: 'local_shipping' },
    { key: 'Carro', name: 'Carros', icon: 'directions_car' },
    { key: 'Moto', name: 'Motos', icon: 'two_wheeler' },
    { key: 'Empilhadeira', name: 'Empilhadeiras', icon: 'forklift' }
  ];

  const nonVehicleTopCandidates = areas
    .filter(area => area.department !== 'Veículos')
    .map(area => {
      const areaAudits = evaluableDashboardAudits.filter(a => a.areaId === area.id);
      if (areaAudits.length === 0) return { ...area, avgScore: -1 };
      const sum = areaAudits.reduce((acc, curr) => acc + curr.percentage, 0);
      return { ...area, avgScore: Math.round(sum / areaAudits.length) };
    })
    .filter(a => a.avgScore >= 0);

  const vehicleTopCandidates = vehicleCategories.map(category => {
    const categoryAreas = areas.filter(a => a.department === 'Veículos' && a.name.toUpperCase().includes(category.key.toUpperCase()));
    const categoryAreaIds = categoryAreas.map(a => a.id);
    const categoryAudits = evaluableDashboardAudits.filter(a => categoryAreaIds.includes(a.areaId));
    
    if (categoryAudits.length === 0) {
      return {
        id: `vehicle_cat_${category.key.toLowerCase()}`,
        name: category.name,
        department: 'Veículos',
        icon: category.icon,
        manager: 'Supervisor Frota',
        avgScore: -1
      };
    }
    
    const sum = categoryAudits.reduce((acc, curr) => acc + curr.percentage, 0);
    return {
      id: `vehicle_cat_${category.key.toLowerCase()}`,
      name: category.name,
      department: 'Veículos',
      icon: category.icon,
      manager: 'Supervisor Frota',
      avgScore: Math.round(sum / categoryAudits.length)
    };
  }).filter(c => c.avgScore >= 0);

  const topAreas = [...nonVehicleTopCandidates, ...vehicleTopCandidates]
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 5);

  // --- Handlers ---
  const handleAddNewArea = (newArea: Area) => {
    setAreas([...areas, newArea]);
    if (isSupabaseConfigured) {
      saveArea(newArea);
    }
    triggerToast(`Área "${newArea.name}" configurada com sucesso!`);
  };

  const handleResolveAction = (actionId: string, resolutionText?: string) => {
    const todayStr = new Date().toLocaleDateString('pt-BR');
    const updated = pendingActions.map((act) =>
      act.id === actionId
        ? { ...act, resolved: true, resolvedDate: todayStr, resolution: resolutionText || 'Concluído pelo responsável' }
        : act
    );
    setPendingActions(updated);
    
    if (isSupabaseConfigured) {
      const target = updated.find(act => act.id === actionId);
      if (target) savePendingAction(target);
    }
    triggerToast('Não-conformidade marcada como resolvida com sucesso!');
  };

  const handleCreateActionPlan = (description: string, severity: 'Crítico' | 'Alerta', areaId: string) => {
    const area = areas.find(a => a.id === areaId);
    if (!area) return;
    const formattedDate = new Date().toLocaleDateString('pt-BR');
    const newAction: PendingAction = {
      id: `action-${Date.now()}`,
      areaId,
      areaName: area.name,
      description,
      severity,
      dateCreated: formattedDate,
      resolved: false
    };
    setPendingActions([newAction, ...pendingActions]);
    if (isSupabaseConfigured) {
      savePendingAction(newAction);
    }
    triggerToast('Plano de ação criado com sucesso!');
  };

  const handleNewAuditSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let formattedDate = formDate;
    if (formDate && formDate.includes('-')) {
      const [y, m, d] = formDate.split('-');
      if (y && m && d) {
        formattedDate = `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
      }
    }

    if (isSeptemberAudit(formattedDate)) {
      triggerToast('Auditorias com data em Setembro estão desconsideradas pelo sistema. Por favor, selecione outra data.');
      return;
    }

    // Check if an audit already exists for this area in the same month/year (1 audit per area per month rule)
    const targetMonthYear = getMonthAndYearFromDateStr(formattedDate);
    const existingAuditInSameMonth = audits.find(a => {
      if (a.areaId !== formAreaId) return false;
      if (a.isJustified || a.status === 'Justificada') return false;
      const my = getMonthAndYearFromDateStr(a.date);
      return my && targetMonthYear && my.month === targetMonthYear.month && my.year === targetMonthYear.year;
    });

    if (existingAuditInSameMonth) {
      const targetAreaName = areas.find(a => a.id === formAreaId)?.name || 'Área';
      const monthLabel = targetMonthYear ? `${monthNamesPT[targetMonthYear.month]}/${targetMonthYear.year}` : 'neste mês';
      triggerToast(`Limite Mensal: "${targetAreaName}" já possui auditoria realizada em ${existingAuditInSameMonth.date} (${monthLabel}).`);
      return;
    }

    const total = (Object.values(formScores) as number[]).reduce((a, b) => a + b, 0);
    const percentage = (total / 50) * 100;

    let status: 'Conforme' | 'Alerta' | 'Crítico' = 'Conforme';
    if (percentage < 60) status = 'Crítico';
    else if (percentage < 80) status = 'Alerta';

    const newAudit: Audit = {
      id: `audit-${Date.now()}`,
      date: formattedDate,
      areaId: formAreaId,
      auditor: formAuditor || currentUser.name,
      scores: { ...formScores },
      totalScore: total,
      percentage,
      comments: formComments,
      photoUrl: formPhotoUrl,
      status,
      answers: { ...questionAnswers }
    };

    // Auto-generate Action Items for low-score pillars (<= 5 points)
    const lowScorePillars = (Object.entries(formScores) as [string, number][]).filter(([_, score]) => score <= 5);
    const newActions: PendingAction[] = lowScorePillars.map(([pillar, score]) => {
      const pillarNames: Record<string, string> = {
        seiri: 'Sensos de Utilização (Seiri)',
        seiton: 'Senso de Organização (Seiton)',
        seiso: 'Senso de Limpeza (Seiso)',
        seiketsu: 'Senso de Padronização (Seiketsu)',
        shitsuke: 'Senso de Disciplina (Shitsuke)',
      };
      const selectedAreaName = areas.find(a => a.id === formAreaId)?.name || 'Área';
      return {
        id: `action-${Date.now()}-${pillar}`,
        areaId: formAreaId,
        areaName: selectedAreaName,
        description: `Melhoria necessária em ${pillarNames[pillar]}. Nota registrada: ${score} pts. Observações: ${formComments || 'Nenhuma'}`,
        severity: score === 0 ? 'Crítico' : 'Alerta',
        dateCreated: formattedDate,
        resolved: false
      };
    });

    setAudits([newAudit, ...audits]);
    if (isSupabaseConfigured) {
      saveAudit(newAudit);
    }

    if (newActions.length > 0) {
      setPendingActions([...newActions, ...pendingActions]);
      if (isSupabaseConfigured) {
        newActions.forEach(act => savePendingAction(act));
      }
    }

    // Update Area Last Audit metrics
    const targetArea = areas.find(a => a.id === formAreaId);
    if (targetArea) {
      const updatedArea = {
        ...targetArea,
        lastAudited: formattedDate,
        lastAuditor: formAuditor || currentUser.name
      };
      setAreas(areas.map((a) => a.id === formAreaId ? updatedArea : a));
      if (isSupabaseConfigured) {
        saveArea(updatedArea);
      }
    }

    // Show beautiful toast and redirect
    triggerToast(`Auditoria realizada! Score obtido: ${total}/50 (${percentage}%)`);
    setActiveTab('dashboard');

    // Reset Form
    setFormComments('');
    setFormPhotoUrl(undefined);
    setFormScores({
      seiri: 10,
      seiton: 10,
      seiso: 10,
      seiketsu: 10,
      shitsuke: 10
    });
  };

  const handleDeleteAudit = (auditId: string) => {
    if (confirm('Tem certeza que deseja remover este registro de auditoria?')) {
      const deletedAudit = audits.find(a => a.id === auditId);
      setAudits(prev => {
        const nextAudits = prev.filter(a => a.id !== auditId);
        if (deletedAudit) {
          const areaAudits = nextAudits.filter(a => a.areaId === deletedAudit.areaId);
          const latestAreaAudit = areaAudits[0];
          setAreas(prevAreas => prevAreas.map(a => {
            if (a.id === deletedAudit.areaId) {
              return {
                ...a,
                lastAudited: latestAreaAudit ? latestAreaAudit.date : 'Nunca',
                lastScore: latestAreaAudit ? latestAreaAudit.percentage : 0,
              };
            }
            return a;
          }));
        }
        return nextAudits;
      });

      if (selectedAuditForDetails?.id === auditId) {
        setSelectedAuditForDetails(null);
      }

      if (isSupabaseConfigured && supabase) {
        supabase.from('audits').delete().eq('id', auditId).then(({ error }) => {
          if (error) console.error('Erro ao excluir do Supabase:', error);
        });
      }

      triggerToast('Registro de auditoria excluído com sucesso.');
    }
  };

  const handleUpdateAuditDate = (auditId: string, newDateStr: string) => {
    setAudits(prev => prev.map(a => a.id === auditId ? { ...a, date: newDateStr } : a));
    
    if (selectedAuditForDetails && selectedAuditForDetails.id === auditId) {
      setSelectedAuditForDetails(prev => prev ? { ...prev, date: newDateStr } : null);
    }

    const targetAudit = audits.find(a => a.id === auditId);
    if (targetAudit && isSupabaseConfigured) {
      saveAudit({ ...targetAudit, date: newDateStr });
    }

    triggerToast('Data do lançamento da auditoria atualizada!');
  };

  const handleUpdateAuditAuditor = (auditId: string, newAuditor: string) => {
    if (!newAuditor.trim()) return;
    const trimmed = newAuditor.trim();
    setAudits(prev => prev.map(a => a.id === auditId ? { ...a, auditor: trimmed } : a));
    
    if (selectedAuditForDetails && selectedAuditForDetails.id === auditId) {
      setSelectedAuditForDetails(prev => prev ? { ...prev, auditor: trimmed } : null);
    }

    const targetAudit = audits.find(a => a.id === auditId);
    if (targetAudit && isSupabaseConfigured) {
      saveAudit({ ...targetAudit, auditor: trimmed });
    }

    triggerToast(`Auditor atualizado para "${trimmed}" com sucesso!`);
  };

  const handleScheduleAudit = (areaId: string, date: string) => {
    const targetArea = areas.find(a => a.id === areaId);
    if (targetArea) {
      const updatedArea = { ...targetArea, scheduledDate: date };
      setAreas(areas.map((a) => a.id === areaId ? updatedArea : a));
      if (isSupabaseConfigured) {
        saveArea(updatedArea);
      }
    }
    triggerToast('Próxima auditoria agendada!');
  };

  const getJustificationKey = (areaId: string, monthIdx = currentMonth, year = currentYear) => `${areaId}_${monthIdx}_${year}`;

  const handleSaveJustification = (areaId: string, customText?: string) => {
    const text = (customText || tempJustifications[areaId])?.trim();
    if (!text) return;

    const targetArea = areas.find(a => a.id === areaId);
    if (!targetArea) return;

    // Determine target month and year based on selectedMonthFilter or current date
    const targetPeriodLabel = selectedMonthFilter !== 'Todos' ? selectedMonthFilter : `${monthNamesPT[currentMonth]}/${currentYear}`;
    let dateForAudit = new Date().toLocaleDateString('pt-BR');

    if (targetPeriodLabel) {
      const parts = targetPeriodLabel.split('/');
      if (parts.length === 2) {
        const mIdx = monthNamesPT.indexOf(parts[0]);
        const yr = parseInt(parts[1], 10);
        if (mIdx >= 0 && !isNaN(yr)) {
          const today = new Date();
          if (mIdx === today.getMonth() && yr === today.getFullYear()) {
            dateForAudit = today.toLocaleDateString('pt-BR');
          } else {
            dateForAudit = `01/${String(mIdx + 1).padStart(2, '0')}/${yr}`;
          }
        }
      }
    }

    const newJustifiedAudit: Audit = {
      id: `justified-${Date.now()}-${areaId}`,
      date: dateForAudit,
      areaId: areaId,
      auditor: currentUser.name || 'Supervisor 5S',
      scores: { seiri: 0, seiton: 0, seiso: 0, seiketsu: 0, shitsuke: 0 },
      totalScore: 0,
      percentage: 0,
      comments: `[Justificativa de Não Realização]: ${text}`,
      status: 'Justificada',
      isJustified: true,
      justificationReason: text
    };

    setAudits(prev => [newJustifiedAudit, ...prev]);
    if (isSupabaseConfigured) {
      saveAudit(newJustifiedAudit);
    }

    setTempJustifications(prev => {
      const updated = { ...prev };
      delete updated[areaId];
      return updated;
    });

    triggerToast(`Justificativa registrada para "${targetArea.name}". Área concluída no ciclo e arquivada no histórico geral.`);
  };

  const handleClearJustification = (areaId: string) => {
    setTempJustifications(prev => {
      const updated = { ...prev };
      delete updated[areaId];
      return updated;
    });
    triggerToast('Campo de justificativa limpo.');
  };

  const triggerToast = (message: string) => {
    setShowNotification(message);
    setTimeout(() => {
      setShowNotification(null);
    }, 4500);
  };

  // Drag & drop file reader
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      readAndSetPhoto(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      readAndSetPhoto(file);
    }
  };

  const readAndSetPhoto = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
          setFormPhotoUrl(dataUrl);
        } else {
          setFormPhotoUrl(event.target?.result as string);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Helper lists & filters (filtered by period using dashboardAudits)
  const filteredAudits = dashboardAudits.filter((audit) => {
    const areaName = areas.find((a) => a.id === audit.areaId)?.name || '';
    const matchesSearch =
      areaName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      audit.auditor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      audit.comments.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'Todos' || audit.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Filtered action plans (also filtered by period using selectedMonthFilter)
  // Helper to resolve main operational area key for an action plan
  const getPlanMainAreaKey = (plan: PendingAction, areasList: Area[]): string => {
    const areaObj = areasList.find((a) => a.id === plan.areaId || a.name.toLowerCase() === plan.areaName.toLowerCase());
    const dept = (areaObj?.department || '').toLowerCase();
    const areaName = (plan.areaName || '').toLowerCase();

    if (
      dept.includes('veíc') || dept.includes('veic') || dept.includes('frota') ||
      areaName.includes('placa') || areaName.includes('caminh') || areaName.includes('carret') ||
      areaName.includes('carro') || areaName.includes('moto') || areaName.includes('empilhadeira') ||
      areaName.includes('cavalo') || areaName.includes('truck') || areaName.includes('van') ||
      areaName.includes('veíc') || areaName.includes('veic')
    ) {
      return 'Veículos';
    }

    if (
      dept.includes('banheir') || dept.includes('sanit') || dept.includes('vesti') ||
      areaName.includes('banheir') || areaName.includes('sanit') || areaName.includes('vesti') ||
      areaName.includes('lavat') || areaName.includes('wc')
    ) {
      return 'Banheiros';
    }

    if (
      dept.includes('armaz') || dept.includes('estoq') || dept.includes('logíst') || dept.includes('logist') ||
      areaName.includes('doca') || areaName.includes('armaz') || areaName.includes('estoq') ||
      areaName.includes('palet') || areaName.includes('recebimento') || areaName.includes('expedição') ||
      areaName.includes('expedicao') || areaName.includes('cross') || areaName.includes('rua ')
    ) {
      return 'Armazém';
    }

    if (
      dept.includes('admin') || dept.includes('escrit') || dept.includes('reun') || dept.includes('rh') ||
      areaName.includes('admin') || areaName.includes('escrit') || areaName.includes('sala') ||
      areaName.includes('recepção') || areaName.includes('recepcao') || areaName.includes('reuni') ||
      areaName.includes('copa') || areaName.includes('refeit')
    ) {
      return 'Administrativo';
    }

    return 'Administrativo';
  };

  const filteredPlans = pendingActions.filter((plan) => {
    const matchesSearch =
      plan.description.toLowerCase().includes(plansSearchQuery.toLowerCase()) ||
      plan.areaName.toLowerCase().includes(plansSearchQuery.toLowerCase());

    const matchesStatus =
      plansStatusFilter === 'Todos' ||
      (plansStatusFilter === 'Pendentes' && !plan.resolved) ||
      (plansStatusFilter === 'Resolvidos' && plan.resolved);

    const matchesSeverity =
      plansSeverityFilter === 'Todos' || plan.severity === plansSeverityFilter;

    const matchesPeriod =
      selectedMonthFilter === 'Todos' || getAuditMonthYearLabel(plan.dateCreated) === selectedMonthFilter;

    const matchesArea =
      plansAreaFilter === 'Todas' ||
      getPlanMainAreaKey(plan, areas) === plansAreaFilter ||
      plan.areaId === plansAreaFilter;

    return matchesSearch && matchesStatus && matchesSeverity && matchesPeriod && matchesArea;
  });

  // Group filtered plans by the 4 Main Operational Areas (Administrativo, Armazém, Banheiros, Veículos)
  const groupedPlansByArea = useMemo(() => {
    const MAIN_AREAS_CONFIG = [
      { key: 'Administrativo', name: 'Administrativo', icon: 'business', description: 'Escritórios, recepção e áreas de apoio administrativo' },
      { key: 'Armazém', name: 'Armazém', icon: 'warehouse', description: 'Docas, estocagem, paletização, recebimento e expedição' },
      { key: 'Banheiros', name: 'Banheiros', icon: 'wc', description: 'Sanitários, vestiários e lavatórios de apoio' },
      { key: 'Veículos', name: 'Veículos', icon: 'local_shipping', description: 'Frota pesada, carretas, utilitários e motos' },
    ];

    const map = new Map<string, PendingAction[]>();

    filteredPlans.forEach((plan) => {
      const mainKey = getPlanMainAreaKey(plan, areas);
      if (!map.has(mainKey)) {
        map.set(mainKey, []);
      }
      map.get(mainKey)!.push(plan);
    });

    const groups: {
      key: string;
      name: string;
      icon: string;
      description: string;
      plans: PendingAction[];
      pendingCount: number;
      resolvedCount: number;
      totalCount: number;
    }[] = [];

    MAIN_AREAS_CONFIG.forEach((cfg) => {
      const plans = map.get(cfg.key) || [];
      if (plans.length > 0) {
        groups.push({
          key: cfg.key,
          name: cfg.name,
          icon: cfg.icon,
          description: cfg.description,
          plans,
          pendingCount: plans.filter(p => !p.resolved).length,
          resolvedCount: plans.filter(p => p.resolved).length,
          totalCount: plans.length,
        });
      }
    });

    const outrosPlans = map.get('Outros') || [];
    if (outrosPlans.length > 0) {
      groups.push({
        key: 'Outros',
        name: 'Outras Áreas',
        icon: 'grid_view',
        description: 'Demais áreas e setores da operação',
        plans: outrosPlans,
        pendingCount: outrosPlans.filter(p => !p.resolved).length,
        resolvedCount: outrosPlans.filter(p => p.resolved).length,
        totalCount: outrosPlans.length,
      });
    }

    return groups;
  }, [filteredPlans, areas]);

  const getAreaLatestAuditScore = (areaId: string) => {
    const areaAudits = dashboardAudits.filter(a => a.areaId === areaId);
    if (areaAudits.length === 0) return null;
    // sorted by Date or just array order (first is latest as we unshift)
    return areaAudits[0];
  };

  const getAreaAverageScore = (areaId: string) => {
    const areaAudits = evaluableDashboardAudits.filter(a => a.areaId === areaId);
    if (areaAudits.length === 0) return 0;
    const sum = areaAudits.reduce((acc, curr) => acc + curr.percentage, 0);
    return Math.round(sum / areaAudits.length);
  };

  const getDepartmentAverageScore = (deptName: string) => {
    const deptAreaIds = areas.filter(a => a.department.toLowerCase() === deptName.toLowerCase()).map(a => a.id);
    const deptAudits = evaluableDashboardAudits.filter(a => deptAreaIds.includes(a.areaId));
    if (deptAudits.length === 0) return 0;
    const sum = deptAudits.reduce((acc, curr) => acc + curr.percentage, 0);
    return Math.round(sum / deptAudits.length);
  };

  // Check if we are viewing a general accumulated view of a department (e.g. Veículos or Banheiros)
  const isGeneralAccumulated = selectedAreaId.startsWith('general_accumulated_');
  const accumulatedDept = isGeneralAccumulated ? selectedAreaId.replace('general_accumulated_', '') : '';

  const getDepartmentAveragePillars = (dept: string) => {
    const deptAreaIds = areas.filter(a => a.department.toLowerCase() === dept.toLowerCase()).map(a => a.id);
    const deptAudits = evaluableDashboardAudits.filter(a => deptAreaIds.includes(a.areaId));
    if (deptAudits.length === 0) {
      return { seiri: 10, seiton: 10, seiso: 10, seiketsu: 10, shitsuke: 10 };
    }
    const sumPillars = { seiri: 0, seiton: 0, seiso: 0, seiketsu: 0, shitsuke: 0 };
    deptAudits.forEach(a => {
      sumPillars.seiri += a.scores.seiri;
      sumPillars.seiton += a.scores.seiton;
      sumPillars.seiso += a.scores.seiso;
      sumPillars.seiketsu += a.scores.seiketsu;
      sumPillars.shitsuke += a.scores.shitsuke;
    });
    const count = deptAudits.length;
    return {
      seiri: Math.round(sumPillars.seiri / count),
      seiton: Math.round(sumPillars.seiton / count),
      seiso: Math.round(sumPillars.seiso / count),
      seiketsu: Math.round(sumPillars.seiketsu / count),
      shitsuke: Math.round(sumPillars.shitsuke / count)
    };
  };

  // Select focus area details (or synthetic accumulated area)
  const selectedArea = isGeneralAccumulated
    ? {
        id: selectedAreaId,
        name: `Acumulado Geral - ${accumulatedDept}`,
        icon: accumulatedDept === 'Veículos' ? 'local_shipping' : 'wc',
        department: accumulatedDept,
        manager: accumulatedDept === 'Veículos' ? 'Carlos Santos (Supervisor Frota)' : 'Ana Paula (Supervisão Facilities)',
        lastAudited: dashboardAudits.filter(a => areas.filter(ar => ar.department === accumulatedDept).map(ar => ar.id).includes(a.areaId))[0]?.date || 'Nunca',
        lastAuditor: dashboardAudits.filter(a => areas.filter(ar => ar.department === accumulatedDept).map(ar => ar.id).includes(a.areaId))[0]?.auditor || 'Nenhum',
        scheduledDate: '',
        visualReferenceUrl: accumulatedDept === 'Veículos' 
          ? 'https://images.unsplash.com/photo-1516576880881-14017730d8c1?auto=format&fit=crop&q=80&w=600'
          : 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
      }
    : (areas.find((a) => a.id === selectedAreaId) || areas[0]);

  const selectedAreaLatestAudit = isGeneralAccumulated
    ? {
        id: `latest_accumulated_${accumulatedDept}`,
        date: selectedArea.lastAudited,
        areaId: selectedAreaId,
        auditor: selectedArea.lastAuditor,
        scores: getDepartmentAveragePillars(accumulatedDept),
        totalScore: 50,
        percentage: getDepartmentAverageScore(accumulatedDept),
        comments: `Média consolidada das avaliações do setor de ${accumulatedDept}.`,
        status: getDepartmentAverageScore(accumulatedDept) >= 80 ? 'Conforme' as const : getDepartmentAverageScore(accumulatedDept) >= 65 ? 'Alerta' as const : 'Crítico' as const
      }
    : getAreaLatestAuditScore(selectedArea.id);

  // Circular gauge circle calculation
  const gaugeRadius = 70;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const strokeDashoffset = gaugeCircumference - (companyScore / 100) * gaugeCircumference;

  // Preset mock visual reference images list to let supervisors pick instantly
  const mockEvidenceSamples = [
    { name: 'Pallets Desorganizados', url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJRh0kS8Jx2gaYulAchtPrbofzanpVVQLuiCDKKyuqI4H4XGLZDaR85bcEBCvKZgC3XsRkLb3biRuBWPgrE_kRzbJj215I02954BcatEKV0kPXDe4R_ARN_8nDzHhpSO_z2CuB3v585AhGKKqd99oYCKO5BuvsfPQj_BUMW9_UrZgwqsQYF-xvXaN-t5ovZqIyQbWp0UJ7B8uFQWI_fOW37CPaUYdD5qcT581AqmQgXnId_b9QG8PQ_65kVwiTzj9UTaRUZzYJbfI' },
    { name: 'Piso Molhado / Sem Placa', url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600' },
    { name: 'Estoque Impecável', url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600' },
    { name: 'Escritório Desarrumado', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600' }
  ];

  // --- Login Screen States ---
  const [loginTab, setLoginTab] = useState<'quick' | 'credentials'>('quick');
  const [loginMode, setLoginMode] = useState<'signin' | 'signup'>('signin');
  const [selectedQuickUserIndex, setSelectedQuickUserIndex] = useState<number>(0);
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState('Auditor 5S');
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200');
  const [loginError, setLoginError] = useState<string | null>(null);

  const avatarPresets = [
    { name: 'Feminino 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200' },
    { name: 'Masculino 1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200' },
    { name: 'Feminino 2', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200' },
    { name: 'Masculino 2', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200' },
  ];

  const handleQuickLogin = () => {
    const user = availableUsers[selectedQuickUserIndex];
    setCurrentUser(user);
    setIsAuthenticated(true);
    triggerToast(`Acesso concedido. Bem-vindo, ${user.name}!`);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const trimmedUsername = formUsername.trim();
    if (!trimmedUsername || !formPassword) {
      setLoginError('Por favor, preencha todos os campos.');
      return;
    }

    // 1. Prioridade: Verificar nas credenciais sincronizadas do Supabase
    // Fazemos comparação case-insensitive para achar o username correto na chave
    const matchedKey = Object.keys(userCredentials).find(
      key => key.toLowerCase() === trimmedUsername.toLowerCase()
    );

    if (matchedKey) {
      const cred = userCredentials[matchedKey];
      if (cred.password === formPassword) {
        const loggedUser: UserProfile = {
          name: matchedKey,
          role: cred.role,
          avatarUrl: cred.avatarUrl || avatarPresets[0].url
        };
        setCurrentUser(loggedUser);
        setIsAuthenticated(true);
        triggerToast(`Acesso concedido. Bem-vindo, ${loggedUser.name}!`);
        return;
      } else {
        setLoginError('Senha incorreta. Por favor, tente novamente.');
        return;
      }
    }

    // 2. Fallback: Usuários padrão do sistema (caso não esteja sincronizado ou offline)
    const preConfigured = availableUsers.find(
      u => u.name.toLowerCase() === trimmedUsername.toLowerCase()
    );
    if (preConfigured && formPassword === '123') {
      setCurrentUser(preConfigured);
      setIsAuthenticated(true);
      triggerToast(`Bem-vindo de volta, ${preConfigured.name}!`);
      return;
    }

    setLoginError('Credenciais inválidas ou usuário não encontrado.');
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const trimmedUsername = formUsername.trim();
    if (!trimmedUsername || !formPassword || !formRole) {
      setLoginError('Por favor, preencha todos os campos.');
      return;
    }

    if (userCredentials[trimmedUsername] || availableUsers.some(u => u.name.toLowerCase() === trimmedUsername.toLowerCase())) {
      setLoginError('Este nome de usuário já existe.');
      return;
    }

    setUserCredentials(prev => ({
      ...prev,
      [trimmedUsername]: {
        password: formPassword,
        role: formRole,
        avatarUrl: selectedAvatarUrl
      }
    }));

    const newUser: UserProfile = {
      name: trimmedUsername,
      role: formRole,
      avatarUrl: selectedAvatarUrl
    };

    setCurrentUser(newUser);
    setIsAuthenticated(true);
    if (isSupabaseConfigured) {
      saveUserProfile(newUser, formPassword);
    }
    triggerToast(`Conta registrada com sucesso! Bem-vindo, ${newUser.name}!`);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f172a] relative overflow-hidden font-sans p-4">
        {/* Decorative Background Gradients */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#3b82f6]/10 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#10b981]/10 rounded-full blur-[140px] pointer-events-none"></div>

        {/* Central Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-[420px] bg-white rounded-2xl shadow-2xl border border-slate-200/40 overflow-hidden z-10"
        >
          {/* Brand/Product Header Banner */}
          <div className="bg-[#0f172a] p-8 text-center text-white relative border-b border-slate-800">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#3b82f6] flex items-center justify-center mb-4 shadow-lg shadow-[#3b82f6]/30">
              <span className="material-symbols-outlined text-2xl font-bold">query_stats</span>
            </div>
            <h1 className="text-xl font-black tracking-tight uppercase">5S</h1>
            <p className="text-[10px] text-slate-400 mt-1.5 uppercase tracking-wider font-bold">Plataforma de Auditoria de Excelência</p>
          </div>

          <div className="p-7 space-y-6">
            <div className="text-center">
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Acesso ao Sistema
              </h2>
              <p className="text-[11px] text-slate-500 mt-1">
                Insira suas credenciais para continuar
              </p>
            </div>

            {/* Error Message banner */}
            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base">error</span>
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#64748b] uppercase tracking-wider block">Usuário</label>
                <input
                  type="text"
                  placeholder="Ex: Ricardo Souza"
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full bg-[#f8fafc] border border-slate-200 text-xs py-2.5 px-3 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black text-[#0f172a] font-medium transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#64748b] uppercase tracking-wider block">Senha</label>
                <input
                  type="password"
                  placeholder="Sua senha"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  className="w-full bg-[#f8fafc] border border-slate-200 text-xs py-2.5 px-3 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black text-[#0f172a] font-medium transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-black text-white hover:opacity-90 active:scale-98 transition-all py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 mt-2 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm font-bold">login</span>
                Entrar
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-[10px] text-slate-500 leading-normal">
                💡 <span className="font-bold">Contas de teste:</span> <span className="font-semibold text-slate-700">Ricardo Souza</span> ou <span className="font-semibold text-slate-700">Audit User</span> (Senha: <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-bold">123</span>)
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f7f9fb] font-sans antialiased text-[#191c1e]">
      {/* Toast Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 right-4 z-50 bg-[#0f172a] text-white py-3.5 px-5 rounded-xl border border-[#334155] shadow-xl flex items-center gap-3 max-w-sm"
          >
            <span className="material-symbols-outlined text-[#10b981] text-xl">verified</span>
            <p className="text-xs font-semibold leading-normal">{showNotification}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Sidebar Navigation --- */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-35 lg:hidden print:hidden"
        />
      )}

      <aside className={`fixed h-full w-[260px] top-0 bg-[#0f172a] border-r border-[#1e293b] flex flex-col py-6 z-40 print:hidden shadow-md text-white transition-all duration-300 ${
        isMobileMenuOpen ? 'left-0' : 'left-[-260px] lg:left-0'
      }`}>
        <div className="px-6 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#3b82f6] flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-sm font-bold">query_stats</span>
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight leading-none">5S</h1>
            </div>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden p-1 hover:bg-[#1e293b] rounded-lg text-[#94a3b8] hover:text-white"
            title="Fechar menu"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Main Nav Items */}
        <nav className="flex-1 space-y-1 px-3">
          {!isSupervisor && (
            <>
              <button
                onClick={() => handleTabChange('dashboard')}
                className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-[#1e293b] text-white border-l-2 border-[#3b82f6]'
                    : 'text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-lg">dashboard</span>
                <span>Dashboard Geral</span>
              </button>

              <button
                onClick={() => handleTabChange('areas')}
                className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'areas'
                    ? 'bg-[#1e293b] text-white border-l-2 border-[#3b82f6]'
                    : 'text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-lg">location_on</span>
                <span>Áreas Operacionais</span>
              </button>
            </>
          )}

          <button
            onClick={() => handleTabChange('nova-auditoria')}
            className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'nova-auditoria'
                ? 'bg-[#1e293b] text-white border-l-2 border-[#3b82f6]'
                : 'text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-lg">add_task</span>
            <span>Nova Auditoria</span>
          </button>

          {!isSupervisor && (
            <>
              <button
                onClick={() => handleTabChange('planos-acao')}
                className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'planos-acao'
                    ? 'bg-[#1e293b] text-white border-l-2 border-[#3b82f6]'
                    : 'text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-lg">task_alt</span>
                <span>Planos de Ação</span>
              </button>

              <button
                onClick={() => handleTabChange('historico')}
                className={`w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'historico'
                    ? 'bg-[#1e293b] text-white border-l-2 border-[#3b82f6]'
                    : 'text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-lg">history</span>
                <span>Histórico de Auditorias</span>
              </button>
            </>
          )}
        </nav>

        {/* User Profile Block at bottom of Sidebar */}
        <div className="mt-auto px-4 pt-4 border-t border-[#1e293b]">
          <div className="flex items-center justify-between bg-[#1e293b]/50 p-3 rounded-xl border border-[#334155]/30">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[#94a3b8] text-lg shrink-0">account_circle</span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-[#94a3b8] truncate">{currentUser.role}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setIsAuthenticated(false);
                triggerToast('Sessão encerrada com sucesso.');
              }}
              className="p-1.5 hover:bg-[#ef4444]/20 rounded-lg text-[#94a3b8] hover:text-[#f87171] transition-all shrink-0 flex items-center justify-center"
              title="Sair do Sistema"
            >
              <span className="material-symbols-outlined text-sm font-bold">logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* --- Main Workspace Canvas --- */}
      <main className="flex-1 lg:pl-[260px] min-h-screen flex flex-col print:pl-0 w-full min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e2e8f0] min-h-16 h-auto py-3 lg:h-16 flex flex-col md:flex-row md:justify-between md:items-center px-4 sm:px-8 shrink-0 print:hidden gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-700 flex items-center justify-center shrink-0"
              title="Menu Lateral"
            >
              <span className="material-symbols-outlined text-xl">menu</span>
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-[#0f172a] tracking-tight truncate">
                {activeTab === 'dashboard' && 'Visão Geral da Planta'}
                {activeTab === 'areas' && 'Desempenho de Áreas'}
                {activeTab === 'nova-auditoria' && 'Realizar Nova Auditoria 5S'}
                {activeTab === 'planos-acao' && 'Planos de Ação & Não Conformidades'}
                {activeTab === 'historico' && 'Histórico Geral de Auditorias'}
              </h2>
              <p className="text-[10px] font-medium text-[#64748b] mt-0.5 hidden sm:block truncate">
                {activeTab === 'dashboard' && 'Métricas em tempo real, auditorias recentes e pendências'}
                {activeTab === 'areas' && 'Radar 5S, planos de ações, histórico e certificações'}
                {activeTab === 'nova-auditoria' && 'Check-list de campo com fotos e planos de ação automatizados'}
                {activeTab === 'planos-acao' && 'Acompanhe planos de ação, resolva não conformidades e garanta a excelência operacional'}
                {activeTab === 'historico' && 'Lista completa de avaliações de campo sincronizadas com a planta'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 flex-wrap justify-between md:justify-end">
            {/* Real Search bar */}
            {(activeTab === 'dashboard' || activeTab === 'historico') && (
              <div className="relative w-full sm:w-48 md:w-64">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm">search</span>
                <input
                  type="text"
                  placeholder="Pesquisar auditorias..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#f1f5f9] border-none text-xs py-2 pl-9 pr-4 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#3b82f6] text-[#0f172a]"
                />
              </div>
            )}

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={async () => {
                    setIsSyncing(true);
                    await loadFromSupabase();
                    setIsSyncing(false);
                    triggerToast('Sincronização manual concluída!');
                  }}
                  disabled={isSyncing}
                  className="flex items-center gap-1.5 border border-[#3b82f6]/30 bg-[#3b82f6]/5 hover:bg-[#3b82f6]/10 active:scale-95 disabled:opacity-50 text-[#3b82f6] rounded-lg px-2.5 py-1.5 shrink-0 transition-all font-black text-[10px] uppercase tracking-wider cursor-pointer h-9"
                  title="Atualizar dados do Supabase"
                >
                  <span className={`material-symbols-outlined text-sm ${isSyncing ? 'animate-spin' : ''}`}>sync</span>
                  <span>{isSyncing ? 'Sincronizando...' : 'Atualizar'}</span>
                </button>
              )}

              {/* Supabase Connection Status Badge */}
              <div 
                className={`flex items-center gap-1.5 border rounded-lg px-2.5 py-1.5 shrink-0 h-9 ${
                  isSupabaseConfigured 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
                title={isSupabaseConfigured ? 'Sincronizado com Supabase Cloud' : 'Operando em modo local (dados salvos localmente)'}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                <span className="text-[10px] font-black uppercase tracking-wider">
                  {isSupabaseConfigured ? 'Cloud Sync' : 'Local Sync'}
                </span>
              </div>


              {/* Global Period Filter select dropdown (visible in all tabs) */}
              <div className="flex items-center gap-1.5 bg-[#f1f5f9] hover:bg-[#e2e8f0] transition-colors border border-slate-200 rounded-lg px-2.5 py-1.5 shrink-0" title="Filtro de período global">
                <span className="material-symbols-outlined text-[#475569] text-base">calendar_month</span>
                <span className="text-[10px] font-black text-[#475569] uppercase tracking-wider hidden md:inline">Período:</span>
                <select
                  value={selectedMonthFilter}
                  onChange={(e) => setSelectedMonthFilter(e.target.value)}
                  className="text-xs font-black text-[#0f172a] bg-transparent border-none p-0 focus:ring-0 outline-none cursor-pointer"
                >
                  <option value="Todos">Todos os Meses</option>
                  {availableMonths.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Notification bell triggering Action Plan modal */}
              <button
                onClick={() => setIsPendingModalOpen(true)}
                className="p-1.5 hover:bg-[#f1f5f9] rounded-lg text-[#64748b] hover:text-[#0f172a] transition-all relative"
              >
                <span className="material-symbols-outlined text-lg">notifications</span>
                {pendingActions.filter(a => !a.resolved).length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#ef4444] rounded-full ring-2 ring-white"></span>
                )}
              </button>


            </div>
          </div>
        </header>

        {/* Dynamic page contents with transition animation */}
        <div className="flex-1 p-8 overflow-x-hidden max-w-[1360px] w-full mx-auto">
          {supabaseError && (
            <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-5 relative overflow-hidden shadow-xs">
              <div className="flex items-start gap-3.5">
                <span className="material-symbols-outlined text-amber-600 text-2xl shrink-0 mt-0.5">warning</span>
                <div className="space-y-1 w-full">
                  <h4 className="text-sm font-black uppercase tracking-tight text-amber-800">Supabase Configurado, mas tabelas ausentes ou inacessíveis</h4>
                  <p className="text-xs leading-relaxed text-amber-700">
                    Sua conexão com o Supabase está ativa, mas o sistema não conseguiu encontrar ou acessar as tabelas no banco de dados. 
                    Se você acabou de configurar o Supabase, <span className="font-bold">é necessário criar as tabelas</span> executando o script SQL abaixo no editor do Supabase.
                  </p>
                  
                  <div className="mt-4 space-y-2">
                    <button
                      onClick={() => {
                        const sql = `
-- Crie as tabelas no Painel SQL do Supabase
CREATE TABLE IF NOT EXISTS user_profiles (
  name text PRIMARY KEY,
  role text NOT NULL,
  avatar_url text,
  password text DEFAULT '123'
);

CREATE TABLE IF NOT EXISTS areas (
  id text PRIMARY KEY,
  name text NOT NULL,
  icon text,
  department text NOT NULL,
  manager text NOT NULL,
  last_audited text,
  last_auditor text,
  visual_reference_url text,
  scheduled_date text
);

CREATE TABLE IF NOT EXISTS audits (
  id text PRIMARY KEY,
  date text NOT NULL,
  area_id text REFERENCES areas(id) ON DELETE CASCADE,
  auditor text NOT NULL,
  scores jsonb NOT NULL,
  total_score integer NOT NULL,
  percentage numeric NOT NULL,
  comments text,
  photo_url text,
  status text NOT NULL,
  answers jsonb
);

CREATE TABLE IF NOT EXISTS pending_actions (
  id text PRIMARY KEY,
  area_id text,
  area_name text NOT NULL,
  description text NOT NULL,
  severity text NOT NULL,
  date_created text NOT NULL,
  resolved boolean DEFAULT false,
  resolved_date text,
  resolution text
);
                        `;
                        navigator.clipboard.writeText(sql);
                        triggerToast('Script SQL copiado com sucesso!');
                      }}
                      className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[10px] rounded-lg tracking-wider uppercase flex items-center gap-1.5 transition-all w-fit"
                    >
                      <span className="material-symbols-outlined text-xs">content_copy</span>
                      Copiar Script SQL de Inicialização
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* Month-to-month filter bar */}
                <div className="bg-white p-4 rounded-xl border border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#f0f9ff] text-[#3b82f6] rounded-lg">
                      <span className="material-symbols-outlined text-lg">calendar_month</span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#0f172a]">Filtro & Emissão de Relatórios Mensais</h4>
                      <p className="text-[10px] text-[#64748b]">Analise métricas por mês e emita o relatório detalhado das auditorias</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Período Selecionado:</label>
                      <select
                        value={selectedMonthFilter}
                        onChange={(e) => setSelectedMonthFilter(e.target.value)}
                        className="text-xs font-bold text-[#0f172a] bg-[#f8fafc] border border-[#cbd5e1] rounded-lg py-1.5 px-3 focus:ring-1 focus:ring-[#3b82f6] outline-none cursor-pointer"
                      >
                        <option value="Todos">Todos os Meses</option>
                        {availableMonths.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={() => setIsMonthlyReportModalOpen(true)}
                      className="bg-[#0f172a] hover:bg-[#1e293b] text-white font-extrabold text-xs py-1.5 px-3.5 rounded-lg transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base text-[#3b82f6]">description</span>
                      Emitir Relatório Mensal
                    </button>
                  </div>
                </div>

                {/* Dashboard Stats row (2 cards) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Score geral gauge card */}
                  <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] flex flex-col items-center justify-center text-center shadow-xs">
                    <div className="w-full flex justify-between items-center mb-4">
                      <h3 className="text-xs font-bold text-[#45464d] uppercase tracking-wider">PONTUAÇÃO GERAL</h3>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] text-[11px] font-black rounded-full uppercase tracking-wider">
                        <span className="material-symbols-outlined text-xs">flag</span>
                        Meta: 85%
                      </span>
                    </div>
                    <div className="relative w-40 h-40 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                        {/* Background track circle */}
                        <circle
                          cx="80"
                          cy="80"
                          r={gaugeRadius}
                          fill="none"
                          stroke="#eceef0"
                          strokeWidth="10"
                        />
                        {/* Interactive gauge color */}
                        <circle
                          cx="80"
                          cy="80"
                          r={gaugeRadius}
                          fill="none"
                          stroke={companyScore >= 85 ? '#10b981' : companyScore >= 60 ? '#f59e0b' : '#ef4444'}
                          strokeWidth="10"
                          strokeDasharray={gaugeCircumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      {/* Inner text content */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black font-mono tracking-tight text-[#0f172a]">{companyScore}%</span>
                        <span className="text-[10px] font-bold text-slate-500 mt-1 flex items-center gap-0.5">
                          Meta: <strong className="text-slate-700">85%</strong>
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <div className={`px-4 py-1.5 text-[10px] font-black rounded-full tracking-wider border ${
                        companyScore >= 85
                          ? 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]'
                          : 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]'
                      }`}>
                        STATUS: {companyScore >= 85 ? 'EXCELENTE (META ATINGIDA)' : 'ATENÇÃO REQUERIDA (META: 85%)'}
                      </div>
                    </div>
                  </div>

                  {/* Card with Last Audit and Month's Audit values */}
                  <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xs font-bold text-[#45464d] uppercase tracking-wider">Acompanhamento de Auditorias</h3>
                        <p className="text-[10px] text-[#64748b] mt-0.5 font-medium">Consolidado Geral: {latestAuditedMonthLabel}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] text-[11px] font-black rounded-full uppercase tracking-wider">
                          <span className="material-symbols-outlined text-xs">flag</span>
                          Meta: 85%
                        </span>
                        <div className="p-1.5 bg-[#f0f9ff] text-[#3b82f6] rounded-lg">
                          <span className="material-symbols-outlined text-lg">analytics</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider block">
                        Auditoria Geral do Último Mês ({latestAuditedMonthLabel})
                      </span>
                      {latestMonthAudits.length > 0 ? (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-baseline gap-2">
                            <span className={`text-5xl font-black font-mono ${
                              latestMonthScore >= 85 ? 'text-[#10b981]' : latestMonthScore >= 60 ? 'text-[#f59e0b]' : 'text-[#ef4444]'
                            }`}>
                              {latestMonthScore}%
                            </span>
                            <span className="text-xs font-bold text-slate-500">
                              / 85% meta
                            </span>
                          </div>
                          <div className="space-y-1.5 text-xs text-[#64748b] bg-[#f8fafc] p-3 rounded-xl border border-[#e2e8f0] min-w-[200px]">
                            <p className="flex items-center gap-1 justify-between">
                              <span className="font-bold text-black">Mês de Referência:</span> 
                              <span className="font-medium text-slate-800">{latestAuditedMonthLabel}</span>
                            </p>
                            <p className="flex items-center gap-1 justify-between">
                              <span className="font-bold text-black">Meta Corporativa:</span> 
                              <span className="font-mono font-black text-emerald-700">85%</span>
                            </p>
                            <p className="flex items-center gap-1 justify-between">
                              <span className="font-bold text-black">Áreas Avaliadas:</span> 
                              <span className="font-mono font-bold text-slate-800">{latestMonthAudits.length} áreas</span>
                            </p>
                            <p className="flex items-center gap-1 justify-between">
                              <span className="font-bold text-black">Status vs Meta:</span> 
                              <span className={`px-2.5 py-0.5 text-[9px] font-black rounded-full border ${
                                latestMonthScore >= 85
                                  ? 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]'
                                  : latestMonthScore >= 60
                                  ? 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]'
                                  : 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]'
                              }`}>
                                {latestMonthScore >= 85 ? 'Meta Atingida' : `Abaixo da Meta (${latestMonthScore}% / 85%)`}
                              </span>
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#94a3b8]">Nenhum registro ainda</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Outstanding non-compliance alerts banner */}
                {pendingActions.filter(a => !a.resolved).length > 0 && (
                  <div className="bg-black text-white p-5 rounded-xl border border-black shadow-md flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden">
                    <div className="relative z-10 space-y-1">
                      <h3 className="text-sm font-bold tracking-tight">Plano de Ação: {pendingActions.filter(a => !a.resolved).length} Não-Conformidades Pendentes</h3>
                      <p className="text-xs text-[#94a3b8]">Supervisores precisam atuar e fechar as pendências de fotos e limpezas críticas.</p>
                    </div>
                    <button
                      onClick={() => setIsPendingModalOpen(true)}
                      className="relative z-10 shrink-0 text-xs font-bold py-2.5 px-5 bg-white text-black hover:opacity-95 rounded-lg transition-all shadow-sm"
                    >
                      Ver Pendências
                    </button>
                    {/* Background decor icon */}
                    <div className="absolute -right-4 -bottom-6 opacity-15 select-none pointer-events-none">
                      <span className="material-symbols-outlined text-[100px]">assignment_late</span>
                    </div>
                  </div>
                )}

                {/* Charts and quick list grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Pillar bar chart */}
                  <div className="lg:col-span-8 space-y-6">
                    <BarChart5S scores={pillarAverages} />
                    <MonthlyTrendChart audits={audits} />

                    {/* Top 5 Salas card */}
                    <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#eab308]">trophy</span>
                          <div>
                            <h3 className="font-sans font-semibold text-sm text-[#0f172a]">Top 5 Melhores Resultados</h3>
                            <p className="text-[10px] text-[#64748b]">Salas / locais com maior pontuação de conformidade</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        {topAreas.length > 0 ? (
                          topAreas.map((area, idx) => (
                            <div key={area.id} className="flex flex-col justify-between p-3 bg-[#f8fafc] hover:bg-[#f1f5f9] rounded-xl transition-all border border-[#e2e8f0] h-28">
                              <div>
                                <div className="flex items-center justify-between mb-1">
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                                    idx === 0 ? 'bg-[#fef08a] text-[#854d0e]' :
                                    idx === 1 ? 'bg-[#e2e8f0] text-[#475569]' :
                                    idx === 2 ? 'bg-[#ffedd5] text-[#c2410c]' : 'bg-[#f1f5f9] text-[#64748b]'
                                  }`}>
                                    {idx + 1}
                                  </span>
                                  <span className="text-xs font-black font-mono text-[#10b981] bg-[#ecfdf5] py-0.5 px-2 rounded-md">
                                    {area.avgScore}%
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-[#0f172a] line-clamp-2 mt-1">{area.name}</p>
                              </div>
                              <p className="text-[9px] text-[#64748b] truncate">{area.department}</p>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-5 py-6 text-center text-xs text-[#94a3b8]">
                            Nenhuma área auditada neste período.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Areas Quick View sidebar */}
                  <div className="lg:col-span-4 flex flex-col gap-4">
                    <div className="flex justify-between items-center px-1">
                      <h3 className="font-sans font-semibold text-sm text-[#0f172a]">Performance por Área</h3>
                      <button
                        onClick={() => setIsAreaModalOpen(true)}
                        className="text-xs font-bold text-[#3b82f6] hover:underline flex items-center gap-0.5"
                      >
                        <span className="material-symbols-outlined text-xs">add</span>
                        Nova Área
                      </button>
                    </div>

                    <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                      {[
                        { name: 'Administrativo', key: 'Administrativas', icon: 'business' },
                        { name: 'Armazém', key: 'Armazém', icon: 'warehouse' },
                        { name: 'Banheiros', key: 'Banheiros', icon: 'wc' },
                        { name: 'Veículos', key: 'Veículos', icon: 'local_shipping' }
                      ].map((dept) => {
                        const score = getDepartmentAverageScore(dept.key);
                        const subAreas = areas.filter(a => a.department === dept.key);
                        return (
                          <div
                            key={dept.key}
                            onClick={() => {
                              setSelectedDepartment(dept.key as any);
                              const firstArea = subAreas[0];
                              if (firstArea) {
                                setSelectedAreaId(firstArea.id);
                              }
                              setActiveTab('areas');
                            }}
                            className="bg-white p-4 rounded-xl border border-[#e2e8f0] hover:border-[#cbd5e1] hover:shadow-xs flex items-center justify-between cursor-pointer group transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-[#f1f5f9] group-hover:bg-[#e2e8f0] rounded-xl text-[#64748b] group-hover:text-black transition-all shrink-0">
                                <span className="material-symbols-outlined text-lg">{dept.icon}</span>
                              </div>
                              <div className="truncate">
                                <p className="text-xs font-bold text-[#0f172a] truncate group-hover:text-[#3b82f6]">{dept.name}</p>
                                <p className="text-[10px] text-[#64748b] mt-0.5">{subAreas.length} salas / locais</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`text-xs font-bold font-mono py-1 px-2.5 rounded-lg ${
                                score >= 85 ? 'text-[#10b981] bg-[#ecfdf5]' : score >= 70 ? 'text-[#f59e0b] bg-[#fffbeb]' : 'text-[#ef4444] bg-[#fef2f2]'
                              }`}>
                                {score > 0 ? `${score}%` : 'N/A'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setIsAreaModalOpen(true)}
                      className="w-full py-3 text-[#3b82f6] bg-white hover:bg-[#f8fafc] font-bold text-xs border-2 border-dashed border-[#e2e8f0] hover:border-[#3b82f6] rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm font-black">add_circle</span>
                      Configurar Nova Área Operacional
                    </button>
                  </div>
                </div>


              </motion.div>
            )}

            {/* --- Tab 5: Histórico Geral de Auditorias view --- */}
            {activeTab === 'historico' && (() => {
              const targetPeriodLabel = selectedMonthFilter !== 'Todos'
                ? selectedMonthFilter
                : (availableMonths[availableMonths.length - 1] || 'Julho/2026');

              const nonSeptAudits = audits.filter(a => !isSeptemberAudit(a.date));

              const pendingAreasThisPeriod = areas.filter(area => {
                const areaAudits = nonSeptAudits.filter(a => a.areaId === area.id);
                const hasAuditInPeriod = areaAudits.some(a => {
                  return getAuditMonthYearLabel(a.date) === targetPeriodLabel;
                });
                return !hasAuditInPeriod;
              });

              const completedAuditsInPeriod = nonSeptAudits.filter(a => getAuditMonthYearLabel(a.date) === targetPeriodLabel);
              const evaluatedCountInPeriod = completedAuditsInPeriod.filter(a => !a.isJustified && a.status !== 'Justificada').length;
              const justifiedCountInPeriod = completedAuditsInPeriod.filter(a => a.isJustified || a.status === 'Justificada').length;

              // Duplicate audits calculation for current filtered period
              const duplicateAreaGroups = (() => {
                if (selectedMonthFilter !== 'Todos') {
                  const periodAudits = nonSeptAudits.filter(a => getAuditMonthYearLabel(a.date) === targetPeriodLabel && !a.isJustified && a.status !== 'Justificada');
                  const map = new Map<string, Audit[]>();
                  periodAudits.forEach(aud => {
                    const list = map.get(aud.areaId) || [];
                    list.push(aud);
                    map.set(aud.areaId, list);
                  });

                  const result: { areaId: string; area: Area | undefined; monthLabel: string; audits: Audit[] }[] = [];
                  map.forEach((auditList, areaId) => {
                    if (auditList.length > 1) {
                      result.push({
                        areaId,
                        area: areas.find(a => a.id === areaId),
                        monthLabel: targetPeriodLabel,
                        audits: [...auditList].sort((a, b) => b.date.localeCompare(a.date))
                      });
                    }
                  });
                  return result;
                } else {
                  const map = new Map<string, { areaId: string; monthLabel: string; audits: Audit[] }>();
                  nonSeptAudits.filter(a => !a.isJustified && a.status !== 'Justificada').forEach(aud => {
                    const monthLabel = getAuditMonthYearLabel(aud.date);
                    const key = `${aud.areaId}_${monthLabel}`;
                    if (!map.has(key)) {
                      map.set(key, { areaId: aud.areaId, monthLabel, audits: [] });
                    }
                    map.get(key)!.audits.push(aud);
                  });

                  const result: { areaId: string; area: Area | undefined; monthLabel: string; audits: Audit[] }[] = [];
                  map.forEach((item) => {
                    if (item.audits.length > 1) {
                      result.push({
                        areaId: item.areaId,
                        area: areas.find(a => a.id === item.areaId),
                        monthLabel: item.monthLabel,
                        audits: [...item.audits].sort((a, b) => b.date.localeCompare(a.date))
                      });
                    }
                  });
                  return result;
                }
              })();

              const filteredPendingAreas = pendingAreasThisPeriod.filter(area => {
                const matchesSearch = area.name.toLowerCase().includes(pendingSearchQuery.toLowerCase()) || 
                                      area.manager.toLowerCase().includes(pendingSearchQuery.toLowerCase());
                const matchesDept = pendingDeptFilter === 'Todos' || area.department === pendingDeptFilter;
                return matchesSearch && matchesDept;
              });

              return (
                <motion.div
                  key="historico"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8"
                >
                  {/* Monthly Completion Status Overview Banner */}
                  <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#0f172a] uppercase tracking-wider">
                        Status do Planejamento Mensal ({targetPeriodLabel})
                      </h3>
                      <p className="text-xs text-[#64748b] mt-0.5">
                        {selectedMonthFilter === 'Todos'
                          ? `Visão do progresso de auditorias no mês atual (${targetPeriodLabel}). Utilize o filtro de período acima para navegar entre outros meses.`
                          : `Visão do progresso de auditorias exigidas para as áreas operacionais no período filtrado (${targetPeriodLabel}).`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
                      <div className="bg-[#ecfdf5] border border-[#a7f3d0] px-4 py-2 rounded-xl text-center flex-1 md:flex-none">
                        <p className="text-[10px] font-black text-[#047857] uppercase tracking-wider font-sans">Realizadas</p>
                        <p className="text-lg font-black font-mono text-[#047857] mt-0.5">{evaluatedCountInPeriod}</p>
                      </div>
                      <div className="bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl text-center flex-1 md:flex-none">
                        <p className="text-[10px] font-black text-amber-800 uppercase tracking-wider font-sans">Justificadas</p>
                        <p className="text-lg font-black font-mono text-amber-800 mt-0.5">{justifiedCountInPeriod}</p>
                      </div>
                      <div className="bg-[#fef2f2] border border-[#fecaca] px-4 py-2 rounded-xl text-center flex-1 md:flex-none">
                        <p className="text-[10px] font-black text-[#b91c1c] uppercase tracking-wider font-sans">Pendentes</p>
                        <p className="text-lg font-black font-mono text-[#b91c1c] mt-0.5">{pendingAreasThisPeriod.length}</p>
                      </div>
                      {duplicateAreaGroups.length > 0 && (
                        <div className="bg-purple-50 border border-purple-200 px-4 py-2 rounded-xl text-center flex-1 md:flex-none">
                          <p className="text-[10px] font-black text-purple-800 uppercase tracking-wider font-sans">Duplicadas</p>
                          <p className="text-lg font-black font-mono text-purple-800 mt-0.5">{duplicateAreaGroups.length}</p>
                        </div>
                      )}
                      <div className="bg-[#eff6ff] border border-[#bfdbfe] px-4 py-2 rounded-xl text-center flex-1 md:flex-none">
                        <p className="text-[10px] font-black text-[#1e40af] uppercase tracking-wider font-sans">Total de Áreas</p>
                        <p className="text-lg font-black font-mono text-[#1e40af] mt-0.5">{areas.length}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Left Column: Completed Audits List (xl:col-span-7) */}
                    <div className="xl:col-span-7 space-y-6">
                      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#e2e8f0] flex justify-between items-center bg-[#f8fafc]">
                          <div>
                            <h3 className="font-sans font-semibold text-sm text-[#0f172a]">Histórico Geral de Auditorias</h3>
                            <p className="text-[10px] text-[#64748b] mt-0.5">Lista de avaliações de campo e justificativas registradas</p>
                          </div>

                          {/* Filter states */}
                          <div className="flex items-center gap-2">
                            <select
                              value={statusFilter}
                              onChange={(e: any) => setStatusFilter(e.target.value)}
                              className="text-xs bg-white border border-[#cbd5e1] rounded-lg py-1 px-2.5 focus:ring-1 focus:ring-[#3b82f6]"
                            >
                              <option value="Todos">Status: Todos</option>
                              <option value="Conforme">Conforme (&gt;= 80%)</option>
                              <option value="Alerta">Alerta (60% - 79%)</option>
                              <option value="Crítico">Crítico (&lt; 60%)</option>
                              <option value="Justificada">Justificadas / Dispensadas</option>
                            </select>
                          </div>
                        </div>

                        <div className="overflow-x-auto">
                          {filteredAudits.length === 0 ? (
                            <div className="text-center py-12 text-[#94a3b8] px-4">
                              <span className="material-symbols-outlined text-4xl text-[#cbd5e1] mb-2">find_in_page</span>
                              <p className="text-xs font-semibold text-[#475569]">Nenhuma auditoria correspondente encontrada</p>
                              <p className="text-[10px] text-[#94a3b8] mt-1">Experimente alterar os termos de pesquisa ou realizar um novo registro.</p>
                            </div>
                          ) : (
                            <table className="w-full text-left text-xs border-collapse">
                              <thead className="bg-[#f8fafc] text-[10px] font-bold text-[#64748b] uppercase tracking-wider border-b border-[#e2e8f0]">
                                <tr>
                                  <th className="px-6 py-3">Data</th>
                                  <th className="px-6 py-3">Área</th>
                                  <th className="px-6 py-3">Supervisor Auditor</th>
                                  <th className="px-6 py-3">% Conformidade</th>
                                  <th className="px-6 py-3">Status</th>
                                  <th className="px-6 py-3 text-right">Ação</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#e2e8f0]">
                                {filteredAudits.map((audit) => {
                                  const matchedArea = areas.find((a) => a.id === audit.areaId);
                                  const isJustified = audit.isJustified || audit.status === 'Justificada';

                                  return (
                                    <tr key={audit.id} className="hover:bg-[#f8fafc] transition-colors group">
                                      <td className="px-6 py-3.5 font-mono text-xs text-[#475569]">
                                        {audit.date}
                                      </td>
                                      <td className="px-6 py-3.5">
                                        <span className="font-bold text-[#0f172a]">{matchedArea?.name || 'Área'}</span>
                                        <span className="text-[10px] text-[#64748b] block mt-0.5">{matchedArea?.department}</span>
                                      </td>
                                      <td className="px-6 py-3.5 text-[#475569]">
                                        {audit.auditor}
                                      </td>
                                      <td className="px-6 py-3.5 font-bold font-mono text-[#0f172a]">
                                        {isJustified ? (
                                          <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-200">
                                            Dispensada
                                          </span>
                                        ) : (
                                          `${audit.percentage}%`
                                        )}
                                      </td>
                                      <td className="px-6 py-3.5">
                                        <span className={`inline-block text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full border ${
                                          isJustified
                                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                                            : audit.status === 'Conforme'
                                            ? 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]'
                                            : audit.status === 'Alerta'
                                            ? 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]'
                                            : 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]'
                                        }`}>
                                          {isJustified ? 'Justificada' : audit.status}
                                        </span>
                                      </td>
                                      <td className="px-6 py-3.5 text-right space-x-1 whitespace-nowrap">
                                        <button
                                          onClick={() => handleOpenAuditDetails(audit)}
                                          className="p-1 hover:bg-[#e0f2fe] rounded text-blue-600 hover:text-blue-800 transition-all inline-flex items-center justify-center"
                                          title="Alterar Data da Auditoria"
                                        >
                                          <span className="material-symbols-outlined text-lg">edit_calendar</span>
                                        </button>
                                        <button
                                          onClick={() => handleOpenAuditDetails(audit)}
                                          className="p-1 hover:bg-[#eceef0] rounded text-[#64748b] hover:text-black transition-all inline-flex items-center justify-center"
                                          title="Visualizar Detalhes"
                                        >
                                          <span className="material-symbols-outlined text-lg">visibility</span>
                                        </button>
                                        <button
                                          onClick={() => handleDeleteAudit(audit.id)}
                                          className="p-1 hover:bg-[#fef2f2] rounded text-[#ef4444] hover:text-[#b91c1c] transition-all inline-flex items-center justify-center cursor-pointer"
                                          title="Excluir Registro de Auditoria"
                                        >
                                          <span className="material-symbols-outlined text-lg">delete</span>
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Pending Audits with Justifications (xl:col-span-5) */}
                    <div className="xl:col-span-5 space-y-6">
                      <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-6 space-y-4">
                        <div className="border-b pb-3 flex justify-between items-center">
                          <div>
                            <h3 className="font-sans font-bold text-sm text-[#0f172a]">Áreas Pendentes no Mês ({targetPeriodLabel})</h3>
                            <p className="text-[10px] text-[#64748b] mt-0.5">Planejamento para o período de {targetPeriodLabel}</p>
                          </div>
                          <span className="bg-[#ef4444] text-white text-[10px] font-black px-2 py-0.5 rounded-md">
                            {pendingAreasThisPeriod.length} áreas
                          </span>
                        </div>

                        {/* Search & Department Filters inside Pending Column */}
                        <div className="space-y-3 bg-[#f8fafc] p-3 rounded-xl border border-[#e2e8f0]">
                          <div className="relative">
                            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] text-xs">search</span>
                            <input
                              type="text"
                              placeholder="Filtrar pendências por nome/líder..."
                              value={pendingSearchQuery}
                              onChange={(e) => setPendingSearchQuery(e.target.value)}
                              className="w-full bg-white border border-slate-200 text-[11px] py-1.5 pl-8 pr-3 rounded-lg focus:outline-none focus:border-black text-black font-medium"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-1">
                            {(['Todos', 'Administrativas', 'Armazém', 'Banheiros', 'Veículos'] as const).map((dept) => {
                              const labels: Record<string, string> = {
                                Todos: 'Todos',
                                Administrativas: 'ADM',
                                Armazém: 'Armazém',
                                Banheiros: 'WC',
                                Veículos: 'Veículos'
                              };
                              const isSelected = pendingDeptFilter === dept;
                              return (
                                <button
                                  key={dept}
                                  type="button"
                                  onClick={() => setPendingDeptFilter(dept)}
                                  className={`px-2 py-1 text-[10px] font-black rounded-lg border transition-all ${
                                    isSelected
                                      ? 'bg-black text-white border-black shadow-xs'
                                      : 'bg-white text-[#475569] border-[#cbd5e1] hover:bg-slate-100'
                                  }`}
                                >
                                  {labels[dept]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Pending list container */}
                        <div className="max-h-[500px] overflow-y-auto pr-1 space-y-3.5 divide-y divide-slate-100">
                          {pendingAreasThisPeriod.length === 0 ? (
                            <div className="text-center py-10 bg-[#ecfdf5] border border-[#a7f3d0] rounded-xl p-4">
                              <span className="material-symbols-outlined text-4xl text-[#10b981] mb-2">check_circle</span>
                              <h4 className="text-xs font-black text-[#047857]">Ciclo 100% Concluído!</h4>
                              <p className="text-[10px] text-[#059669] mt-1">Todas as áreas operacionais já foram auditadas ou justificadas no período de {targetPeriodLabel}.</p>
                            </div>
                          ) : filteredPendingAreas.length === 0 ? (
                            <p className="text-xs text-[#64748b] italic text-center py-6">Nenhuma área pendente corresponde aos filtros.</p>
                          ) : (
                            filteredPendingAreas.map((area, index) => {
                              const deptIconMap: Record<string, string> = {
                                Administrativas: 'business',
                                Armazém: 'warehouse',
                                Banheiros: 'wc',
                                Veículos: 'local_shipping'
                              };

                              return (
                                <div key={area.id} className={`pt-3.5 ${index === 0 ? 'pt-0' : ''} space-y-2`}>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-lg bg-[#f1f5f9] flex items-center justify-center text-[#64748b] shrink-0">
                                        <span className="material-symbols-outlined text-base">
                                          {deptIconMap[area.department] || 'location_on'}
                                        </span>
                                      </div>
                                      <div className="min-w-0">
                                        <h4 className="text-xs font-bold text-[#0f172a] truncate">{area.name}</h4>
                                        <p className="text-[10px] text-[#64748b] truncate">Líder: {area.manager}</p>
                                      </div>
                                    </div>
                                    <span className="text-[9px] font-black text-[#ef4444] bg-[#fef2f2] border border-[#fecaca] px-2 py-0.5 rounded-full uppercase shrink-0">
                                      Pendente
                                    </span>
                                  </div>

                                  {/* Justification input & submit */}
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      placeholder="Justificativa se não for possível realizar..."
                                      value={tempJustifications[area.id] || ''}
                                      onChange={(e) => setTempJustifications(prev => ({ ...prev, [area.id]: e.target.value }))}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          if (tempJustifications[area.id]?.trim()) {
                                            handleSaveJustification(area.id);
                                          }
                                        }
                                      }}
                                      className="bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 text-[11px] px-2.5 py-1.5 rounded-lg w-full focus:outline-none focus:border-black text-black transition-all"
                                    />
                                    <button
                                      onClick={() => handleSaveJustification(area.id)}
                                      disabled={!tempJustifications[area.id]?.trim()}
                                      className="p-1.5 rounded-lg bg-black text-white hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0 flex items-center"
                                      title="Salvar Justificativa e Dispensar Área"
                                    >
                                      <span className="material-symbols-outlined text-sm font-bold">check</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Duplicate Audits Card in Period */}
                      <div id="card-auditorias-duplicadas" className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-6 space-y-4">
                        <div className="border-b pb-3 flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              duplicateAreaGroups.length > 0
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              <span className="material-symbols-outlined text-lg">content_copy</span>
                            </div>
                            <div>
                              <h3 className="font-sans font-bold text-sm text-[#0f172a]">Áreas com Auditorias Duplicadas</h3>
                              <p className="text-[10px] text-[#64748b] mt-0.5">Período filtrado: {targetPeriodLabel}</p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            duplicateAreaGroups.length > 0
                              ? 'bg-purple-100 text-purple-800 border border-purple-300'
                              : 'bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]'
                          }`}>
                            {duplicateAreaGroups.length} {duplicateAreaGroups.length === 1 ? 'área' : 'áreas'}
                          </span>
                        </div>

                        {duplicateAreaGroups.length === 0 ? (
                          <div className="text-center py-6 bg-[#f8fafc] border border-dashed border-[#e2e8f0] rounded-xl p-4 space-y-1.5">
                            <span className="material-symbols-outlined text-3xl text-[#10b981]">verified</span>
                            <h4 className="text-xs font-bold text-[#0f172a]">Nenhuma Duplicidade Encontrada</h4>
                            <p className="text-[11px] text-[#64748b] max-w-xs mx-auto">
                              Todas as áreas auditadas no período de <strong>{targetPeriodLabel}</strong> possuem exatamente uma avaliação mensal única.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="p-3 bg-purple-50/80 border border-purple-200 rounded-xl text-purple-950 text-xs flex items-start gap-2.5">
                              <span className="material-symbols-outlined text-base text-purple-700 shrink-0 mt-0.5">info</span>
                              <div className="space-y-0.5">
                                <p className="font-bold text-purple-900 text-xs">Múltiplas Avaliações Detectadas no Período</p>
                                <p className="text-[11px] text-purple-800 leading-relaxed">
                                  As áreas abaixo receberam mais de uma auditoria no mesmo ciclo mensal. Você pode conferir os relatórios ou remover os lançamentos excedentes.
                                </p>
                              </div>
                            </div>

                            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                              {duplicateAreaGroups.map((group) => {
                                const deptIconMap: Record<string, string> = {
                                  Administrativas: 'business',
                                  Armazém: 'warehouse',
                                  Banheiros: 'wc',
                                  Veículos: 'local_shipping'
                                };

                                return (
                                  <div
                                    key={`${group.areaId}_${group.monthLabel}`}
                                    className="bg-[#f8fafc] border border-purple-200/80 rounded-xl p-3.5 space-y-3 shadow-2xs transition-all hover:border-purple-300"
                                  >
                                    <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-purple-700 shrink-0 shadow-2xs">
                                          <span className="material-symbols-outlined text-base">
                                            {deptIconMap[group.area?.department || ''] || 'location_on'}
                                          </span>
                                        </div>
                                        <div>
                                          <h4 className="text-xs font-bold text-[#0f172a]">{group.area?.name || 'Área'}</h4>
                                          <p className="text-[10px] text-[#64748b]">
                                            {group.area?.department} • Líder: <span className="font-medium text-slate-700">{group.area?.manager || 'Não atribuído'}</span>
                                          </p>
                                        </div>
                                      </div>
                                      <span className="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-black px-2 py-0.5 rounded-md uppercase shrink-0">
                                        {group.audits.length} auditorias
                                      </span>
                                    </div>

                                    {/* List of audits for this duplicate area */}
                                    <div className="space-y-2">
                                      {group.audits.map((aud, audIdx) => (
                                        <div
                                          key={aud.id}
                                          className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <span className="text-[10px] font-black font-mono text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded shrink-0">
                                              #{audIdx + 1}
                                            </span>
                                            <div className="min-w-0">
                                              <p className="text-[11px] font-bold text-slate-800 truncate">
                                                {aud.date} • <span className="font-normal text-slate-600">{aud.auditor}</span>
                                              </p>
                                              <p className="text-[10px] text-slate-500 truncate">
                                                Líder: {group.area?.manager || '-'}
                                              </p>
                                            </div>
                                          </div>

                                          <div className="flex items-center gap-2 shrink-0">
                                            <span className={`text-[10px] font-bold font-mono py-0.5 px-2 rounded-full border ${
                                              aud.status === 'Conforme'
                                                ? 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]'
                                                : aud.status === 'Alerta'
                                                ? 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]'
                                                : 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]'
                                            }`}>
                                              {aud.percentage}%
                                            </span>

                                            <div className="flex items-center space-x-0.5">
                                              <button
                                                type="button"
                                                onClick={() => handleOpenAuditDetails(aud)}
                                                className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-colors"
                                                title="Ver Detalhes desta Auditoria"
                                              >
                                                <span className="material-symbols-outlined text-base">visibility</span>
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteAudit(aud.id)}
                                                className="p-1 hover:bg-red-50 text-red-600 rounded transition-colors cursor-pointer"
                                                title="Excluir este Registro Duplicado"
                                              >
                                                <span className="material-symbols-outlined text-base">delete</span>
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })()}

            {/* --- Tab 2: Áreas details view --- */}
            {activeTab === 'areas' && (
              <motion.div
                key="areas"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* Selector Header */}
                <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-[#64748b] uppercase tracking-wider mb-2">Selecione um dos 4 Departamentos de Auditoria:</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-[#f1f5f9] rounded-xl">
                      {[
                        { name: 'Administrativo', key: 'Administrativas', icon: 'business' },
                        { name: 'Armazém', key: 'Armazém', icon: 'warehouse' },
                        { name: 'Banheiros', key: 'Banheiros', icon: 'wc' },
                        { name: 'Veículos', key: 'Veículos', icon: 'local_shipping' }
                      ].map((dept) => {
                        const isSelected = selectedDepartment === dept.key;
                        return (
                          <button
                            key={dept.key}
                            type="button"
                            onClick={() => {
                              setSelectedDepartment(dept.key as any);
                              // Auto select first sub-area under this department
                              const filtered = areas.filter(a => a.department === dept.key);
                              if (filtered.length > 0) {
                                setSelectedAreaId(filtered[0].id);
                              }
                            }}
                            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-xs font-bold transition-all ${
                              isSelected
                                ? 'bg-black text-white shadow-xs'
                                : 'text-[#64748b] hover:text-[#0f172a] hover:bg-[#e2e8f0]/50'
                            }`}
                          >
                            <span className="material-symbols-outlined text-base">{dept.icon}</span>
                            <span>{dept.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Accumulated score KPI for Veículos */}
                  {selectedDepartment === 'Veículos' && (
                    <div className="bg-[#f0f9ff] p-4 rounded-xl border border-[#bfe2fd] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#e0f2fe] text-[#0369a1] rounded-lg">
                          <span className="material-symbols-outlined text-lg">local_shipping</span>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#0369a1]">Frota de Veículos - Resultado Acumulado</h4>
                          <p className="text-[10px] text-[#0284c7]">Média consolidada de todas as placas auditadas na frota</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-3xl font-black font-mono text-[#0369a1]">
                          {getDepartmentAverageScore('Veículos')}%
                        </span>
                        <span className="text-[10px] bg-[#bae6fd] text-[#0369a1] font-black py-0.5 px-2 rounded-full">
                          MÉDIA GERAL
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Accumulated score KPI for Banheiros */}
                  {selectedDepartment === 'Banheiros' && (
                    <div className="bg-[#fdf2f8] p-4 rounded-xl border border-[#fbcfe8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#fce7f3] text-[#be185d] rounded-lg">
                          <span className="material-symbols-outlined text-lg">wc</span>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#be185d]">Banheiros Operacionais - Resultado Acumulado</h4>
                          <p className="text-[10px] text-[#db2777]">Média consolidada de conformidade de sanitários e vestiários separados</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-3xl font-black font-mono text-[#be185d]">
                          {getDepartmentAverageScore('Banheiros')}%
                        </span>
                        <span className="text-[10px] bg-[#fbcfe8] text-[#be185d] font-black py-0.5 px-2 rounded-full">
                          MÉDIA GERAL
                        </span>
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-bold text-[#64748b] uppercase tracking-wider mb-2">
                      {selectedDepartment === 'Veículos' 
                        ? 'Placas de Veículos (Selecione para ver o resultado placa por placa):' 
                        : selectedDepartment === 'Banheiros'
                        ? 'Banheiros Separados Operacionais:'
                        : `Salas e Locais Secundários (${selectedDepartment === 'Administrativas' ? 'Administrativo' : selectedDepartment}):`}
                    </h3>

                    {/* Subcategories for Vehicles with individual accumulated averages */}
                    {selectedDepartment === 'Veículos' && (
                      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#f1f5f9] rounded-lg mb-3">
                        {(() => {
                          const typeLabels: Record<string, string> = {
                            'Todos': 'Todos os Veículos',
                            'Caminhão': 'Caminhões',
                            'Carreta': 'Carretas',
                            'Carro': 'Carros',
                            'Moto': 'Motos',
                            'Empilhadeira': 'Empilhadeiras'
                          };
                          return (['Todos', 'Caminhão', 'Carreta', 'Carro', 'Moto', 'Empilhadeira'] as const).map((type) => {
                            const isSelected = areasVehicleFilter === type;
                            // Calculate count and average score of this subset
                            const subset = areas.filter(a => {
                              if (a.department !== 'Veículos') return false;
                              if (type === 'Todos') return true;
                              return a.name.toUpperCase().includes(type.toUpperCase());
                            });
                            const sum = subset.reduce((acc, curr) => acc + getAreaAverageScore(curr.id), 0);
                            const avg = subset.length > 0 ? Math.round(sum / subset.length) : 0;
                            return (
                              <button
                                key={type}
                                type="button"
                                onClick={() => {
                                  setAreasVehicleFilter(type);
                                  if (subset.length > 0 && !subset.some(s => s.id === selectedAreaId)) {
                                    setSelectedAreaId(subset[0].id);
                                  }
                                }}
                                className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold transition-all flex items-center gap-1.5 ${
                                  isSelected
                                    ? 'bg-black text-white'
                                    : 'text-[#64748b] hover:text-black hover:bg-[#e2e8f0]/40'
                                }`}
                              >
                                <span>{typeLabels[type] || `${type}s`} ({subset.length})</span>
                                <span className={`text-[10px] font-mono px-1 py-0.2 rounded font-black ${
                                  isSelected ? 'bg-white text-black' : 'bg-[#e2e8f0] text-[#334155]'
                                }`}>
                                  {avg}%
                                </span>
                              </button>
                            );
                          });
                        })()}
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 max-h-[160px] overflow-y-auto p-1">
                      {/* Acumulado Geral consolidated button for Veículos or Banheiros */}
                      {(selectedDepartment === 'Veículos' || selectedDepartment === 'Banheiros') && (
                        <button
                          type="button"
                          onClick={() => setSelectedAreaId(`general_accumulated_${selectedDepartment}`)}
                          className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between min-h-[75px] group ${
                            selectedAreaId === `general_accumulated_${selectedDepartment}`
                              ? 'border-black bg-[#fafbfb] ring-1 ring-black'
                              : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1] hover:bg-[#f8fafc]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1 w-full">
                            <span className={`material-symbols-outlined text-sm ${
                              selectedAreaId === `general_accumulated_${selectedDepartment}` ? 'text-[#3b82f6]' : 'text-[#64748b]'
                            }`}>
                              {selectedDepartment === 'Veículos' ? 'analytics' : 'wc'}
                            </span>
                            <span className="text-[9px] font-mono font-bold px-1 py-0.5 rounded bg-black text-white">
                              {getDepartmentAverageScore(selectedDepartment)}%
                            </span>
                          </div>
                          <p className={`text-[10px] font-black leading-tight mt-2 truncate w-full ${
                            selectedAreaId === `general_accumulated_${selectedDepartment}` ? 'text-black font-extrabold' : 'text-[#334155]'
                          }`}>
                            ACUMULADO GERAL
                          </p>
                        </button>
                      )}

                      {areas
                        .filter((a) => {
                          if (a.department !== selectedDepartment) return false;
                          if (selectedDepartment === 'Veículos' && areasVehicleFilter !== 'Todos') {
                            return a.name.toUpperCase().includes(areasVehicleFilter.toUpperCase());
                          }
                          return true;
                        })
                        .map((a) => {
                          const isSelected = selectedAreaId === a.id;
                          const score = getAreaAverageScore(a.id);
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => setSelectedAreaId(a.id)}
                              className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between min-h-[75px] group ${
                                isSelected
                                  ? 'border-black bg-[#fafbfb] ring-1 ring-black'
                                  : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1] hover:bg-[#f8fafc]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-1 w-full">
                                <span className={`material-symbols-outlined text-sm ${isSelected ? 'text-[#3b82f6]' : 'text-[#64748b]'}`}>{a.icon}</span>
                                <span className={`text-[9px] font-mono font-bold px-1 py-0.5 rounded ${
                                  score >= 80 ? 'bg-[#ecfdf5] text-[#10b981]' : score >= 65 ? 'bg-[#fffbeb] text-[#f59e0b]' : 'bg-[#fef2f2] text-[#ef4444]'
                                }`}>
                                  {score > 0 ? `${score}%` : 'N/A'}
                                </span>
                              </div>
                              <p className={`text-[10px] font-black leading-tight mt-2 truncate w-full ${isSelected ? 'text-black font-extrabold' : 'text-[#334155]'}`}>
                                {a.name.replace('CAMINHÃO - ', '').replace('CARRETA - ', '').replace('CARRO - ', '').replace('MOTO - ', '').replace('EMPILHADEIRA - ', '')}
                              </p>
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-[#f1f5f9]">
                    {isGeneralAccumulated ? (
                      <p className="text-[10px] font-bold text-[#64748b] bg-[#f1f5f9] px-3.5 py-2 rounded-lg italic text-center w-full">
                        Selecione um veículo ou banheiro individual na grade acima para iniciar uma nova auditoria de campo.
                      </p>
                    ) : (
                      <button
                        onClick={() => {
                          setFormAreaId(selectedAreaId);
                          setActiveTab('nova-auditoria');
                        }}
                        className="py-2.5 px-5 bg-black text-white hover:opacity-90 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 active:scale-98 shadow-xs"
                      >
                        <span className="material-symbols-outlined text-sm">add_task</span>
                        Iniciar Nova Auditoria em: {selectedArea.name}
                      </button>
                    )}
                  </div>
                </div>

                {/* Area Metrics breakdown layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Owner & Radar Chart */}
                  <div className="lg:col-span-5 space-y-6">
                    {/* Area Card */}
                    <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-[#ecfdf5] text-[#047857] text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full border border-[#a7f3d0]">
                            Auditado
                          </span>
                          <span className="text-xs text-[#64748b] font-medium">Setor {selectedArea.department}</span>
                        </div>
                        <h3 className="text-2xl font-black text-[#0f172a] tracking-tight mt-1">{selectedArea.name}</h3>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-b border-[#e2e8f0] py-4">
                        <div>
                          <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Líder da Área</p>
                          <p className="text-xs font-bold text-[#0f172a] mt-1 bg-slate-50 border border-slate-200 px-2 py-1.5 rounded-md">
                            {selectedArea.manager || 'Não definido'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Último Auditor</p>
                          <p className="text-xs font-bold text-black mt-0.5">{selectedArea.lastAuditor || 'Nenhuma'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Última Auditoria</p>
                          <p className="text-xs font-bold font-mono text-black mt-0.5">{selectedArea.lastAudited || 'Nunca'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Status Geral</p>
                          <span className={`inline-block text-[10px] font-black tracking-wider uppercase mt-1 px-2.5 py-0.5 rounded-full border ${
                            getAreaAverageScore(selectedArea.id) >= 80
                              ? 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]'
                              : getAreaAverageScore(selectedArea.id) >= 65
                              ? 'bg-[#fffbeb] text-[#b45309] border-[#fde68a]'
                              : 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]'
                          }`}>
                            {getAreaAverageScore(selectedArea.id) >= 80 ? 'CONFORME' : getAreaAverageScore(selectedArea.id) >= 65 ? 'ALERTA' : 'CRÍTICO'}
                          </span>
                        </div>
                      </div>

                      {/* Radar Chart */}
                      <div className="pt-2">
                        <p className="text-xs font-bold text-[#0f172a] text-center mb-4 uppercase tracking-wider">Desempenho 5S</p>
                        <RadarChart5S
                          scores={{
                            seiri: selectedAreaLatestAudit?.scores.seiri || 10,
                            seiton: selectedAreaLatestAudit?.scores.seiton || 8,
                            seiso: selectedAreaLatestAudit?.scores.seiso || 9,
                            seiketsu: selectedAreaLatestAudit?.scores.seiketsu || 10,
                            shitsuke: selectedAreaLatestAudit?.scores.shitsuke || 9
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Detailed Pillar Bars and action scheduling */}
                  <div className="lg:col-span-7 space-y-6">
                    {/* Compliance list card */}
                    <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-xs space-y-5">
                      <div>
                        <h4 className="font-sans font-bold text-sm text-[#0f172a]">Avaliação por Pilar (Última Auditoria)</h4>
                        <p className="text-xs text-[#64748b]">Metas e pontuações específicas do ciclo operacional</p>
                      </div>

                      <div className="space-y-4">
                        {[
                          { key: 'seiri', label: 'SEIRI', full: 'Sensos de Utilização', val: selectedAreaLatestAudit?.scores.seiri ?? 10, desc: 'Somente itens necessários estão presentes na área de estocagem.' },
                          { key: 'seiton', label: 'SEITON', full: 'Senso de Organização', val: selectedAreaLatestAudit?.scores.seiton ?? 8, desc: 'Identificação de corredores, prateleiras e demarcações no piso.' },
                          { key: 'seiso', label: 'SEISO', full: 'Senso de Limpeza', val: selectedAreaLatestAudit?.scores.seiso ?? 9, desc: 'Máquinas e pisos limpos e livres de óleos, poeira e detritos.' },
                          { key: 'seiketsu', label: 'SEIKETSU', full: 'Senso de Padronização', val: selectedAreaLatestAudit?.scores.seiketsu ?? 10, desc: 'Procedimentos claros, checklists visíveis e fluxograma.' },
                          { key: 'shitsuke', label: 'SHITSUKE', full: 'Senso de Disciplina', val: selectedAreaLatestAudit?.scores.shitsuke ?? 9, desc: 'Equipe adere espontaneamente às normas operacionais.' }
                        ].map((p) => {
                          const percent = (p.val / 10) * 100;
                          return (
                            <div key={p.key} className="space-y-1.5 p-3 rounded-lg hover:bg-[#f8fafc] transition-all">
                              <div className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-1.5">
                                  <span className="bg-[#0f172a] text-white text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded">
                                    {p.label}
                                  </span>
                                  <span className="font-bold text-[#0f172a]">{p.full}</span>
                                </div>
                                <span className="font-bold font-mono text-[#0f172a]">{percent}%</span>
                              </div>
                              <p className="text-[11px] text-[#64748b] leading-relaxed">{p.desc}</p>
                              <div className="w-full bg-[#f1f5f9] h-2 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-700 ${
                                    percent >= 80 ? 'bg-[#10b981]' : percent >= 60 ? 'bg-[#f59e0b]' : 'bg-[#ef4444]'
                                  }`}
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Schedule and PDF actions block */}
                    <div className="bg-[#0f172a] text-white p-6 rounded-xl border border-black shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                      <div className="space-y-1.5 relative z-10">
                        <h4 className="text-sm font-bold tracking-tight">Próxima Auditoria Programada</h4>
                        <p className="text-xs text-[#94a3b8] max-w-sm">
                          {selectedArea.scheduledDate
                            ? `O próximo ciclo de auditoria está agendado para o dia ${new Date(selectedArea.scheduledDate + 'T00:00:00').toLocaleDateString('pt-BR')}.`
                            : 'A manutenção da disciplina é fundamental. Nenhum ciclo agendado ainda.'}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto relative z-10 shrink-0">
                        {/* Agendar Form Button */}
                        <div className="flex items-center gap-1.5">
                          <input
                            type="date"
                            defaultValue={selectedArea.scheduledDate || ''}
                            onChange={(e) => handleScheduleAudit(selectedArea.id, e.target.value)}
                            className="bg-white/10 text-white placeholder-gray-400 border border-white/20 text-xs py-2 px-3 rounded-lg focus:outline-hidden"
                          />
                        </div>

                        <button
                          onClick={() => {
                            if (selectedAreaLatestAudit) {
                              handleOpenAuditDetails(selectedAreaLatestAudit);
                            } else {
                              alert('Nenhuma auditoria concluída nesta área para exportar.');
                            }
                          }}
                          className="py-2 px-4 bg-[#3b82f6] hover:bg-[#2563eb] font-bold text-xs rounded-lg transition-all text-center"
                        >
                          Emitir Relatório PDF
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chronological audits table for this area */}
                <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-6">
                  <h4 className="font-sans font-bold text-sm text-[#0f172a] mb-4">Histórico de Auditorias ({selectedArea.name})</h4>
                  <div className="space-y-2">
                    {audits.filter(a => a.areaId === selectedArea.id).length === 0 ? (
                      <p className="text-xs text-[#64748b] italic">Nenhuma auditoria registrada nesta área operacional.</p>
                    ) : (
                      audits.filter(a => a.areaId === selectedArea.id).map((audit) => (
                        <div
                          key={audit.id}
                          className="p-4 border border-[#e2e8f0] rounded-xl flex items-center justify-between gap-4 hover:bg-[#f8fafc] transition-all cursor-pointer"
                          onClick={() => handleOpenAuditDetails(audit)}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-mono font-bold text-[#475569] bg-[#f1f5f9] py-1 px-2.5 rounded-lg border">
                              {audit.date}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-black">Supervisor Auditor: {audit.auditor}</p>
                              <p className="text-[11px] text-[#64748b] truncate max-w-lg mt-0.5">{audit.comments || 'Nenhuma observação'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className={`text-xs font-bold py-1 px-2.5 border rounded-lg ${
                              audit.totalScore >= 40 ? 'text-[#10b981] bg-[#ecfdf5] border-[#a7f3d0]' : audit.totalScore >= 30 ? 'text-[#f59e0b] bg-[#fffbeb] border-[#fde68a]' : 'text-[#ef4444] bg-[#fef2f2] border-[#fecaca]'
                            }`}>
                              {audit.totalScore}/50 ({audit.percentage}%)
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAudit(audit.id);
                              }}
                              className="p-1 hover:bg-[#fef2f2] text-red-500 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                              title="Excluir Auditoria"
                            >
                              <span className="material-symbols-outlined text-base">delete</span>
                            </button>
                            <span className="material-symbols-outlined text-sm text-[#94a3b8]">chevron_right</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* --- Tab 3: Perform New Audit --- */}
            {activeTab === 'nova-auditoria' && (
              <motion.div
                key="nova-auditoria"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <form onSubmit={handleNewAuditSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Basic Details and Guidelines Card */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
                      <h3 className="text-sm font-bold text-[#0f172a] uppercase tracking-wider border-b pb-2">Detalhes Básicos</h3>

                      {(() => {
                        const selectedFormMY = getMonthAndYearFromDateStr(
                          formDate.includes('-')
                            ? `${formDate.split('-')[2]}/${formDate.split('-')[1]}/${formDate.split('-')[0]}`
                            : formDate
                        );
                        const existingAuditForFormArea = audits.find(a => {
                          if (a.areaId !== formAreaId) return false;
                          if (a.isJustified || a.status === 'Justificada') return false;
                          const my = getMonthAndYearFromDateStr(a.date);
                          return my && selectedFormMY && my.month === selectedFormMY.month && my.year === selectedFormMY.year;
                        });

                        if (!existingAuditForFormArea) return null;

                        return (
                          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-amber-950 text-xs space-y-1">
                            <div className="flex items-center gap-1.5 font-bold text-amber-900">
                              <span className="material-symbols-outlined text-base text-amber-700">warning</span>
                              <span>Área Já Auditada no Mês</span>
                            </div>
                            <p className="text-[11px] leading-relaxed text-amber-800">
                              Já existe uma avaliação realizada para este local em <strong>{existingAuditForFormArea.date}</strong> com nota <strong>{existingAuditForFormArea.percentage}%</strong>. É permitido realizar apenas 1 auditoria por área a cada mês.
                            </p>
                          </div>
                        );
                      })()}

                      <div className="space-y-4">
                        {/* Select Department first */}
                        <div>
                          <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Departamento / Setor</label>
                          <select
                            value={formDepartment}
                            onChange={(e) => {
                              const newDept = e.target.value as any;
                              setFormDepartment(newDept);
                              // Auto-select first area in this department
                              const matching = areas.filter(a => a.department === newDept);
                              if (matching.length > 0) {
                                setFormAreaId(matching[0].id);
                              }
                            }}
                            className="w-full bg-white border border-[#cbd5e1] text-xs font-bold py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#0f172a]"
                          >
                            <option value="Administrativas">Administrativo</option>
                            <option value="Armazém">Armazém</option>
                            <option value="Banheiros">Banheiros</option>
                            <option value="Veículos">Veículos</option>
                          </select>
                        </div>

                        {/* If department is Veículos, show vehicle sub-selectors */}
                        {formDepartment === 'Veículos' ? (
                          <>
                            <div>
                              <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Tipo de Veículo</label>
                              <select
                                value={formVehicleType}
                                onChange={(e) => {
                                  const type = e.target.value as any;
                                  setFormVehicleType(type);
                                  // Find first plate of this type and set formAreaId
                                  const matchingPlates = areas.filter(a => {
                                    if (a.department !== 'Veículos') return false;
                                    const nameUpper = a.name.toUpperCase();
                                    if (type === 'caminhao') return nameUpper.includes('CAMINHÃO');
                                    if (type === 'carreta') return nameUpper.includes('CARRETA');
                                    if (type === 'carro') return nameUpper.includes('CARRO');
                                    if (type === 'moto') return nameUpper.includes('MOTO');
                                    if (type === 'empilhadeira') return nameUpper.includes('EMPILHADEIRA');
                                    return false;
                                  });
                                  if (matchingPlates.length > 0) {
                                    setFormAreaId(matchingPlates[0].id);
                                  }
                                }}
                                className="w-full bg-white border border-[#cbd5e1] text-xs font-bold py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#0f172a]"
                              >
                                <option value="caminhao">Caminhão</option>
                                <option value="carreta">Carreta</option>
                                <option value="carro">Carro</option>
                                <option value="moto">Moto</option>
                                <option value="empilhadeira">Empilhadeira</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Placa do Veículo</label>
                              <select
                                value={formAreaId}
                                onChange={(e) => setFormAreaId(e.target.value)}
                                className="w-full bg-white border border-[#cbd5e1] text-xs font-bold py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#0f172a]"
                              >
                                {areas
                                  .filter(a => {
                                    if (a.department !== 'Veículos') return false;
                                    const nameUpper = a.name.toUpperCase();
                                    if (formVehicleType === 'caminhao') return nameUpper.includes('CAMINHÃO');
                                    if (formVehicleType === 'carreta') return nameUpper.includes('CARRETA');
                                    if (formVehicleType === 'carro') return nameUpper.includes('CARRO');
                                    if (formVehicleType === 'moto') return nameUpper.includes('MOTO');
                                    if (formVehicleType === 'empilhadeira') return nameUpper.includes('EMPILHADEIRA');
                                    return false;
                                  })
                                  .map((a) => {
                                    const selectedFormMY = getMonthAndYearFromDateStr(
                                      formDate.includes('-')
                                        ? `${formDate.split('-')[2]}/${formDate.split('-')[1]}/${formDate.split('-')[0]}`
                                        : formDate
                                    );
                                    const isAuditedInMonth = audits.some(aud => {
                                      if (aud.areaId !== a.id) return false;
                                      if (aud.isJustified || aud.status === 'Justificada') return false;
                                      const my = getMonthAndYearFromDateStr(aud.date);
                                      return my && selectedFormMY && my.month === selectedFormMY.month && my.year === selectedFormMY.year;
                                    });
                                    const cleanName = a.name.replace('CAMINHÃO - ', '').replace('CARRETA - ', '').replace('CARRO - ', '').replace('MOTO - ', '').replace('EMPILHADEIRA - ', '');
                                    return (
                                      <option key={a.id} value={a.id}>
                                        {cleanName} {isAuditedInMonth ? '✓ (Já auditado no mês)' : ''}
                                      </option>
                                    );
                                  })}
                              </select>
                            </div>
                          </>
                        ) : (
                          <div>
                            <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Área / Local Específico</label>
                            <select
                              value={formAreaId}
                              onChange={(e) => setFormAreaId(e.target.value)}
                              className="w-full bg-white border border-[#cbd5e1] text-xs font-bold py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#0f172a]"
                            >
                              {areas
                                .filter(a => a.department === formDepartment)
                                .map((a) => {
                                  const selectedFormMY = getMonthAndYearFromDateStr(
                                    formDate.includes('-')
                                      ? `${formDate.split('-')[2]}/${formDate.split('-')[1]}/${formDate.split('-')[0]}`
                                      : formDate
                                  );
                                  const isAuditedInMonth = audits.some(aud => {
                                    if (aud.areaId !== a.id) return false;
                                    if (aud.isJustified || aud.status === 'Justificada') return false;
                                    const my = getMonthAndYearFromDateStr(aud.date);
                                    return my && selectedFormMY && my.month === selectedFormMY.month && my.year === selectedFormMY.year;
                                  });
                                  return (
                                    <option key={a.id} value={a.id}>
                                      {a.name} {isAuditedInMonth ? '✓ (Já auditada no mês)' : ''}
                                    </option>
                                  );
                                })}
                            </select>
                          </div>
                        )}

                        {/* Read-Only Area Leader */}
                        <div>
                          <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Líder da Área</label>
                          <input
                            type="text"
                            readOnly
                            disabled
                            value={areas.find(a => a.id === formAreaId)?.manager || 'Não definido'}
                            className="w-full bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-bold py-2.5 px-3.5 rounded-lg text-[#334155] cursor-not-allowed select-none"
                            title="O líder é vinculado ao cadastro da área e não pode ser alterado."
                          />
                          <p className="text-[9px] text-[#64748b] mt-1">Líder registrado no cadastro da área (não editável).</p>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Nome do Auditor</label>
                          <input
                            type="text"
                            required
                            list="auditors-list"
                            placeholder="Insira seu nome completo"
                            value={formAuditor}
                            onChange={(e) => setFormAuditor(e.target.value)}
                            className="w-full bg-white border border-[#cbd5e1] text-xs py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-black font-semibold"
                          />
                          <datalist id="auditors-list">
                            {availableUsers.map(u => (
                              <option key={u.name} value={u.name}>{u.role}</option>
                            ))}
                          </datalist>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-[#45464d] uppercase tracking-wider mb-1.5">Data da Inspeção</label>
                          <input
                            type="date"
                            required
                            value={formDate}
                            onChange={(e) => setFormDate(e.target.value)}
                            className="w-full bg-white border border-[#cbd5e1] text-xs py-2.5 px-3.5 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-black"
                          />
                        </div>
                      </div>
                    </div>


                  </div>

                  {/* Right Column: Dynamic Checklist and Observations */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden">
                      <div className="p-6 border-b border-[#e2e8f0] bg-[#f8fafc]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="font-sans font-bold text-sm text-[#0f172a]">Checklist de Conformidade 5S</h3>
                            <p className="text-xs text-[#64748b] mt-0.5">Responda Sim ou Não para cada item de acordo com a situação de campo. Os pilares do 5S serão pontuados automaticamente.</p>
                          </div>
                          <span className="bg-black text-white text-[10px] font-black px-2.5 py-1 rounded-md uppercase shrink-0 self-start sm:self-auto">
                            Template: {getTemplateForArea(formAreaId, areas.find(a => a.id === formAreaId)?.department || '').name}
                          </span>
                        </div>
                      </div>

                      {/* Checklist table / Questions grouped by 5S pillar */}
                      <div className="divide-y divide-[#e2e8f0] bg-white">
                        {(() => {
                          const currentAreaObj = areas.find(a => a.id === formAreaId) || areas[0];
                          const currentTemplate = getTemplateForArea(currentAreaObj.id, currentAreaObj.department);
                          const pillarsMetadata = [
                            { key: 'seiri', label: 'SEIRI', emoji: '🟥', title: 'Utilização / Seleção' },
                            { key: 'seiton', label: 'SEITON', emoji: '🟦', title: 'Organização / Ordenação' },
                            { key: 'seiso', label: 'SEISO', emoji: '📘', title: 'Limpeza' },
                            { key: 'seiketsu', label: 'SEIKETSU', emoji: '🟩', title: 'Saúde / Conservação' },
                            { key: 'shitsuke', label: 'SHITSUKE', emoji: '🟨', title: 'Auto-disciplina' }
                          ];

                          return pillarsMetadata.map((p) => {
                            const pQuestions = currentTemplate.questions.filter(q => q.pillar === p.key);
                            if (pQuestions.length === 0) return null;
                            return (
                              <div key={p.key} className="space-y-3 p-5">
                                <div className="flex items-center gap-2 border-b pb-2 bg-slate-50/50 p-1.5 rounded-lg">
                                  <span className="text-sm">{p.emoji}</span>
                                  <h4 className="text-xs font-black text-[#0f172a] uppercase tracking-wider">{p.label} — {p.title}</h4>
                                </div>
                                <div className="space-y-1">
                                  {pQuestions.map((q) => {
                                    const answer = questionAnswers[q.id] || q.positiveAnswer;
                                    const isCompliant = answer === q.positiveAnswer;
                                    return (
                                      <div key={q.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2.5 rounded-lg hover:bg-[#f8fafc] border border-transparent hover:border-[#e2e8f0] transition-all">
                                        <p className="text-xs text-[#334155] font-semibold leading-relaxed max-w-xl">
                                          {q.text}
                                        </p>
                                        <div className="flex gap-1.5 shrink-0">
                                          {(['Sim', 'Não'] as const).map((opt) => {
                                            const isSelected = answer === opt;
                                            const optIsPositive = opt === q.positiveAnswer;
                                            return (
                                              <button
                                                type="button"
                                                key={opt}
                                                onClick={() => setQuestionAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                                className={`px-3 py-1 rounded-lg text-xs font-black transition-all min-w-[55px] border ${
                                                  isSelected
                                                    ? optIsPositive
                                                      ? 'bg-[#ecfdf5] text-[#10b981] border-[#10b981] shadow-xs'
                                                      : 'bg-[#fef2f2] text-[#ef4444] border-[#ef4444] shadow-xs'
                                                    : 'bg-white text-[#64748b] border-[#cbd5e1] hover:bg-[#f8fafc]'
                                                }`}
                                              >
                                                {opt}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>

                      {/* Partial Live calculation box */}
                      <div className="p-5 bg-[#f8fafc] border-t border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="material-symbols-outlined text-[#3b82f6]">calculate</span>
                          <span className="text-xs font-bold text-black">Pontuação Parcial Calculada:</span>
                          <span className="text-base font-black font-mono text-[#3b82f6]">
                            {((Object.values(formScores) as number[]).reduce((a, b) => a + b, 0) / 50) * 100}%
                          </span>
                        </div>

                        {(() => {
                          const selectedFormMY = getMonthAndYearFromDateStr(
                            formDate.includes('-')
                              ? `${formDate.split('-')[2]}/${formDate.split('-')[1]}/${formDate.split('-')[0]}`
                              : formDate
                          );
                          const existingAuditForFormArea = audits.find(a => {
                            if (a.areaId !== formAreaId) return false;
                            if (a.isJustified || a.status === 'Justificada') return false;
                            const my = getMonthAndYearFromDateStr(a.date);
                            return my && selectedFormMY && my.month === selectedFormMY.month && my.year === selectedFormMY.year;
                          });

                          return (
                            <button
                              type="submit"
                              disabled={Boolean(existingAuditForFormArea)}
                              className={`w-full sm:w-auto py-2.5 px-6 font-extrabold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 ${
                                existingAuditForFormArea
                                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                  : 'bg-black hover:opacity-95 active:scale-98 text-white cursor-pointer'
                              }`}
                            >
                              <span className="material-symbols-outlined text-sm font-black">save</span>
                              {existingAuditForFormArea ? 'Área Já Auditada no Mês' : 'Salvar Auditoria'}
                            </button>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Observations, Evidences & Upload Card */}
                    <div className="bg-white p-6 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
                      <div>
                        <h4 className="font-sans font-bold text-sm text-[#0f172a]">Observações Adicionais e Evidências Fotográficas</h4>
                        <p className="text-xs text-[#64748b] mt-0.5">Registre não-conformidades de campo e anexe provas visuais reais</p>
                      </div>

                      <textarea
                        value={formComments}
                        onChange={(e) => setFormComments(e.target.value)}
                        placeholder="Descreva detalhadamente as não-conformidades encontradas ou oportunidades de melhoria registradas na observação de campo..."
                        className="w-full bg-white border border-[#cbd5e1] text-xs py-3 px-4 rounded-lg focus:outline-hidden focus:border-[#3b82f6] min-h-[100px] text-black"
                      ></textarea>

                      {/* File Upload Zone */}
                      <div className="w-full">
                        {/* Drag and Drop Zone */}
                        <div
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          className={`border-2 border-dashed rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                            dragActive ? 'border-[#3b82f6] bg-[#f0f9ff]' : 'border-[#cbd5e1] hover:border-[#94a3b8]'
                          } relative`}
                        >
                          <input
                            type="file"
                            id="audit-file-upload"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                          <span className="material-symbols-outlined text-3xl text-[#94a3b8] mb-2">add_a_photo</span>
                          <p className="text-sm font-bold text-black">Arraste ou clique para anexar evidência fotográfica</p>
                          <p className="text-xs text-[#64748b] mt-1">PNG, JPG, JPEG (limite de 5MB)</p>
                        </div>
                      </div>

                      {/* Upload preview */}
                      {formPhotoUrl && (
                        <div className="pt-2 flex items-center gap-4">
                          <div className="w-24 h-16 rounded-lg overflow-hidden border border-[#e2e8f0] relative shrink-0">
                            <img src={formPhotoUrl} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#10b981] flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">verified_user</span>
                              Imagem anexada com sucesso!
                            </p>
                            <button
                              type="button"
                              onClick={() => setFormPhotoUrl(undefined)}
                              className="text-[10px] font-bold text-[#ef4444] hover:underline mt-1 flex items-center gap-0.5"
                            >
                              <span className="material-symbols-outlined text-xs">delete</span>
                              Remover imagem
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              </motion.div>
            )}

            {/* --- Tab 4: Action Plans & Non-Conformities ('planos-acao') --- */}
            {activeTab === 'planos-acao' && (
              <motion.div
                key="planos-acao"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8 animate-fadeIn"
              >
                {/* Stats Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {/* Total Plans */}
                  <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Total de Planos</span>
                      <p className="text-2xl font-black font-mono text-black">{pendingActions.length}</p>
                    </div>
                    <div className="p-3 bg-[#f1f5f9] text-[#475569] rounded-xl">
                      <span className="material-symbols-outlined text-xl">assignment</span>
                    </div>
                  </div>

                  {/* Pending Non-conformities */}
                  <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Pendentes</span>
                      <p className="text-2xl font-black font-mono text-[#ef4444]">
                        {pendingActions.filter(a => !a.resolved).length}
                      </p>
                    </div>
                    <div className="p-3 bg-[#fef2f2] text-[#ef4444] rounded-xl">
                      <span className="material-symbols-outlined text-xl">report_problem</span>
                    </div>
                  </div>

                  {/* Resolved Non-conformities */}
                  <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Resolvidos</span>
                      <p className="text-2xl font-black font-mono text-[#10b981]">
                        {pendingActions.filter(a => a.resolved).length}
                      </p>
                    </div>
                    <div className="p-3 bg-[#ecfdf5] text-[#10b981] rounded-xl">
                      <span className="material-symbols-outlined text-xl">task_alt</span>
                    </div>
                  </div>

                  {/* Resolution Rate */}
                  <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider">Taxa de Resolução</span>
                      <p className="text-2xl font-black font-mono text-[#3b82f6]">
                        {pendingActions.length > 0
                          ? `${Math.round((pendingActions.filter(a => a.resolved).length / pendingActions.length) * 100)}%`
                          : '100%'}
                      </p>
                    </div>
                    <div className="p-3 bg-[#eff6ff] text-[#3b82f6] rounded-xl">
                      <span className="material-symbols-outlined text-xl">percent</span>
                    </div>
                  </div>
                </div>

                {/* Filters and Search Bar + Create Manual Action */}
                <div className="bg-white p-5 rounded-xl border border-[#e2e8f0] shadow-xs space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Search Input inside plans */}
                      <div className="relative w-full sm:w-56">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] text-sm">search</span>
                        <input
                          type="text"
                          placeholder="Buscar plano de ação..."
                          value={plansSearchQuery}
                          onChange={(e) => setPlansSearchQuery(e.target.value)}
                          className="w-full bg-[#f1f5f9] border border-transparent text-xs py-2 pl-9 pr-4 rounded-lg focus:outline-hidden focus:border-[#3b82f6] text-[#0f172a]"
                        />
                      </div>

                      {/* Area Operational Filter */}
                      <div className="flex items-center gap-1 bg-[#f1f5f9] p-1 rounded-lg">
                        <span className="material-symbols-outlined text-[#64748b] text-sm pl-1.5">grid_view</span>
                        <select
                          value={plansAreaFilter}
                          onChange={(e) => setPlansAreaFilter(e.target.value)}
                          className="bg-transparent border-none text-[11px] font-bold text-[#0f172a] focus:outline-hidden cursor-pointer py-1 pr-2"
                        >
                          <option value="Todas">Todas as Áreas Principais</option>
                          <option value="Administrativo">Administrativo</option>
                          <option value="Armazém">Armazém</option>
                          <option value="Banheiros">Banheiros</option>
                          <option value="Veículos">Veículos</option>
                        </select>
                      </div>

                      {/* Status Filter */}
                      <div className="flex items-center gap-1.5 bg-[#f1f5f9] p-1 rounded-lg">
                        {(['Todos', 'Pendentes', 'Resolvidos'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setPlansStatusFilter(st)}
                            className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                              plansStatusFilter === st
                                ? 'bg-black text-white'
                                : 'text-[#64748b] hover:text-black'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      {/* Severity Filter */}
                      <div className="flex items-center gap-1.5 bg-[#f1f5f9] p-1 rounded-lg">
                        {(['Todos', 'Crítico', 'Alerta'] as const).map((sv) => (
                          <button
                            key={sv}
                            type="button"
                            onClick={() => setPlansSeverityFilter(sv)}
                            className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                              plansSeverityFilter === sv
                                ? 'bg-black text-white'
                                : 'text-[#64748b] hover:text-black'
                            }`}
                          >
                            {sv}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsCreatePlanModalOpen(true)}
                      className="py-2.5 px-4 bg-black text-white hover:opacity-90 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 active:scale-98 shadow-xs shrink-0"
                    >
                      <span className="material-symbols-outlined text-sm">add_circle</span>
                      Criar Plano de Ação
                    </button>
                  </div>
                </div>

                {/* Section Title & Counters */}
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h3 className="font-sans font-bold text-base text-[#0f172a]">
                      Planos de Ação por Áreas Principais
                    </h3>
                    <p className="text-xs text-[#64748b] mt-0.5">
                      Organizados pelas 4 áreas operacionais: Administrativo, Armazém, Banheiros e Veículos
                    </p>
                  </div>
                  <span className="bg-[#f1f5f9] text-[#475569] text-[10px] font-black px-3 py-1.5 rounded-lg border border-[#e2e8f0] uppercase">
                    {filteredPlans.length} Plano(s) em {groupedPlansByArea.length} Área(s) Principal(is)
                  </span>
                </div>

                {/* Grouped Non-conformities / Action Plans by Main Operational Area */}
                {filteredPlans.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#e2e8f0] p-12 text-center text-[#64748b] space-y-2 shadow-xs">
                    <span className="material-symbols-outlined text-4xl text-[#94a3b8]">verified</span>
                    <p className="text-xs font-bold text-black">Nenhum plano de ação ou não conformidade encontrada</p>
                    <p className="text-[11px]">Todas as áreas estão em conformidade com os filtros selecionados!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {groupedPlansByArea.map((group) => {
                      return (
                        <div
                          key={group.key}
                          className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden transition-all"
                        >
                          {/* Main Area Group Header */}
                          <div className="p-4 bg-[#f8fafc] border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-[#0f172a] text-white flex items-center justify-center shrink-0 shadow-xs">
                                <span className="material-symbols-outlined text-xl">
                                  {group.icon}
                                </span>
                              </div>
                              <div>
                                <h4 className="font-sans font-black text-base text-[#0f172a]">
                                  {group.name}
                                </h4>
                                <p className="text-[11px] text-[#64748b] mt-0.5 font-medium">
                                  {group.description}
                                </p>
                              </div>
                            </div>

                            {/* Summary Badges for this Main Area */}
                            <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                              {group.pendingCount > 0 && (
                                <span className="bg-[#fef2f2] text-[#ef4444] border border-[#fecaca] text-[10px] font-extrabold px-2.5 py-1 rounded-md flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse"></span>
                                  {group.pendingCount} Pendente{group.pendingCount > 1 ? 's' : ''}
                                </span>
                              )}
                              {group.resolvedCount > 0 && (
                                <span className="bg-[#ecfdf5] text-[#10b981] border border-[#a7f3d0] text-[10px] font-extrabold px-2.5 py-1 rounded-md flex items-center gap-1">
                                  <span className="material-symbols-outlined text-xs">check_circle</span>
                                  {group.resolvedCount} Resolvido{group.resolvedCount > 1 ? 's' : ''}
                                </span>
                              )}
                              <span className="bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1] text-[10px] font-black px-2.5 py-1 rounded-md uppercase">
                                {group.totalCount} Plano{group.totalCount > 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>

                          {/* Individual Action Plans in this Main Area */}
                          <div className="divide-y divide-[#e2e8f0] bg-white">
                            {group.plans.map((action) => {
                              const areaObj = areas.find(a => a.id === action.areaId || a.name === action.areaName);
                              return (
                                <div
                                  key={action.id}
                                  className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all ${
                                    action.resolved ? 'bg-slate-50/40 opacity-80' : 'hover:bg-[#fafbfb]'
                                  }`}
                                >
                                  <div className="space-y-2.5 max-w-2xl">
                                    <div className="flex flex-wrap items-center gap-2">
                                      {/* Sub-area badge */}
                                      <span className="bg-[#0f172a] text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wide">
                                        {action.areaName}
                                      </span>
                                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                                        action.severity === 'Crítico'
                                          ? 'bg-[#fef2f2] text-[#ef4444] border-[#fecaca]'
                                          : 'bg-[#fffbeb] text-[#f59e0b] border-[#fde68a]'
                                      }`}>
                                        {action.severity}
                                      </span>
                                      <span className="text-[10px] text-[#64748b] font-medium font-mono">
                                        Criado em {action.dateCreated}
                                      </span>
                                      {action.resolved && action.resolvedDate && (
                                        <span className="bg-[#ecfdf5] text-[#10b981] border border-[#a7f3d0] text-[9px] font-black uppercase px-2 py-0.5 rounded flex items-center gap-0.5">
                                          <span className="material-symbols-outlined text-[10px] font-black">check_circle</span>
                                          Resolvido em {action.resolvedDate}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs font-bold text-black leading-relaxed">
                                      {action.description}
                                    </p>
                                    {areaObj?.manager && (
                                      <p className="text-[10px] text-[#64748b] flex items-center gap-1 font-medium">
                                        <span className="material-symbols-outlined text-xs text-[#94a3b8]">person</span>
                                        Líder da Área: <span className="text-[#334155] font-bold">{areaObj.manager}</span>
                                      </p>
                                    )}
                                  </div>

                                  {/* Resolution Actions */}
                                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch lg:self-auto min-w-[300px]">
                                    {!action.resolved ? (
                                      <>
                                        <input
                                          type="text"
                                          placeholder="Descreva a resolução..."
                                          value={actionResolutionText[action.id] || ''}
                                          onChange={(e) => setActionResolutionText(prev => ({ ...prev, [action.id]: e.target.value }))}
                                          className="bg-slate-50 border border-[#cbd5e1] text-xs py-1.5 px-3 rounded-lg focus:outline-hidden focus:bg-white focus:border-[#10b981] text-black w-full"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleResolveAction(action.id, actionResolutionText[action.id])}
                                          disabled={!(actionResolutionText[action.id]?.trim())}
                                          className={`py-1.5 px-3 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shrink-0 shadow-xs ${
                                            actionResolutionText[action.id]?.trim() 
                                              ? 'bg-[#10b981] hover:bg-[#059669] active:scale-95' 
                                              : 'bg-[#cbd5e1] cursor-not-allowed'
                                          }`}
                                        >
                                          <span className="material-symbols-outlined text-xs font-black">task_alt</span>
                                          Concluir
                                        </button>
                                      </>
                                    ) : (
                                      <div className="flex flex-col text-right w-full">
                                        <div className="flex items-center justify-end gap-1.5 text-[#10b981] text-xs font-black">
                                          <span className="material-symbols-outlined text-sm">verified_user</span>
                                          Resolvido
                                        </div>
                                        {action.resolution && (
                                          <p className="text-[10px] text-[#64748b] mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100 max-w-xs text-left inline-block self-end font-medium">
                                            <span className="font-bold text-[#475569]">Resolução:</span> {action.resolution}
                                          </p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* --- Overlay Modals --- */}
      {/* 1. Modal for adding a new area */}
      <AreaModal
        isOpen={isAreaModalOpen}
        onClose={() => setIsAreaModalOpen(false)}
        onSave={handleAddNewArea}
      />

      {/* 2. Modal for managing Action Plans (Pending non-conformances) */}
      <PendingActionsModal
        isOpen={isPendingModalOpen}
        onClose={() => setIsPendingModalOpen(false)}
        actions={pendingActions}
        onResolve={handleResolveAction}
      />

      {/* 3. Modal for viewing audit details */}
      <AuditDetailsModal
        isOpen={isAuditDetailsModalOpen}
        onClose={() => {
          setIsAuditDetailsModalOpen(false);
          setSelectedAuditForDetails(null);
        }}
        audit={selectedAuditForDetails}
        area={areas.find(a => a.id === selectedAuditForDetails?.areaId) || null}
        onUpdateAuditDate={handleUpdateAuditDate}
        onUpdateAuditAuditor={handleUpdateAuditAuditor}
        onDeleteAudit={handleDeleteAudit}
      />

      {/* 4. Modal for creating action plans manually */}
      <CreateActionPlanModal
        isOpen={isCreatePlanModalOpen}
        onClose={() => setIsCreatePlanModalOpen(false)}
        areas={areas}
        onSave={handleCreateActionPlan}
      />

      {/* 5. Modal for generating monthly audit report */}
      <MonthlyReportModal
        isOpen={isMonthlyReportModalOpen}
        onClose={() => setIsMonthlyReportModalOpen(false)}
        audits={audits.filter(a => !isSeptemberAudit(a.date))}
        areas={areas}
        availableMonths={availableMonths}
        initialMonth={selectedMonthFilter !== 'Todos' ? selectedMonthFilter : (availableMonths[0] || 'Todos')}
      />
    </div>
  );
}
