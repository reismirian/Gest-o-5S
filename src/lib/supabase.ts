import { createClient } from '@supabase/supabase-js';
import { Area, Audit, PendingAction, UserProfile } from '../types';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Log Supabase configuration status
if (isSupabaseConfigured) {
  console.log('Supabase configurado com sucesso! Conexão ativa.');
} else {
  console.warn(
    'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no seu arquivo .env para ativar a sincronização em nuvem.'
  );
}

// Data synchronization helpers

export async function fetchAreas(): Promise<Area[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('areas')
      .select('*')
      .order('id');
    
    if (error) throw error;
    if (!data) return [];
    
    // Convert DB snake_case back to camelCase
    return data.map((item: any) => ({
      id: item.id,
      name: item.name,
      icon: item.icon,
      department: item.department,
      manager: item.manager,
      lastAudited: item.last_audited,
      lastAuditor: item.last_auditor,
      visualReferenceUrl: item.visual_reference_url,
      scheduledDate: item.scheduled_date
    }));
  } catch (error) {
    console.warn('Erro ao buscar áreas do Supabase:', error);
    return null;
  }
}

export async function saveArea(area: Area): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('areas')
      .upsert({
        id: area.id,
        name: area.name,
        icon: area.icon,
        department: area.department,
        manager: area.manager,
        last_audited: area.lastAudited || null,
        last_auditor: area.lastAuditor || null,
        visual_reference_url: area.visualReferenceUrl,
        scheduled_date: area.scheduledDate || null
      });
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.warn('Erro ao salvar área no Supabase:', error);
    return false;
  }
}

export async function fetchAudits(): Promise<Audit[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('audits')
      .select('id, date, area_id, auditor, scores, total_score, percentage, comments, status, answers')
      .order('date', { ascending: false });
    
    if (error) throw error;
    if (!data) return [];
    
    return data.map((item: any) => ({
      id: item.id,
      date: item.date,
      areaId: item.area_id,
      auditor: item.auditor,
      scores: item.scores,
      totalScore: item.total_score,
      percentage: Number(item.percentage),
      comments: item.comments || '',
      photoUrl: undefined, // Carregado sob demanda
      status: item.status,
      answers: item.answers || undefined
    }));
  } catch (error) {
    console.warn('Erro ao buscar auditorias do Supabase:', error);
    return null;
  }
}

export async function fetchAuditPhoto(auditId: string): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('audits')
      .select('photo_url')
      .eq('id', auditId)
      .maybeSingle();
    
    if (error) throw error;
    return data?.photo_url || null;
  } catch (error) {
    console.warn(`Erro ao buscar foto da auditoria ${auditId}:`, error);
    return null;
  }
}

export async function saveAudit(audit: Audit): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('audits')
      .upsert({
        id: audit.id,
        date: audit.date,
        area_id: audit.areaId,
        auditor: audit.auditor,
        scores: audit.scores,
        total_score: audit.totalScore,
        percentage: audit.percentage,
        comments: audit.comments || null,
        photo_url: audit.photoUrl || null,
        status: audit.status,
        answers: audit.answers || null
      });
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.warn('Erro ao salvar auditoria no Supabase:', error);
    return false;
  }
}

export async function fetchPendingActions(): Promise<PendingAction[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('pending_actions')
      .select('*')
      .order('date_created', { ascending: false });
    
    if (error) throw error;
    if (!data) return [];
    
    return data.map((item: any) => ({
      id: item.id,
      areaId: item.area_id,
      areaName: item.area_name,
      description: item.description,
      severity: item.severity,
      dateCreated: item.date_created,
      resolved: item.resolved,
      resolvedDate: item.resolved_date || undefined,
      resolution: item.resolution || undefined
    }));
  } catch (error) {
    console.warn('Erro ao buscar planos de ação do Supabase:', error);
    return null;
  }
}

export async function savePendingAction(action: PendingAction): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('pending_actions')
      .upsert({
        id: action.id,
        area_id: action.areaId,
        area_name: action.areaName,
        description: action.description,
        severity: action.severity,
        date_created: action.dateCreated,
        resolved: action.resolved,
        resolved_date: action.resolvedDate || null,
        resolution: action.resolution || null
      });
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.warn('Erro ao salvar plano de ação no Supabase:', error);
    return false;
  }
}

export async function fetchUserProfiles(): Promise<UserProfile[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('name, role, avatar_url, password');
    
    if (error) throw error;
    if (!data) return [];
    
    return data.map((item: any) => ({
      name: item.name,
      role: item.role,
      avatarUrl: item.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      password: item.password
    }));
  } catch (error) {
    console.warn('Erro ao buscar usuários do Supabase:', error);
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile, password?: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('user_profiles')
      .upsert({
        name: profile.name,
        role: profile.role,
        avatar_url: profile.avatarUrl,
        password: password || '123'
      });
    
    if (error) throw error;
    return true;
  } catch (error) {
    console.warn('Erro ao salvar perfil de usuário no Supabase:', error);
    return false;
  }
}
