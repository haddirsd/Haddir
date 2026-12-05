begin;

select plan(52);

-- Isolated identities for every platform role.
insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, phone
) values
('13000000-0000-4000-8000-000000000001','authenticated','authenticated','auth-customer@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Customer"}',now(),now(),'0913000001'),
('13000000-0000-4000-8000-000000000002','authenticated','authenticated','auth-other@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Other"}',now(),now(),'0913000002'),
('13000000-0000-4000-8000-000000000003','authenticated','authenticated','auth-supervisor@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Supervisor"}',now(),now(),'0913000003'),
('13000000-0000-4000-8000-000000000004','authenticated','authenticated','auth-gatekeeper@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Gatekeeper"}',now(),now(),'0913000004'),
('13000000-0000-4000-8000-000000000005','authenticated','authenticated','auth-advertiser@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Advertiser"}',now(),now(),'0913000005'),
('13000000-0000-4000-8000-000000000006','authenticated','authenticated','auth-admin@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Admin"}',now(),now(),'0913000006'),
('13000000-0000-4000-8000-000000000007','authenticated','authenticated','auth-owner@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Owner"}',now(),now(),'0913000007'),
('13000000-0000-4000-8000-000000000008','authenticated','authenticated','auth-target@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Target"}',now(),now(),'0913000008'),
('13000000-0000-4000-8000-000000000009','authenticated','authenticated','auth-organizer@example.com','',now(),'{"provider":"email","providers":["email"]}','{"full_name":"Authorization Organizer"}',now(),now(),'0913000009');

insert into public.profiles(id,full_name,phone,role) values
('13000000-0000-4000-8000-000000000001','Authorization Customer','0913000001','customer'),
('13000000-0000-4000-8000-000000000002','Authorization Other','0913000002','customer'),
('13000000-0000-4000-8000-000000000003','Authorization Supervisor','0913000003','supervisor'),
('13000000-0000-4000-8000-000000000004','Authorization Gatekeeper','0913000004','gatekeeper'),
('13000000-0000-4000-8000-000000000005','Authorization Advertiser','0913000005','advertiser'),
('13000000-0000-4000-8000-000000000006','Authorization Admin','0913000006','admin'),
('13000000-0000-4000-8000-000000000007','Authorization Owner','0913000007','owner'),
('13000000-0000-4000-8000-000000000008','Authorization Target','0913000008','customer'),
('13000000-0000-4000-8000-000000000009','Authorization Organizer','0913000009','organizer')
on conflict (id) do update set role=excluded.role,full_name=excluded.full_name,phone=excluded.phone;

insert into public.events(id,title,slug,starts_at,ends_at,status,created_by,venue,city,platform_fee_percent) values
('23000000-0000-4000-8000-000000000001','Authorization Event One','authorization-event-one',now()+interval '5 days',now()+interval '6 days','published','13000000-0000-4000-8000-000000000001','Venue One','Khartoum',10),
('23000000-0000-4000-8000-000000000002','Authorization Event Two','authorization-event-two',now()+interval '7 days',now()+interval '8 days','published','13000000-0000-4000-8000-000000000002','Venue Two','Omdurman',15),
('23000000-0000-4000-8000-000000000003','Authorization Draft Event','authorization-draft-event',now()+interval '9 days',now()+interval '10 days','draft','13000000-0000-4000-8000-000000000002','Venue Three','Khartoum',5);

insert into public.event_role_assignments(user_id,event_id,assignment_role) values
('13000000-0000-4000-8000-000000000003','23000000-0000-4000-8000-000000000001','supervisor'),
('13000000-0000-4000-8000-000000000004','23000000-0000-4000-8000-000000000001','gatekeeper'),
('13000000-0000-4000-8000-000000000005','23000000-0000-4000-8000-000000000001','advertiser');

insert into public.ticket_types(id,event_id,name,price,currency,quantity_total,quantity_sold,is_active) values
('33000000-0000-4000-8000-000000000001','23000000-0000-4000-8000-000000000001','Event One Ticket',100,'SDG',20,2,true),
('33000000-0000-4000-8000-000000000002','23000000-0000-4000-8000-000000000002','Event Two Ticket',200,'SDG',20,2,true);

