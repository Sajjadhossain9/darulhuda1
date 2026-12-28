-- Run once in a NEW Darul Huda project. Never in Goal Jatra.
begin;
create table public.dh_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.dh_departments (
 id text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
 name_bn text not null, name_en text not null default '',
 description_bn text not null default '', description_en text not null default '',
 programs text not null default '', sort_order integer not null default 0, published boolean not null default false
);
create table public.dh_content (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('teacher','hafiz','notice','video','syllabus','fee','prospectus','information')),
 department_id text references public.dh_departments(id) on delete restrict,
 title_bn text not null, title_en text not null default '', body_bn text not null default '', body_en text not null default '',
 url text not null default '', amount numeric(12,2) check(amount>=0),
 sort_order integer not null default 0, published boolean not null default false
);
create table public.dh_settings (id integer primary key check(id=1), admissions_open boolean not null default false);
create table public.dh_admissions (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 department_id text not null references public.dh_departments(id) on delete restrict,
 program text not null check(char_length(program) between 1 and 100),
 student_name text not null check(char_length(student_name) between 2 and 100),
 guardian_name text not null check(char_length(guardian_name) between 2 and 100),
 phone text not null check(phone ~ '^01[3-9][0-9]{8}$'),
 age integer not null check(age between 3 and 99),
 address text not null check(char_length(address) between 2 and 500),
 status text not null default 'new' check(status in ('new','reviewing','approved','rejected')),
 sheet_status text not null default 'pending' check(sheet_status in ('pending','synced','failed')),
 consent boolean not null check(consent)
);
create index dh_admissions_phone_time on public.dh_admissions(phone,created_at desc);
create index dh_content_department on public.dh_content(department_id);
alter table public.dh_admins enable row level security;
alter table public.dh_departments enable row level security;
alter table public.dh_content enable row level security;
alter table public.dh_settings enable row level security;
alter table public.dh_admissions enable row level security;
revoke all on public.dh_admins,public.dh_departments,public.dh_content,public.dh_settings,public.dh_admissions from anon,authenticated;
grant select on public.dh_departments,public.dh_content,public.dh_settings to anon,authenticated;
grant select on public.dh_admins to authenticated;
grant insert,update,delete on public.dh_departments,public.dh_content to authenticated;
grant update on public.dh_settings to authenticated;
grant select on public.dh_admissions to authenticated;
grant update(status) on public.dh_admissions to authenticated;
grant all on public.dh_admins,public.dh_departments,public.dh_content,public.dh_settings,public.dh_admissions to service_role;
create policy own_admin on public.dh_admins for select to authenticated using(user_id=(select auth.uid()));
create policy dept_public on public.dh_departments for select to anon,authenticated using(published);
create policy content_public on public.dh_content for select to anon,authenticated using(published and (department_id is null or exists(select 1 from public.dh_departments d where d.id=department_id and d.published)));
create policy settings_public on public.dh_settings for select to anon,authenticated using(true);
create policy dept_admin on public.dh_departments for all to authenticated using(exists(select 1 from public.dh_admins where user_id=(select auth.uid()))) with check(exists(select 1 from public.dh_admins where user_id=(select auth.uid())));
create policy content_admin on public.dh_content for all to authenticated using(exists(select 1 from public.dh_admins where user_id=(select auth.uid()))) with check(exists(select 1 from public.dh_admins where user_id=(select auth.uid())));
create policy settings_admin on public.dh_settings for update to authenticated using(exists(select 1 from public.dh_admins where user_id=(select auth.uid()))) with check(exists(select 1 from public.dh_admins where user_id=(select auth.uid())));
create policy admissions_admin_read on public.dh_admissions for select to authenticated using(exists(select 1 from public.dh_admins where user_id=(select auth.uid())));
create policy admissions_admin_update on public.dh_admissions for update to authenticated using(exists(select 1 from public.dh_admins where user_id=(select auth.uid()))) with check(exists(select 1 from public.dh_admins where user_id=(select auth.uid())));
insert into public.dh_settings values(1,false);
insert into public.dh_departments values
('academy','দারুল হুদা একাডেমি','Darul Huda Academy','প্লে থেকে পঞ্চম শ্রেণি (ছাত্র/ছাত্রী)। ইসলামী ও জেনারেল শিক্ষার সমন্বয়।','Playgroup through Grade Five, for boys and girls. Integrated Islamic and general education.','প্লে,নার্সারি,প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ,পঞ্চম',1,true),
('boys','দারুল হুদা মাদরাসা (বালক শাখা)','Darul Huda Madrasah – Boys','তৃতীয় থেকে পঞ্চম শ্রেণি; মক্তব, নাজেরা ও হিফজুল কুরআন।','Grades Three through Five; Maktab, Nazera and Hifzul Quran.','মক্তব,নাজেরা,হিফজুল কুরআন',2,true),
('girls','দারুল হুদা মাদরাসা (বালিকা শাখা)','Darul Huda Madrasah – Girls','তৃতীয় থেকে পঞ্চম শ্রেণি; মক্তব, নাজেরা ও হিফজুল কুরআন।','Grades Three through Five; Maktab, Nazera and Hifzul Quran.','মক্তব,নাজেরা,হিফজুল কুরআন',3,true),
('after-school','আফটার স্কুল মাকতাব','After School Maktab','স্কুলগামী শিক্ষার্থীদের কুরআন, মাসাইল ও ফরযে আইন শিক্ষা।','Quran, Islamic practices and essential religious knowledge for school-going students.','মক্তব,নাজেরা,হিফজুল কুরআন',4,true);
insert into public.dh_content(kind,title_bn,title_en,url,sort_order,published) values
('prospectus','মাদরাসা পরিচিতি','Institution prospectus','prospectus/front.webp',1,true),
('prospectus','ভর্তি, ফি ও পাঠ্যসূচি','Admission, fees and syllabus','prospectus/back.webp',2,true);
insert into public.dh_content(kind,department_id,title_bn,title_en,body_bn,body_en,url,published)
select 'syllabus',id,'বার্ষিক পাঠ্যসূচি','Annual syllabus','প্রসপেক্টাসে শ্রেণিভিত্তিক পাঠ্যসূচি দেখুন।','See the prospectus for the printed class-wise syllabus.','prospectus/back.webp',true from public.dh_departments;
insert into public.dh_content(kind,department_id,title_bn,title_en,body_bn,body_en,url,published)
select 'fee',id,'প্রকাশিত ফি তালিকা','Printed fee schedule','প্রসপেক্টাসের ফি তালিকা দেখুন। বর্তমান ফি অফিস থেকে নিশ্চিত করুন।','See the printed schedule; confirm current fees with the office.','prospectus/back.webp',true from public.dh_departments;
-- Editable fee drafts transcribed from the supplied leaflet. Review current rates before publishing.
insert into public.dh_content(kind,department_id,title_bn,title_en,body_bn,body_en,amount,sort_order,published) values
('fee','academy','প্লে – ভর্তি ফরম','Play – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,10,false),
('fee','academy','প্লে – ভর্তি ফি','Play – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,11,false),
('fee','academy','প্লে – উন্নয়ন ফি','Play – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,13,false),
('fee','academy','প্লে – আইডি কার্ড','Play – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,14,false),
('fee','academy','প্লে – মাসিক বেতন','Play – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',900,15,false),
('fee','academy','নার্সারি – ভর্তি ফরম','Nursery – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,20,false),
('fee','academy','নার্সারি – ভর্তি ফি','Nursery – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,21,false),
('fee','academy','নার্সারি – সেশন ফি','Nursery – Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2550,22,false),
('fee','academy','নার্সারি – উন্নয়ন ফি','Nursery – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,23,false),
('fee','academy','নার্সারি – আইডি কার্ড','Nursery – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,24,false),
('fee','academy','নার্সারি – মাসিক বেতন','Nursery – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1000,25,false),
('fee','academy','প্রথম – ভর্তি ফরম','Grade 1 – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,30,false),
('fee','academy','প্রথম – ভর্তি ফি','Grade 1 – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2950,31,false),
('fee','academy','প্রথম – সেশন ফি','Grade 1 – Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2650,32,false),
('fee','academy','প্রথম – উন্নয়ন ফি','Grade 1 – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,33,false),
('fee','academy','প্রথম – আইডি কার্ড','Grade 1 – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,34,false),
('fee','academy','প্রথম – মাসিক বেতন','Grade 1 – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1200,35,false),
('fee','academy','দ্বিতীয় – ভর্তি ফরম','Grade 2 – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,40,false),
('fee','academy','দ্বিতীয় – ভর্তি ফি','Grade 2 – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2950,41,false),
('fee','academy','দ্বিতীয় – সেশন ফি','Grade 2 – Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2750,42,false),
('fee','academy','দ্বিতীয় – উন্নয়ন ফি','Grade 2 – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,43,false),
('fee','academy','দ্বিতীয় – আইডি কার্ড','Grade 2 – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,44,false),
('fee','academy','দ্বিতীয় – মাসিক বেতন','Grade 2 – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1300,45,false),
('fee','academy','তৃতীয় – ভর্তি ফরম','Grade 3 – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,50,false),
('fee','academy','তৃতীয় – ভর্তি ফি','Grade 3 – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',3050,51,false),
('fee','academy','তৃতীয় – সেশন ফি','Grade 3 – Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,52,false),
('fee','academy','তৃতীয় – উন্নয়ন ফি','Grade 3 – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,53,false),
('fee','academy','তৃতীয় – আইডি কার্ড','Grade 3 – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,54,false),
('fee','academy','তৃতীয় – মাসিক বেতন','Grade 3 – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,55,false),
('fee','academy','চতুর্থ – ভর্তি ফরম','Grade 4 – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,60,false),
('fee','academy','চতুর্থ – ভর্তি ফি','Grade 4 – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',3050,61,false),
('fee','academy','চতুর্থ – সেশন ফি','Grade 4 – Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,62,false),
('fee','academy','চতুর্থ – উন্নয়ন ফি','Grade 4 – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,63,false),
('fee','academy','চতুর্থ – আইডি কার্ড','Grade 4 – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,64,false),
('fee','academy','চতুর্থ – মাসিক বেতন','Grade 4 – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,65,false),
('fee','academy','পঞ্চম – ভর্তি ফরম','Grade 5 – Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,70,false),
('fee','academy','পঞ্চম – ভর্তি ফি','Grade 5 – Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',3150,71,false),
('fee','academy','পঞ্চম – সেশন ফি','Grade 5 – Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,72,false),
('fee','academy','পঞ্চম – উন্নয়ন ফি','Grade 5 – Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,73,false),
('fee','academy','পঞ্চম – আইডি কার্ড','Grade 5 – ID card','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',200,74,false),
('fee','academy','পঞ্চম – মাসিক বেতন','Grade 5 – Monthly tuition','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,75,false),
('fee','boys','ভর্তি ফরম','Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,10,false),
('fee','boys','ভর্তি ফি','Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',3050,11,false),
('fee','boys','সেশন ফি','Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,12,false),
('fee','boys','উন্নয়ন ফি','Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,13,false),
('fee','boys','টিউশন ফি','Tuition fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2000,14,false),
('fee','boys','মেইনটেন্যান্স ফি','Maintenance fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',500,15,false),
('fee','boys','খাবার ফি (আবাসিক ও অনাবাসিক)','Meal fee (boarding and non-boarding)','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2000,16,false),
('fee','boys','লকার ফি (আবাসিক ও অনাবাসিক, এককালীন)','Locker fee (boarding and non-boarding, one time)','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1000,17,false),
('fee','girls','ভর্তি ফরম','Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',150,10,false),
('fee','girls','ভর্তি ফি','Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',3050,11,false),
('fee','girls','সেশন ফি','Session fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2850,12,false),
('fee','girls','উন্নয়ন ফি','Development fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1500,13,false),
('fee','girls','টিউশন ফি','Tuition fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2000,14,false),
('fee','girls','মেইনটেন্যান্স ফি','Maintenance fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',500,15,false),
('fee','girls','খাবার ফি (আবাসিক ও অনাবাসিক)','Meal fee (boarding and non-boarding)','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',2000,16,false),
('fee','girls','লকার ফি (আবাসিক ও অনাবাসিক, এককালীন)','Locker fee (boarding and non-boarding, one time)','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1000,17,false),
('fee','after-school','ভর্তি ফরম','Application form','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',100,10,false),
('fee','after-school','ভর্তি ফি','Admission fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',1000,11,false),
('fee','after-school','টিউশন ফি','Tuition fee','প্রসপেক্টাস অনুযায়ী; বর্তমান ফি যাচাই করে প্রকাশ করুন।','Printed prospectus amount; verify before publication.',700,12,false);
-- Existing website roster imported as drafts for administrator review and photo consent.
insert into public.dh_content(kind,title_bn,body_bn,sort_order,published) values
('teacher','আব্দুর রাজ্জাক','শিক্ষক',1,false),
('teacher','মো: ইয়াসীন আলি','শিক্ষক',2,false),
('teacher','হাফেজ মাওলানা শাহজাহান','শিক্ষক',3,false),
('teacher','ক্বারী ইবরাহিম খলিল','শিক্ষক',4,false),
('teacher','মাসুদ রানা','শিক্ষক',5,false),
('teacher','হাফেজ মাসুদুর রহমান','শিক্ষক',6,false),
('teacher','মোঃরেজাউল করিম','শিক্ষক',7,false),
('teacher','হাফেজ ইব্রাহিম','শিক্ষক',8,false),
('teacher','শরিফুল ইসলাম','শিক্ষক',9,false),
('teacher','আল মামুন','শিক্ষক',10,false),
('teacher','তৌফিকুর রহমান আরেফিন','শিক্ষক',11,false),
('teacher','হাফেজ মাওলানা ওয়ালিউল্লাহ','শিক্ষক',12,false),
('teacher','মোছাঃ শিউলি আখতার','শিক্ষক',13,false),
('teacher','মোছাঃ সীমা আখতার','শিক্ষক',14,false),
('teacher','মোছাঃ লাকি আকতার','শিক্ষক',15,false),
('teacher','মোছাঃ দিল আফরোজা বেগম','শিক্ষক',16,false),
('teacher','হাফেজ ইসমাইল','শিক্ষক',17,false),
('teacher','মাওলানা মামুন','শিক্ষক',18,false),
('teacher','হাফেজ হোসাইন','শিক্ষক',19,false),
('teacher','মাওলানা শাহ আলম','শিক্ষক',20,false),
('teacher','মাওলানা আব্দুল্লাহ','শিক্ষক',21,false),
('hafiz','হাফেজ জুলফিকার নাঈম','২০২৬ সালে হিফজ সম্পন্ন।',22,false),
('hafiz','হাফেজ আশিকুর রহমান','২০২৬ সালে হিফজ সম্পন্ন।',23,false),
('hafiz','হাফেজ মুজাহিদ হাসান','২০২৫ সালে হিফজ সম্পন্ন।',24,false),
('hafiz','হাফেজ আব্দুল্লাহ আল মুন্তাসির','২০২৫ সালে হিফজ সম্পন্ন।',25,false),
('hafiz','হাফেজ ইয়ানাত চৌধুরী শামীম','২০২৫ সালে হিফজ সম্পন্ন।',26,false),
('hafiz','হাফেজ খালেদ বিন রাশেদ','২০২৫ সালে হিফজ সম্পন্ন।',27,false),
('hafiz','হাফেজ আবু উবাইদ শেখ আবিদ','২০২৫ সালে হিফজ সম্পন্ন।',28,false),
('hafiz','হাফেজ ওমর ফারুক','২০২৫ সালে হিফজ সম্পন্ন।',29,false),
('hafiz','হাফেজ মুহিবুল্লাহ','২০২৪ সালে হিফজ সম্পন্ন।',30,false),
('hafiz','হাফেজ ইয়াসিন আরাফাত','২০২৪ সালে হিফজ সম্পন্ন।',31,false),
('hafiz','হাফেজ রোকন মিয়া','২০২৪ সালে হিফজ সম্পন্ন।',32,false),
('hafiz','হাফেজ সায়্যিদুল মুরছালিন সাঈদ','২০২৪ সালে হিফজ সম্পন্ন।',33,false),
('hafiz','হাফেজ রাকিব হাসান','২০২৩ সালে হিফজ সম্পন্ন।',34,false);
insert into public.dh_content(kind,title_bn,title_en,body_bn,body_en,url,published) values
('information','অভিভাবকের জ্ঞাতব্য ও নিয়মাবলি','Guardian guidance and rules','প্রতিষ্ঠানের মূল নির্দেশনা ও শৃঙ্খলা নীতি প্রসপেক্টাসে দেওয়া আছে।','See the prospectus for institutional rules and discipline guidance.','prospectus/front.webp',true),
('information','ড্রেস কোড ও খাবারের মেনু','Dress code and meal menu','প্রসপেক্টাসে নির্ধারিত পোশাক ও আবাসিক মেনু দেখুন।','See the printed dress code and meal menu.','prospectus/back.webp',true);
commit;
-- After manually creating the administrator in Authentication > Users, use the verified account UUID:
-- insert into public.dh_admins(user_id) values ('REPLACE-WITH-AUTH-USER-UUID');
