"use client";

import { CalendarDays, MapPin } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import type { EventItem } from "../types";
import { useNearViewport } from "../../../components/ui/useNearViewport";

type EventCardProps = {
  event: EventItem;
  variant: "trending" | "list";
  onOpen: (eventId: string) => void;
  clone?: boolean;
};

export function EventCard({ event, variant, onOpen, clone = false }: EventCardProps) {
  const { ref, isNearViewport } = useNearViewport<HTMLElement>(
    variant === "trending" ? "0px 320px" : "320px 0px",
    variant === "trending" ? ".trending-carousel" : undefined
  );
  const [loadedImageUrl, setLoadedImageUrl] = useState<string | null>(null);
  const coverImageUrl = event.coverImageUrl;
  const imageReady = !coverImageUrl || loadedImageUrl === coverImageUrl;
  const open = () => onOpen(event.id);
  const handleKeyDown = (eventKey: KeyboardEvent<HTMLElement>) => {
    if (eventKey.key === "Enter" || eventKey.key === " ") {
      eventKey.preventDefault();
      open();
    }
  };

  if (!isNearViewport || !imageReady) {
    if (variant === "trending") {
      return (
        <article ref={ref} className="trending-card snap-item card-preparation-skeleton trending-preparation"
          aria-hidden="true">
          <div className="trending-card-media"><span className="preparation-shimmer preparation-trending-title" /><span className="preparation-shimmer preparation-trending-meta" /></div>
          {isNearViewport && event.coverImageUrl && <img className="card-preparation-image-loader" src={coverImageUrl ?? undefined} alt="" aria-hidden="true" decoding="async" onLoad={() => setLoadedImageUrl(coverImageUrl ?? "")} onError={() => setLoadedImageUrl(coverImageUrl ?? "")} />}
        </article>
      );
    }

    return (
      <article ref={ref} className="event-list-card event-card-clickable ticket-style-card card-preparation-skeleton"
        aria-hidden="true">
        <div className="event-list-main">
          <div className="event-list-thumb"><span className="preparation-shimmer preparation-thumb" /></div>
          <div className="event-list-info preparation-list-copy">
            <span className="preparation-shimmer preparation-line preparation-line-wide" />
            <span className="preparation-shimmer preparation-line preparation-line-short" />
            <span className="preparation-shimmer preparation-line preparation-line-medium" />
          </div>
        </div>
        <div className="ticket-card-perforation" aria-hidden="true"><span /></div>
        <div className="ticket-card-footer"><span className="preparation-shimmer preparation-price" /></div>
        {isNearViewport && event.coverImageUrl && <img className="card-preparation-image-loader" src={event.coverImageUrl} alt="" aria-hidden="true" onLoad={() => setLoadedImageUrl(event.coverImageUrl)} onError={() => setLoadedImageUrl(event.coverImageUrl)} />}
      </article>
    );
  }

  if (variant === "trending") {
    return (
      <article ref={ref} className="trending-card snap-item" role="button" tabIndex={clone ? -1 : 0}
        aria-hidden={clone} aria-label={"عرض تفاصيل " + event.title}
        onClick={open} onKeyDown={handleKeyDown}>
        <div className={"trending-card-media " + event.cover}>
          {event.coverImageUrl ? <img src={event.coverImageUrl} alt={clone ? "" : event.title} width={1600} height={900} loading="lazy" decoding="async" /> : <span className="trending-placeholder">✦</span>}
          <div className="trending-overlay" />
          <span className="trending-category">{event.category}</span>
          <span className="trending-price">{event.price}</span>
          <div className="trending-card-copy">
            <h3>{event.title}</h3>
            <div><CalendarDays size={14} /><span>{event.date} · {event.time}</span></div>
            <div><MapPin size={14} /><span>{event.venue || event.place}</span></div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article ref={ref} className="event-list-card event-card-clickable ticket-style-card" role="button"
      tabIndex={0} aria-label={"عرض تفاصيل " + event.title} onClick={open} onKeyDown={handleKeyDown}>
      <div className="event-list-main">
        <div className="event-list-thumb">
          {event.coverImageUrl ? <img src={event.coverImageUrl} alt={event.title} width={480} height={480} loading="lazy" decoding="async" /> : <span>✦</span>}
        </div>
        <div className="event-list-info">
          <h3>{event.title}</h3>
          <span className="event-category-chip">{event.category}</span>
          <div className="event-list-meta">
            <p><MapPin size={13} /><span>{event.venue || event.place}</span></p>
            <p><CalendarDays size={13} /><span>{event.date} · {event.time}</span></p>
          </div>
        </div>
      </div>
      <div className="ticket-card-perforation" aria-hidden="true"><span /></div>
      <div className="ticket-card-footer"><strong className="event-list-price">{event.price}</strong></div>
    </article>
  );
}
