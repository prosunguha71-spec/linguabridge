create policy "call members can receive" on realtime.messages for select to authenticated
using (extension = 'broadcast' and ((select realtime.topic()) like 'call-' || (select auth.uid())::text || '-%' or (select realtime.topic()) like 'call-%-' || (select auth.uid())::text));
create policy "call members can send" on realtime.messages for insert to authenticated
with check (extension = 'broadcast' and ((select realtime.topic()) like 'call-' || (select auth.uid())::text || '-%' or (select realtime.topic()) like 'call-%-' || (select auth.uid())::text));
create policy "receive own ring" on realtime.messages for select to authenticated
using (extension = 'broadcast' and (select realtime.topic()) = 'ring-' || (select auth.uid())::text);
create policy "ring people who messaged you" on realtime.messages for insert to authenticated
with check (extension = 'broadcast' and exists (select 1 from public.messages m where m.receiver_id = (select auth.uid()) and (select realtime.topic()) = 'ring-' || m.sender_id::text));