insert into public.bookings(id,booking_number,user_id,customer_name,customer_phone,event_id,subtotal,currency,status) values
('43000000-0000-4000-8000-000000000001','AUTH-BOOKING-ONE','13000000-0000-4000-8000-000000000001','Authorization Customer','0913000001','23000000-0000-4000-8000-000000000001',100,'SDG','under_review'),
('43000000-0000-4000-8000-000000000002','AUTH-BOOKING-TWO','13000000-0000-4000-8000-000000000002','Authorization Other','0913000002','23000000-0000-4000-8000-000000000002',200,'SDG','under_review'),
('43000000-0000-4000-8000-000000000003','AUTH-TICKET-ONE','13000000-0000-4000-8000-000000000001','Authorization Customer','0913000001','23000000-0000-4000-8000-000000000001',100,'SDG','confirmed'),
('43000000-0000-4000-8000-000000000004','AUTH-TICKET-TWO','13000000-0000-4000-8000-000000000002','Authorization Other','0913000002','23000000-0000-4000-8000-000000000002',200,'SDG','confirmed');

insert into public.booking_items(id,booking_id,ticket_type_id,quantity,unit_price,line_total) values
('53000000-0000-4000-8000-000000000001','43000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000001',1,100,100),
('53000000-0000-4000-8000-000000000002','43000000-0000-4000-8000-000000000002','33000000-0000-4000-8000-000000000002',1,200,200),
('53000000-0000-4000-8000-000000000003','43000000-0000-4000-8000-000000000003','33000000-0000-4000-8000-000000000001',1,100,100),
('53000000-0000-4000-8000-000000000004','43000000-0000-4000-8000-000000000004','33000000-0000-4000-8000-000000000002',1,200,200);

insert into public.payment_submissions(id,booking_id,submitted_by,amount,currency,status) values
('63000000-0000-4000-8000-000000000001','43000000-0000-4000-8000-000000000001','13000000-0000-4000-8000-000000000001',100,'SDG','submitted'),
('63000000-0000-4000-8000-000000000002','43000000-0000-4000-8000-000000000002','13000000-0000-4000-8000-000000000002',200,'SDG','submitted'),
-- A submitted receipt must not be reviewable after its booking became confirmed.
('63000000-0000-4000-8000-000000000003','43000000-0000-4000-8000-000000000003','13000000-0000-4000-8000-000000000001',100,'SDG','submitted');

insert into public.tickets(id,booking_item_id,booking_id,event_id,ticket_type_id,ticket_code,attendee_name,status) values
('73000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000003','43000000-0000-4000-8000-000000000003','23000000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000001','8130000001','Authorization Customer','valid'),
('73000000-0000-4000-8000-000000000002','53000000-0000-4000-8000-000000000004','43000000-0000-4000-8000-000000000004','23000000-0000-4000-8000-000000000002','33000000-0000-4000-8000-000000000002','8130000002','Authorization Other','valid');

-- Customer: ownership only; no privileged RPCs.
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000001',true);

select is((select count(*)::integer from public.profiles),1,'Customer can read only their own profile');
select is((select count(*)::integer from public.bookings),2,'Customer can read only their own bookings');
select throws_ok(
  $$select public.review_payment_submission('63000000-0000-4000-8000-000000000001','reject','not authorized')$$,
  'P0001','غير مصرح لك بمراجعة المدفوعات','Customer cannot review payment submissions'
);
select throws_ok(
  $$select public.admin_update_profile_role('13000000-0000-4000-8000-000000000008','supervisor','23000000-0000-4000-8000-000000000001')$$,
  'P0001','ليست لديك صلاحية تعديل أدوار المستخدمين','Customer cannot change platform roles'
);
select throws_ok(
  $$update public.profiles set role='admin' where id='13000000-0000-4000-8000-000000000001'$$,
  '42501',null,'Customer cannot directly update their own role column'
);
with changed as (
  update public.events set status='cancelled'
  where id='23000000-0000-4000-8000-000000000002' returning 1
)
select is(count(*)::int,0,'Customer cannot update event status because RLS denies the row') from changed;

-- Supervisor: assigned-event review scope, read-only operational access.
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000003',true);

