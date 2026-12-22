create policy "call members can receive" on realtime.messages for select to authenticated
using (extension = 'broadcast' and ((select realtime.topic()) like 'call-' || (select auth.uid())::text || '-%' or (select realtime.topic()) like 'call-%-' || (select auth.uid())::text));
create policy "call members can send" on realtime.messages for insert to authenticated
with check (extension = 'broadcast' and ((select realtime.topic()) like 'call-' || (select auth.uid())::text || '-%' or (select realtime.topic()) like 'call-%-' || (select auth.uid())::text));
create policy "receive own ring" on realtime.messages for select to authenticated
using (extension = 'broadcast' and (select realtime.topic()) = 'ring-' || (select auth.uid())::text);
create policy "send ring" on realtime.messages for insert to authenticated
with check (extension = 'broadcast' and (select realtime.topic()) like 'ring-%');
