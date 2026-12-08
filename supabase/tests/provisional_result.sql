\set ON_ERROR_STOP on
begin;
do $$ begin if current_database()<>'itsm_test' then raise exception 'Base local de pruebas requerida'; end if; end $$;
insert into auth.users(id,email) select ('d0000000-0000-4000-a000-'||lpad(n::text,12,'0'))::uuid,'provisional'||n||'@example.invalid' from generate_series(1,3) n;
insert into public.profiles(id,full_name) select id,'Prueba de promedio '||email from auth.users where id::text like 'd0000000-%';
insert into public.user_roles values
('d0000000-0000-4000-a000-000000000001','student'),
('d0000000-0000-4000-a000-000000000002','student'),
('d0000000-0000-4000-a000-000000000003','teacher');
insert into public.programs(id,name) values('d1000000-0000-4000-a000-000000000001','Programa promedio');
insert into public.periods(id,name,starts_on,ends_on) values('d2000000-0000-4000-a000-000000000001','Período promedio','2026-01-01','2030-12-31');
insert into public.subjects(id,program_id,name) values('d3000000-0000-4000-a000-000000000001','d1000000-0000-4000-a000-000000000001','Materia promedio');
insert into public.groups(id,subject_id,period_id,name) values('d4000000-0000-4000-a000-000000000001','d3000000-0000-4000-a000-000000000001','d2000000-0000-4000-a000-000000000001','Grupo promedio');
insert into public.enrollments values('d0000000-0000-4000-a000-000000000001','d4000000-0000-4000-a000-000000000001');
insert into public.teacher_groups values('d0000000-0000-4000-a000-000000000003','d4000000-0000-4000-a000-000000000001');
insert into public.categories(id,subject_id,period_id,name,weight) values
('d5000000-0000-4000-a000-000000000001','d3000000-0000-4000-a000-000000000001','d2000000-0000-4000-a000-000000000001','Tareas',60),
('d5000000-0000-4000-a000-000000000002','d3000000-0000-4000-a000-000000000001','d2000000-0000-4000-a000-000000000001','Proyecto',40);
insert into public.tasks(id,group_id,category_id,author_id,title,description,due_at)
select ('d6000000-0000-4000-a000-'||lpad(n::text,12,'0'))::uuid,'d4000000-0000-4000-a000-000000000001'::uuid,
case when n=4 then 'd5000000-0000-4000-a000-000000000002'::uuid else 'd5000000-0000-4000-a000-000000000001'::uuid end,
'd0000000-0000-4000-a000-000000000003'::uuid,'Actividad '||n,'Descripción','2030-01-01'::timestamptz from generate_series(1,4) n;
insert into public.submissions(id,task_id,student_id,current_version,grade,graded_by,graded_at)
select ('d7000000-0000-4000-a000-'||lpad(n::text,12,'0'))::uuid,('d6000000-0000-4000-a000-'||lpad(n::text,12,'0'))::uuid,
'd0000000-0000-4000-a000-000000000001'::uuid,case when n=4 then 0 else 1 end,
case when n=1 then 4 when n=2 then 2 else null end,
case when n<=2 then 'd0000000-0000-4000-a000-000000000003'::uuid else null end,
case when n<=2 then now() else null end from generate_series(1,4) n;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"d0000000-0000-4000-a000-000000000001","aal":"aal1"}',true);
do $$ declare r jsonb; begin
 r:=public.my_subject_result('d4000000-0000-4000-a000-000000000001');
 if (r#>>'{provisional,value}')::numeric<>3 or (r#>>'{provisional,included_weight}')::numeric<>60
 or (r#>>'{provisional,graded}')::integer<>2 or (r#>>'{provisional,pending}')::integer<>2
 or (r#>>'{provisional,not_submitted}')::integer<>1 or (r#>>'{provisional,awaiting_review}')::integer<>1
 then raise exception 'Promedio parcial o pendientes incorrectos: %',r; end if;
end $$;
reset role;
update public.submissions set grade=4,current_version=1,graded_by='d0000000-0000-4000-a000-000000000003',graded_at=now() where id='d7000000-0000-4000-a000-000000000004';
set local role authenticated;
do $$ begin if (public.my_subject_result('d4000000-0000-4000-a000-000000000001')#>>'{provisional,value}')::numeric<>3.4 then raise exception 'Pesos por categoría incorrectos'; end if; end $$;
reset role;
update public.submissions set grade=0 where id='d7000000-0000-4000-a000-000000000001';
set local role authenticated;
do $$ begin if (public.my_subject_result('d4000000-0000-4000-a000-000000000001')#>>'{provisional,value}')::numeric<>2.2 then raise exception 'El cero debe contar como calificación'; end if; end $$;
select set_config('request.jwt.claims','{"sub":"d0000000-0000-4000-a000-000000000002","aal":"aal1"}',true);
do $$ begin
 begin perform public.my_subject_result('d4000000-0000-4000-a000-000000000001'); raise exception 'Acceso ajeno admitido'; exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.submissions set grade=null,graded_by=null,graded_at=null;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"d0000000-0000-4000-a000-000000000001","aal":"aal1"}',true);
do $$ declare r jsonb; begin
 r:=public.my_subject_result('d4000000-0000-4000-a000-000000000001');
 if r#>>'{provisional,value}' is not null or r#>>'{provisional,status}'<>'no_grades' then raise exception 'No debe inventarse una nota sin calificaciones'; end if;
end $$;
reset role;
update public.periods set closed_at=now();
set local role authenticated;
do $$ begin if public.my_subject_result('d4000000-0000-4000-a000-000000000001')#>>'{provisional,status}'<>'closed' then raise exception 'El período cerrado no debe mostrar un provisional'; end if; end $$;
rollback;