select is((select count(*)::integer from public.events where id='23000000-0000-4000-8000-000000000001'),1,'Supervisor can read the assigned event');
select is((select count(*)::integer from public.events where id='23000000-0000-4000-8000-000000000003'),0,'Supervisor cannot read an unassigned draft event');
select is((select count(*)::integer from public.bookings),2,'Supervisor can read bookings for the assigned event only');
select is((select count(*)::integer from public.payment_submissions),2,'Supervisor can read payment submissions for the assigned event only');
select is((select count(*)::integer from public.profiles where id<>'13000000-0000-4000-8000-000000000003'),0,'Supervisor cannot read other users profiles');
select throws_ok(
  $$update public.events set description='unauthorized supervisor edit' where id='23000000-0000-4000-8000-000000000001'$$,
  '42501',null,'Supervisor cannot update event details without table-level UPDATE privilege'
);
with changed as (
  update public.events set status='cancelled'
  where id='23000000-0000-4000-8000-000000000001' returning 1
)
select is(count(*)::int,0,'Supervisor cannot update event status because RLS denies the row') from changed;
select is((select description from public.events where id='23000000-0000-4000-8000-000000000001'),null::text,'Supervisor cannot edit event details');
select throws_ok(
  $ticket_update$update public.ticket_types set price=999 where id='33000000-0000-4000-8000-000000000001'$ticket_update$,
  '42501',null,'Supervisor cannot directly update ticket types'
);
reset role;
select is((select price from public.ticket_types where id='33000000-0000-4000-8000-000000000001'),100::numeric,'Denied supervisor ticket update leaves price unchanged after RESET ROLE');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000003',true);
select lives_ok(
  $$select public.review_payment_submission('63000000-0000-4000-8000-000000000001','reject','Assigned event test rejection')$$,
  'Supervisor can review a payment for their assigned event'
);
select throws_ok(
  $$select public.review_payment_submission('63000000-0000-4000-8000-000000000003','reject','Booking is already confirmed')$$,
  'P0001','حالة الحجز لا تسمح بمراجعة إثبات الدفع','Supervisor cannot review a submitted receipt after its booking is confirmed'
);
select is(
  (select status from public.payment_submissions where id='63000000-0000-4000-8000-000000000003'),
  'submitted'::text,
  'Rejected review attempt leaves the payment submission unchanged'
);
reset role;
select is(
  (select count(*)::integer from public.tickets where booking_id='43000000-0000-4000-8000-000000000003'),
  1,
  'Rejected review attempt does not issue duplicate tickets'
);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000003","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000003',true);
select throws_ok(
  $$select public.review_payment_submission('63000000-0000-4000-8000-000000000002','reject','Unassigned event test rejection')$$,
  'P0001','لا تملك تكليفاً لمراجعة حجوزات هذه الفعالية','Supervisor cannot review payment for an unassigned event'
);
select is((select count(*)::integer from public.tickets where event_id='23000000-0000-4000-8000-000000000002'),0,'Supervisor cannot read tickets from an unassigned event');

-- Organizer: the legacy organizer role cannot update event status.
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000009","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000009',true);
with changed as (
  update public.events set status='published'
  where id='23000000-0000-4000-8000-000000000003' returning 1
)
select is(count(*)::int,0,'Organizer cannot publish a draft event because RLS denies the row') from changed;

reset role;
select is(
  (select array_agg(status order by id) from public.events
   where id in (
     '23000000-0000-4000-8000-000000000001',
     '23000000-0000-4000-8000-000000000002',
     '23000000-0000-4000-8000-000000000003'
   )),
  array['published','published','draft']::text[],
  'Denied status updates leave all event statuses unchanged'
);

-- Gatekeeper: no booking/payment access and event-scoped ticket access/check-in.
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000004',true);

select is((select count(*)::integer from public.bookings),0,'Gatekeeper cannot read customer bookings');
select is((select count(*)::integer from public.payment_submissions),0,'Gatekeeper cannot read payment submissions');
select is((select count(*)::integer from public.tickets where event_id='23000000-0000-4000-8000-000000000001'),1,'Gatekeeper can read tickets for the assigned event');
select is((select count(*)::integer from public.tickets where event_id='23000000-0000-4000-8000-000000000002'),0,'Gatekeeper cannot read tickets from an unassigned event');
select throws_ok(
  $$insert into public.checkins(ticket_id,event_id,checked_in_by) values ('73000000-0000-4000-8000-000000000002','23000000-0000-4000-8000-000000000002','13000000-0000-4000-8000-000000000004')$$,
  '42501',null,'Gatekeeper cannot bypass event assignment with a direct check-in insert'
);

select throws_ok(
  $$insert into public.checkins(ticket_id,event_id,checked_in_by) values ('73000000-0000-4000-8000-000000000001','23000000-0000-4000-8000-000000000001','13000000-0000-4000-8000-000000000004')$$,
  '42501',null,'Gatekeeper cannot write check-ins directly even for the assigned event'
);
select lives_ok(
  $$select public.gatekeeper_ticket_action('8130000001',true)$$,
  'Gatekeeper can confirm a valid ticket within the assigned event'
);
reset role;
select is(
  (select count(*)::integer from public.checkins where ticket_id='73000000-0000-4000-8000-000000000001'),
  1,
  'Successful ticket confirmation creates exactly one check-in record'
);
select is(
  (select event_id from public.checkins where ticket_id='73000000-0000-4000-8000-000000000001'),
  '23000000-0000-4000-8000-000000000001'::uuid,
  'Check-in record retains the ticket assigned event'
);
select is(
  (select checked_in_by from public.checkins where ticket_id='73000000-0000-4000-8000-000000000001'),
  '13000000-0000-4000-8000-000000000004'::uuid,
  'Check-in record identifies the authenticated gatekeeper'
);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000004',true);
select throws_ok(
  $$select public.gatekeeper_ticket_action('8130000002',false)$$,
  'P0001','هذه التذكرة لا تخص الفعالية المصرح لك بها','Gatekeeper scanner rejects a ticket from another event'
);

