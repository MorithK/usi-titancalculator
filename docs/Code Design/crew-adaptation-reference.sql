create table public.crew_adaptation_reference (
 game_save_key text primary key,
 adaptation_name text not null,
 bonus_name text not null,
 base_cost numeric not null check(base_cost>0),
 cost_scale numeric not null check(cost_scale>1),
 bonus_per_level numeric not null check(bonus_per_level>=0),
 bonus_operation text not null check(bonus_operation in ('flat','linear')),
 bonus_verified boolean not null default false,
 cost_verified boolean not null default false,
 source_note text not null
);
alter table public.crew_adaptation_reference enable row level security;
revoke all on public.crew_adaptation_reference from public,anon,authenticated;
grant select on public.crew_adaptation_reference to anon,authenticated;
create policy crew_adaptation_reference_read on public.crew_adaptation_reference for select to anon,authenticated using (true);
insert into public.crew_adaptation_reference values
('AMasteryGain2','Mastery Gain','Mastery Gain Multiplier',4.35e25,1.15,.1,'linear',false,true,'Tier 2 workbook ReferenceData V35:Y35; positive-level cost corroborated 2026-12-11; level-zero and bonus formula provisional'),
('ACorruptionCap2','Corruption Tolerance','Base Corruption Cap',5e25,2,1,'flat',true,false,'Tier 2 workbook V36:Y36; flat per-level supported by cap evidence'),
('AAcclimationRate2','Resistance Rate','Resistance Rate Multiplier',5.55e25,1.8,.15,'linear',false,false,'Tier 2 workbook V37:Y37; provisional'),
('ACombatSupport2','Combat Adaptation','Combat Bonus',1e26,3,.025,'linear',false,false,'Tier 2 workbook V38:Y38; provisional'),
('AAlienpotency2','Alien Potency','Alien Potency',5e25,100,.01,'linear',true,false,'Tier 2 workbook V39:Y39; +.01 per level confirmed by tooltip'),
('S1AAFResearch2','Research Adaptation','Applied / Fundamental Research',5e26,4,.05,'linear',false,false,'Tier 2 workbook V40:Y40; provisional'),
('S2ASynth2','Synth Adaptation','Synth Speed',5e26,4,.025,'linear',false,false,'Tier 2 workbook V41:Y41; provisional'),
('S3AOverdrive2','Overdrive Adaptation','Overdrive Charge Speed',5e26,4,.01,'linear',false,false,'Tier 2 workbook V42:Y42; provisional'),
('S4AWarpChargeSpeed2','Warp Adaptation','Warp Core Charge Speed',5e26,4,.02,'linear',false,false,'Tier 2 workbook V43:Y43; provisional');