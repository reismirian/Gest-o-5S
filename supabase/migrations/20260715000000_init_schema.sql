-- 5S Audit Management System - Supabase Migration Schema
-- Generated: 2026-07-15 05:30:00

-- Create tables

-- 1. User Profiles & Credentials
CREATE TABLE IF NOT EXISTS public.user_profiles (
    name TEXT PRIMARY KEY,
    role TEXT NOT NULL,
    avatar_url TEXT,
    password TEXT, -- For custom simple auth
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. 5S Areas
CREATE TABLE IF NOT EXISTS public.areas (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    department TEXT NOT NULL,
    manager TEXT NOT NULL,
    last_audited TEXT,
    last_auditor TEXT,
    visual_reference_url TEXT,
    scheduled_date TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. 5S Audits
CREATE TABLE IF NOT EXISTS public.audits (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    area_id TEXT REFERENCES public.areas(id) ON DELETE CASCADE,
    auditor TEXT NOT NULL,
    scores JSONB NOT NULL, -- Format: { seiri: number, seiton: number, seiso: number, seiketsu: number, shitsuke: number }
    total_score INTEGER NOT NULL,
    percentage NUMERIC NOT NULL,
    comments TEXT,
    photo_url TEXT,
    status TEXT NOT NULL CHECK (status IN ('Conforme', 'Alerta', 'Crítico')),
    answers JSONB, -- Format: Record<string, 'Sim' | 'Não'>
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Pending Action Plans
CREATE TABLE IF NOT EXISTS public.pending_actions (
    id TEXT PRIMARY KEY,
    area_id TEXT REFERENCES public.areas(id) ON DELETE CASCADE,
    area_name TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('Crítico', 'Alerta')),
    date_created TEXT NOT NULL,
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    resolved_date TEXT,
    resolution TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on all tables (by default, allow read/write access for simplicity, or authenticate)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pending_actions ENABLE ROW LEVEL SECURITY;

-- Create Policies for public anon access (perfect for early-stage prototype connected to frontend)
CREATE POLICY "Allow public select on user_profiles" ON public.user_profiles FOR SELECT USING (true);
CREATE POLICY "Allow public insert on user_profiles" ON public.user_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on user_profiles" ON public.user_profiles FOR UPDATE USING (true);

CREATE POLICY "Allow public select on areas" ON public.areas FOR SELECT USING (true);
CREATE POLICY "Allow public insert on areas" ON public.areas FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on areas" ON public.areas FOR UPDATE USING (true);

CREATE POLICY "Allow public select on audits" ON public.audits FOR SELECT USING (true);
CREATE POLICY "Allow public insert on audits" ON public.audits FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on audits" ON public.audits FOR UPDATE USING (true);

CREATE POLICY "Allow public select on pending_actions" ON public.pending_actions FOR SELECT USING (true);
CREATE POLICY "Allow public insert on pending_actions" ON public.pending_actions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on pending_actions" ON public.pending_actions FOR UPDATE USING (true);

-- Seed initial data

-- Seed default user profiles
INSERT INTO public.user_profiles (name, role, avatar_url, password)
VALUES 
('Ricardo Souza', 'Diretor de Ops', 'https://lh3.googleusercontent.com/aida-public/AB6AXuArutaexBcREOYBDdzL0XedGP41iGki-fzwhlqFQNWrixsVMU6Tp0cVSF2I30iS7RJhNSWcvSeNa-HmsoMBqRgwBWMs5mVIjLL8QjVoAI1l8EuZAFD6sSoPhrB1Ps4OaquIjxf0UMM-hDXjOr1yXEGapq0ao60v1H5lmTw2UnSoEGwKlvSS_sBFMSyhJVM8DazHtC55sWJj8FXoz30KNlMhbT3ydJQIHSIhswqeDYhd1ZlIDQA9Y4fJ12plQoTJBh42xxm8SMmVhrc', '123'),
('Audit User', 'Supervisor Nível 1', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBI25MrTkFBT9gX0gcjBL7ydTIVwrLXTljD6nXOxQruNfhfAQnOlyjsdc4FOqFPSbJf8Ur12Ix5hduE3YATTYz7ujph3Zxlv4XhRHh5ScgsjDJ7haEGS6OIQeL-RzvuJzEWPMhYn0I4QmonoiKzm3DRQW4zn2KMox7sqw41cC5s1CbggAluGpDv5wanJmUV1KG05Kd0X4fDxM2xHVNqEaD9OW6ZPlk8pNGe8Gpp1Ia89iS-g11YKSUoZVbRbUMzVAYEeZlbX3LOG8s', '123')
ON CONFLICT (name) DO NOTHING;

-- Seed initial 5S Areas
INSERT INTO public.areas (id, name, icon, department, manager, last_audited, last_auditor, visual_reference_url, scheduled_date)
VALUES
('sala_pecas', 'SALA - PEÇAS', 'construction', 'Administrativas', 'Juliana Costa', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600', NULL),
('sala_arquivos', 'SALA - ARQUIVOS', 'folder_open', 'Administrativas', 'Juliana Costa', '10/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_cestas_basicas', 'SALA - CESTAS BÁSICAS', 'shopping_basket', 'Administrativas', 'Carlos Mendes', '12/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_reuniao', 'SALA - REUNIÃO', 'groups', 'Administrativas', 'Juliana Costa', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_financeiro', 'SALA - FINANCEIRO', 'payments', 'Administrativas', 'Aline Souza', '09/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_fred', 'SALA - FRED', 'person', 'Administrativas', 'Fred Oliveira', NULL, NULL, 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_rh', 'SALA - RH', 'badge', 'Administrativas', 'Sônia Medeiros', '08/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_ti', 'SALA - TI', 'computer', 'Administrativas', 'Mateus Pinheiro', '11/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('recepcao_adm', 'RECEPÇÃO ADM', 'desk', 'Administrativas', 'Mateus Pinheiro', '13/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_compras', 'SALA - COMPRAS', 'local_mall', 'Administrativas', 'Aline Souza', '12/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_faturamento', 'SALA - FATURAMENTO', 'receipt_long', 'Administrativas', 'Aline Souza', '10/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('sala_logistica', 'SALA - LOGÍSTICA', 'local_shipping', 'Administrativas', 'Fred Oliveira', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('cozinha', 'COZINHA', 'restaurant', 'Administrativas', 'Marta Ribeiro', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600', NULL),
('refeitorio', 'REFEITÓRIO', 'local_pizza', 'Administrativas', 'Marta Ribeiro', '14/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600', NULL),
('corredor_adm', 'CORREDOR ADM', 'view_week', 'Administrativas', 'Mateus Pinheiro', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600', NULL),
('corredor_armazem', 'CORREDOR - ARMAZÉM', 'view_week', 'Armazém', 'Roberto Antunes', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('sala_expedicao', 'SALA - EXPEDIÇÃO', 'outbox', 'Armazém', 'Roberto Antunes', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('sala_coordenacao', 'SALA - COORDENAÇÃO', 'manage_accounts', 'Armazém', 'Roberto Antunes', '11/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('armario_epi', 'ARMÁRIO - EPI', 'assignment_ind', 'Armazém', 'Roberto Antunes', '12/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('armario_ferramentas', 'ARMÁRIO - FERRAMENTAS', 'home_repair_service', 'Armazém', 'Roberto Antunes', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('carrinho_expedicao', 'CARRINHO - EXPEDIÇÃO', 'shopping_cart', 'Armazém', 'Gerson Santos', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('carrinho_recebimento', 'CARRINHO - RECEBIMENTO', 'shopping_cart', 'Armazém', 'Gerson Santos', '10/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('carrinho_abastecimento', 'CARRINHO - ABASTECIMENTO', 'shopping_cart', 'Armazém', 'Gerson Santos', '12/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('gaiola_bloqueados', 'GAIOLA - BLOQUEADOS', 'grid_view', 'Armazém', 'Roberto Antunes', '14/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('area_paletes', 'ÁREA - PALETES', 'layers', 'Armazém', 'Gerson Santos', '09/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('retorno_rota', 'RETORNO DE ROTA', 'assignment_return', 'Armazém', 'Roberto Antunes', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('wc_armazem_masc', 'WC ARMAZÉM MASCULINO', 'wc', 'Banheiros', 'Roberto Antunes', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600', NULL),
('wc_armazem_fem', 'WC ARMAZÉM FEMININO', 'wc', 'Banheiros', 'Roberto Antunes', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600', NULL),
('wc_adm_masc', 'WC ADM MASCULINO', 'wc', 'Banheiros', 'Mateus Pinheiro', '12/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600', NULL),
('wc_adm_fem', 'WC ADM FEMININO', 'wc', 'Banheiros', 'Mateus Pinheiro', '14/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600', NULL),
('vestuario_masc', 'VESTUÁRIO MASCULINO', 'checkroom', 'Banheiros', 'Roberto Antunes', '11/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600', NULL),
('vestuario_fem', 'VESTUÁRIO FEMININO', 'checkroom', 'Banheiros', 'Roberto Antunes', '10/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600', NULL),
('caminhao_01', 'CAMINHÃO 01 (PLACA AAA-1234)', 'local_shipping', 'Veículos', 'José Silveira', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600', NULL),
('caminhao_02', 'CAMINHÃO 02 (PLACA BBB-5678)', 'local_shipping', 'Veículos', 'José Silveira', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600', NULL),
('caminhao_03', 'CAMINHÃO 03 (PLACA CCC-9012)', 'local_shipping', 'Veículos', 'José Silveira', '12/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600', NULL),
('carreta_01', 'CARRETA 01 (PLACA DDD-3456)', 'local_shipping', 'Veículos', 'Marcos Rocha', '11/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600', NULL),
('carreta_02', 'CARRETA 02 (PLACA EEE-7890)', 'local_shipping', 'Veículos', 'Marcos Rocha', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600', NULL),
('carro_adm_01', 'CARRO ADM (PLACA FFF-1234)', 'directions_car', 'Veículos', 'Fred Oliveira', '10/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=600', NULL),
('motos', 'MOTOS (ENTREGAS)', 'two_wheeler', 'Veículos', 'Fred Oliveira', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=600', NULL),
('empilhadeira_01', 'EMPILHADEIRA 01', 'forklift', 'Veículos', 'Roberto Antunes', '13/07/2026', 'Ricardo Souza', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL),
('empilhadeira_02', 'EMPILHADEIRA 02', 'forklift', 'Veículos', 'Roberto Antunes', '14/07/2026', 'Audit User', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', NULL)
ON CONFLICT (id) DO NOTHING;

-- Seed default initial pending actions
INSERT INTO public.pending_actions (id, area_id, area_name, description, severity, date_created, resolved)
VALUES
('action-1', 'corredor_armazem', 'CORREDOR - ARMAZÉM', 'Corredor do armazém obstruído com pallets de madeira vazios acumulados.', 'Crítico', '14/07/2026', FALSE),
('action-2', 'cozinha', 'COZINHA', 'Limpeza geral profunda na área de preparo de alimentos e pia.', 'Alerta', '14/07/2026', FALSE),
('action-3', 'recepcao_adm', 'RECEPÇÃO ADM', 'Fixar e organizar fiação solta de rede e energia sob o balcão da recepção.', 'Alerta', '13/07/2026', FALSE)
ON CONFLICT (id) DO NOTHING;
