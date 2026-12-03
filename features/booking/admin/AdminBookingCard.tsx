"use client";

import { Ticket } from "lucide-react";
import type { AdminBookingRow } from "./admin-bookings.types";
import { useNearViewport } from "../../../components/ui/useNearViewport";

const statusLabels: Record<string, string> = {
  pending_payment: "بانتظار الدفع", under_review: "قيد المراجعة", confirmed: "مؤكد",
  rejected: "مرفوض", expired: "منتهي", submitted: "بانتظار المراجعة",
  approved: "مقبول",
};
const fmt = (value: unknown) => value == null || value === "" ? "—" : String(value);
const money = (value: unknown, currency = "SDG") => value == null ? "—" : `${Number(value).toLocaleString("ar-SD-u-nu-latn")} ${currency}`;

export function AdminBookingCard({ booking }: { booking: AdminBookingRow }) {
  const { ref, isNearViewport } = useNearViewport<HTMLElement>("420px 0px");

  if (!isNearViewport) {
    return (
      <article ref={ref} className="admin-booking-card card-preparation-skeleton admin-booking-preparation" aria-hidden="true">
        <div className="admin-booking-card-head">
          <div className="preparation-skeleton-copy"><span className="preparation-shimmer preparation-line preparation-line-short" /><span className="preparation-shimmer preparation-line preparation-line-medium" /></div>
          <span className="preparation-shimmer preparation-status" />
        </div>
        <div className="preparation-shimmer preparation-booking-event" />
        <div className="admin-booking-card-grid preparation-admin-grid">
          {Array.from({ length: 12 }, (_, index) => <div key={index}><span className="preparation-shimmer preparation-line preparation-line-short" /><span className="preparation-shimmer preparation-line preparation-line-wide" /></div>)}
        </div>
      </article>
    );
  }

  const items = (booking.booking_items || []).map(item => `${item.ticket_types?.name || "تذكرة"} × ${item.quantity}`).join("، ") || "—";
  const payment = [...(booking.payment_submissions || [])].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0];

  return (
    <article ref={ref} className="admin-booking-card">
      <div className="admin-booking-card-head">
        <div><small>رقم الحجز</small><h4>{booking.booking_number || "—"}</h4></div>
        <span className={"admin-event-status status-" + (booking.status || "pending_payment")}>{statusLabels[booking.status] || fmt(booking.status)}</span>
      </div>
      <div className="admin-booking-card-event"><Ticket size={17}/><strong>{booking.events?.title || "فعالية غير محددة"}</strong></div>
      <div className="admin-booking-card-grid">
        <div><small>العميل</small><strong>{fmt(booking.customer_name)}</strong></div>
        <div><small>البريد الإلكتروني</small><strong>{fmt(booking.customer_email)}</strong></div>
        <div><small>رقم الهاتف</small><strong dir="ltr">{fmt(booking.customer_phone)}</strong></div>
        <div><small>التذاكر</small><strong>{items}</strong></div>
        <div><small>إجمالي المبلغ</small><strong>{money(booking.subtotal, booking.currency)}</strong></div>
        <div><small>وسيلة الدفع</small><strong>{payment?.payment_account_name || "لم يُرسل إثبات دفع بعد"}</strong></div>
        <div><small>رقم الحساب</small><strong dir="ltr">{fmt(payment?.payment_account_number)}</strong></div>
        <div><small>اسم المستفيد</small><strong>{fmt(payment?.payment_account_beneficiary)}</strong></div>
        <div><small>إيصال التحويل</small>{payment?.receipt_url ? <a className="admin-payment-receipt" href={payment.receipt_url} target="_blank" rel="noreferrer">عرض إيصال التحويل</a> : <strong>لا يوجد إيصال</strong>}</div>
        <div><small>حالة إثبات الدفع</small><strong>{payment?.status ? statusLabels[payment.status] || payment.status : "لم يُرسل"}</strong></div>
        <div><small>مرجع التحويل</small><strong>{payment?.transfer_reference || "—"}</strong></div>
        <div><small>تاريخ الحجز</small><strong>{booking.created_at ? new Date(booking.created_at).toLocaleString("ar-SD-u-nu-latn") : "—"}</strong></div>
        {booking.expires_at && booking.status !== "confirmed" && <div><small>انتهاء الحجز</small><strong>{new Date(booking.expires_at).toLocaleString("ar-SD-u-nu-latn")}</strong></div>}
      </div>
    </article>
  );
}