select throws_ok(
  $$select public.gatekeeper_manual_ticket_action('8130000002',false)$$,
  'P0001','هذه التذكرة لا تخص الفعالية المصرح لك بها','Gatekeeper manual entry rejects a ticket from another event'
);
select is(
  (select count(*)::integer from public.checkins),
  0,
  'Gatekeeper cannot read raw check-in records'
);

-- Advertiser: only the assigned event's aggregate statistics, not raw customer data.
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000005","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000005',true);

select is((public.get_advertiser_event_statistics()->'event'->>'id')::uuid,'23000000-0000-4000-8000-000000000001'::uuid,'Advertiser public RPC exposes only the assigned event statistics');
select is((select count(*)::integer from public.bookings),0,'Advertiser cannot read raw booking records');
select is((select count(*)::integer from public.payment_submissions),0,'Advertiser cannot read payment submissions');
select throws_ok(
  $$select public.admin_update_profile_role('13000000-0000-4000-8000-000000000008','customer',null)$$,
  'P0001','ليست لديك صلاحية تعديل أدوار المستخدمين','Advertiser cannot change user roles'
);

-- Admin: platform-wide operational access, but cannot promote another admin.
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000006","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000006',true);

select is((select count(*)::integer from public.bookings),4,'Admin can read platform-wide bookings');
select is((select count(*)::integer from public.profiles),9,'Admin can read platform user profiles');
with changed as (
  update public.events set status='cancelled'
  where id='23000000-0000-4000-8000-000000000001' returning 1
)
select is(count(*)::int,1,'Admin can update event status') from changed;
select throws_ok(
  $event_update$update public.events set description='unauthorized direct admin edit' where id='23000000-0000-4000-8000-000000000001'$event_update$,
  '42501',null,'Admin cannot directly update event description without table-level UPDATE privilege'
);
select lives_ok(
  $save_rpc$select public.save_admin_event(
    '23000000-0000-4000-8000-000000000001'::uuid,
    jsonb_build_object(
      'title','Authorization Event One',
      'description','admin authorized edit',
      'category',null,
      'city','Khartoum',
      'venue','Venue One',
      'starts_at',(select starts_at::text from public.events where id='23000000-0000-4000-8000-000000000001'),
      'ends_at',(select ends_at::text from public.events where id='23000000-0000-4000-8000-000000000001'),
      'is_continuous',false,
      'cover_image_url',null,
      'is_trending',false,
      'platform_fee_percent',10
    ),
    jsonb_build_array(jsonb_build_object(
      'id','33000000-0000-4000-8000-000000000001',
      'name','Event One Ticket',
      'description',null,
      'price',100,
      'currency','SDG',
      'quantity_total',20,
      'sales_start_at',null,
      'sales_end_at',null,
      'is_active',true
    )),
    '[]'::jsonb
  )$save_rpc$,
  'Admin can update event details through the approved save_admin_event RPC'
);
select is((select description from public.events where id='23000000-0000-4000-8000-000000000001'),'admin authorized edit','Admin RPC updates event details');
select throws_ok(
  $$select public.admin_update_profile_role('13000000-0000-4000-8000-000000000008','admin',null)$$,
  'P0001','تعيين المشرف الإداري من صلاحيات مالك المنصة فقط','Admin cannot promote a user to admin'
);

-- Owner: may promote an admin, but cannot modify their own protected account.
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"13000000-0000-4000-8000-000000000007","role":"authenticated"}',true);
select set_config('request.jwt.claim.sub','13000000-0000-4000-8000-000000000007',true);

with changed as (
  update public.events set status='cancelled'
  where id='23000000-0000-4000-8000-000000000002' returning 1
)
select is(count(*)::int,1,'Owner can update event status') from changed;
select lives_ok(
  $$select public.admin_update_profile_role('13000000-0000-4000-8000-000000000008','admin',null)$$,
  'Owner can promote a user to admin'
);
select is((select role from public.profiles where id='13000000-0000-4000-8000-000000000008'),'admin','Owner promotion updates the target role');
select throws_ok(
  $$select public.admin_update_profile_role('13000000-0000-4000-8000-000000000007','customer',null)$$,
  'P0001','لا يمكنك تغيير دور حسابك الحالي','Owner cannot change their own role'
);

select * from finish();
rollback;
