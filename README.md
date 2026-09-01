# HSSE Risk Register Web Application

Aplikasi web modern untuk manajemen identifikasi bahaya, penilaian risiko K3LL, dan penentuan kendali risiko menggunakan **Next.js (App Router)**, **Tailwind CSS**, **Lucide React**, **@supabase/supabase-js**, dan **ExcelJS**.

## ✨ Fitur Utama

1. **Dashboard Manajemen Risiko Real-Time**:
   - 6 KPI Card Metrik Risiko: Total Risiko, Kategori Risiko (High, Mod-High, Mod, Low-Mod, Low), serta status Open, In Progress, dan Closed.
2. **Matriks Risiko 5x5 Interaktif (Heatmap)**:
   - Visualisasi Likelihood vs. Severity dengan 5 level ALARP.
   - Fitur klik sel matriks untuk memfilter data pada tabel secara dinamis.
3. **Formulir Asesmen Risiko Lengkap**:
   - Hierarki Pengendalian 5 Tingkat (Eliminasi, Substitusi, Rekayasa Teknik, Administrasi, APD).
4. **Export & Laporan**:
   - Export ke format Excel (.xlsx) dengan struktur kolom profesional.
   - Fitur Print View ramah cetak (A4 Landscape / PDF).
   - Auto-preview kalkulasi skor & kategori warna risiko saat Likelihood & Severity dipilih.
4. **Master Data Risk Table**:
   - Live Search & Multi-filter (Aspek HSSE, Status, Tingkat Risiko).
   - Modal Edit & Delete.
5. **Export & Laporan**:
   - Clean Print / PDF mode view siap cetak dokumen laporan resmi.
6. **Dual Mode Storage**:
   - Otomatis tersambung ke Supabase saat env variable diisi.
   - Fallback otomatis ke LocalStorage & initial mock data lengkap bila offline / tanpa kredensial Supabase.

## 🚀 Cara Menjalankan

```bash
# 1. Install dependencies
npm install

# 2. Jalankan development server
npm run dev

# Buka http://localhost:3000 pada browser
```

## 🗄️ Skema Tabel Supabase (SQL DDL)

Jika ingin membuat tabel di Supabase:

```sql
create table risks (
  id uuid primary key default gen_random_uuid(),
  activity text not null,
  hazard_threat text not null,
  aspect_category text not null check (aspect_category in ('Health', 'Safety', 'Security', 'Environment', 'Social')),
  impact_category text not null check (impact_category in ('People', 'Environment', 'Asset', 'Reputation')),
  risk_description text,
  existing_control_type text not null check (existing_control_type in ('EL', 'SUB', 'EC', 'AC', 'APD')),
  existing_control_desc text,
  initial_likelihood int not null check (initial_likelihood between 1 and 5),
  initial_severity int not null check (initial_severity between 1 and 5),
  initial_risk_score int not null,
  additional_control_type text not null check (additional_control_type in ('EL', 'SUB', 'EC', 'AC', 'APD')),
  additional_control_desc text,
  residual_likelihood int not null check (residual_likelihood between 1 and 5),
  residual_severity int not null check (residual_severity between 1 and 5),
  residual_risk_score int not null,
  pic text not null,
  due_date date,
  status text not null check (status in ('Open', 'In Progress', 'Closed')),
  legal_standard text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security) if needed
alter table risks enable row level security;
create policy "Allow all access to risks" on risks for all using (true) with check (true);
```
