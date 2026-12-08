-- Promedio aprobado: notas calificadas por categoría; renormalizar solo
-- los pesos de categorías que ya tengan notas. No anticipar ceros durante el período abierto.
begin;
create or replace function public.my_subject_result(p_group uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb; progress jsonb; weighted numeric; included_weight numeric;
 graded_count bigint; assigned_count bigint; missing_count bigint; review_count bigint;
 is_closed boolean;
begin
 perform private.require(private.enrolled(p_group));
 select p.closed_at is not null into strict is_closed
 from public.groups g join public.periods p on p.id=g.period_id where g.id=p_group;

 with category_scores as (
   select c.id,c.name,c.weight,count(s.id) as assigned,
     count(s.id) filter(where s.grade is not null) as graded,
     count(s.id) filter(where s.current_version=0 and s.grade is null) as missing,
     count(s.id) filter(where s.current_version>0 and s.grade is null) as awaiting_review,
     avg(s.grade) filter(where s.grade is not null) as mean_grade
   from public.groups g join public.categories c on c.subject_id=g.subject_id and c.period_id=g.period_id
   left join public.tasks t on t.group_id=g.id and t.category_id=c.id
   left join public.submissions s on s.task_id=t.id and s.student_id=auth.uid()
   where g.id=p_group group by c.id,c.name,c.weight
 )
 select coalesce(jsonb_agg(jsonb_build_object('category_id',id,'name',name,'weight',weight,
     'assigned',assigned,'graded',graded,'pending',assigned-graded,'average',mean_grade)
     order by name,id),'[]'::jsonb),
   sum(mean_grade*weight)/nullif(sum(weight) filter(where graded>0),0),
   coalesce(sum(weight) filter(where graded>0),0),coalesce(sum(graded),0),
   coalesce(sum(assigned),0),coalesce(sum(missing),0),coalesce(sum(awaiting_review),0)
 into progress,weighted,included_weight,graded_count,assigned_count,missing_count,review_count
 from category_scores;

 select jsonb_build_object('group_id',p_group,'closed',is_closed,
   'final',(select to_jsonb(f) from public.final_results f where f.group_id=p_group and f.student_id=auth.uid()),
   'individual_grades',coalesce((select jsonb_agg(jsonb_build_object('task_id',t.id,'title',t.title,
     'grade',s.grade,'submitted',s.current_version>0) order by t.created_at,t.id)
     from public.submissions s join public.tasks t on t.id=s.task_id
     where s.student_id=auth.uid() and t.group_id=p_group),'[]'::jsonb),
   'provisional',jsonb_build_object('value',case when is_closed then null else weighted end,
     'status',case when is_closed then 'closed' when graded_count=0 then 'no_grades' else 'available' end,
     'graded',graded_count,'pending',assigned_count-graded_count,'not_submitted',missing_count,
     'awaiting_review',review_count,'included_weight',included_weight),
   'category_progress',progress) into result;
 return result;
end $$;
revoke all on function public.my_subject_result(uuid) from public,anon;
grant execute on function public.my_subject_result(uuid) to authenticated;
commit;
