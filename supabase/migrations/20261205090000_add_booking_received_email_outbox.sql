-- Queue one customer-facing booking-received email for each newly created booking.
-- This migration does not send email; the worker integration is handled separately.

alter table public.notifications
  drop constraint if exists notifications_type_check;

alter table public.notifications
  add constraint notifications_type_check
  check (type = any (array[
    'ticket_approved'::text,
    'payment_rejected'::text,
    'general'::text,
    'booking_expired'::text,
    'event_reminder_3d'::text,
    'event_reminder_24h'::text,
    'event_reminder_6h'::text,
    'ticket_checked_in'::text,
    'broadcast'::text,
    'event_started'::text,
    'new_booking'::text,
    'booking_received'::text
  ]));

alter table public.email_outbox
  drop constraint if exists email_outbox_notification_type_check;

alter table public.email_outbox
  add constraint email_outbox_notification_type_check
  check (notification_type = any (array[
    'ticket_approved'::text,
    'payment_rejected'::text,
    'booking_received'::text
  ]));

-- A booking may produce this customer notification only once.
create unique index if not exists notifications_booking_received_once_idx
  on public.notifications (booking_id, type)
  where booking_id is not null
    and type = 'booking_received';

create or replace function private.enqueue_booking_notification_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.type in ('ticket_approved', 'payment_rejected', 'booking_received') then
    insert into public.email_outbox (
      notification_id,
      booking_id,
      recipient_user_id,
      notification_type
    )
    values (
      new.id,
      new.booking_id,
      new.user_id,
      new.type
    )
    on conflict (notification_id) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function private.enqueue_booking_notification_email()
  from public, anon, authenticated;

drop trigger if exists enqueue_booking_notification_email on public.notifications;

create trigger enqueue_booking_notification_email
after insert on public.notifications
for each row
execute function private.enqueue_booking_notification_email();

create or replace function private.create_booking_received_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event_title text;
begin
  select e.title
    into v_event_title
  from public.events e
  where e.id = new.event_id;

  insert into public.notifications (
    user_id,
    booking_id,
    title,
    message,
    type
  )
  values (
    new.user_id,
    new.id,
    'استلمنا طلب حجزك',
    'تم استلام طلب حجزك للفعالية «' || coalesce(v_event_title, 'الفعالية') ||
      '». رقم الحجز: ' || new.booking_number ||
      '. يمكنك متابعة خطوات الدفع وحالة الحجز من صفحة تذاكري.',
    'booking_received'
  )
  on conflict (booking_id, type)
    where booking_id is not null
      and type = 'booking_received'
  do nothing;

  return new;
end;
$$;

revoke all on function private.create_booking_received_notification()
  from public, anon, authenticated;

drop trigger if exists create_booking_received_notification on public.bookings;

create trigger create_booking_received_notification
after insert on public.bookings
for each row
execute function private.create_booking_received_notification();
