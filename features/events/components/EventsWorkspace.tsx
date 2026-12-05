"use client";

import { useCallback, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useEvents } from "../hooks/useEvents";
import { useEventWorkspace } from "../hooks/useEventWorkspace";
import { HomeEventsWorkspace } from "./HomeEventsWorkspace";
import { EventDetails } from "./EventDetails";

type EventsWorkspaceProps = {
  showHome: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  resetKey: number;
  onEventOpenChange: (open: boolean) => void;
  authUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null;
  phone: string;
  onRequireLogin: () => void;
  onRequirePhone: () => void;
  onGoNotifications: () => void;
  homeAboutSection?: ReactNode;
};

/** Owns the complete public event experience: data, URLs, details and booking. */
export function EventsWorkspace({
  showHome,
  searchQuery,
  onSearchChange,
  resetKey,
  onEventOpenChange,
  authUser,
  phone,
  onRequireLogin,
  onRequirePhone,
  onGoNotifications,
  homeAboutSection,
}: EventsWorkspaceProps) {
  const { events, eventsLoading, eventsError, ticketTypesError, refreshEvents } = useEvents();
  const workspace = useEventWorkspace({
    events,
    authUser,
    phone,
    onRequireLogin,
    onRequirePhone,
  });
  const {
    selectedEvent,
    selectedTier,
    tierChosen,
    showPayment,
    ticketCount,
    openEvent,
    closeEvent,
    selectTier,
    changeQuantity,
    continueToPayment,
    backToDetails,
    eventPaymentAccounts,
    paymentMethod,
    setPaymentMethod,
    receipt,
    setReceipt,
    bookingDone,
    bookingNumber,
    bookingError,
    setBookingError,
    bookingSubmitting,
    receiptUploading,
    accountCopied,
    setAccountCopied,
    copyAccount,
    submitBooking,
    resetEventWorkspace,
  } = workspace;

  const previousResetKey = useRef(resetKey);
  useEffect(() => {
    if (previousResetKey.current === resetKey) return;
    previousResetKey.current = resetKey;
    resetEventWorkspace();
  }, [resetKey, resetEventWorkspace]);
  useEffect(() => { onEventOpenChange(!!selectedEvent); }, [selectedEvent?.id, onEventOpenChange]);

  const openPayment = useCallback(() => continueToPayment(), [continueToPayment]);
  const handlePaymentMethodChange = useCallback((value: string) => {
    setPaymentMethod(value);
    setAccountCopied(false);
    setBookingError("");
  }, [setPaymentMethod, setAccountCopied, setBookingError]);
  const goToNotifications = useCallback(() => {
    resetEventWorkspace();
    onGoNotifications();
  }, [resetEventWorkspace, onGoNotifications]);

  return (
    <>
      {showHome && !selectedEvent && (
        <HomeEventsWorkspace
          events={events}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          loading={eventsLoading}
          error={eventsError}
          onOpenEvent={openEvent}
          onRetry={() => void refreshEvents()}
        />
      )}
      {showHome && !selectedEvent ? homeAboutSection : null}
      {selectedEvent && (
        <EventDetails
          event={selectedEvent}
          showPayment={showPayment}
          selectedTier={selectedTier}
          tierChosen={tierChosen}
          ticketCount={ticketCount}
          ticketTypesError={ticketTypesError}
          paymentAccounts={eventPaymentAccounts}
          paymentMethod={paymentMethod}
          receipt={receipt}
          bookingDone={bookingDone}
          bookingNumber={bookingNumber}
          bookingError={bookingError}
          bookingSubmitting={bookingSubmitting}
          receiptUploading={receiptUploading}
          accountCopied={accountCopied}
          onClose={closeEvent}
          onSelectTier={selectTier}
          onQuantityChange={changeQuantity}
          onContinueToPayment={openPayment}
          onRetryTicketTypes={() => void refreshEvents()}
          onBackToDetails={backToDetails}
          onPaymentMethodChange={handlePaymentMethodChange}
          onCopyAccount={copyAccount}
          onReceiptChange={setReceipt}
          onSubmitBooking={submitBooking}
          onGoNotifications={goToNotifications}
        />
      )}
    </>
  );
}
