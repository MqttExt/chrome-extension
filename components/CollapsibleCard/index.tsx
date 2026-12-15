"use client";

import { useId, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";

/**
 * Panel card with an icon, title, optional count and a collapse toggle.
 * The body stays mounted while collapsed so form state is preserved.
 */
export function CollapsibleCard({
  icon,
  title,
  description,
  count,
  defaultOpen = true,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  count?: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <section className={`panel-card ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="panel-card-head"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="panel-card-icon">{icon}</span>
        <span className="panel-card-titles">
          <span className="panel-card-title">
            {title}
            {count !== undefined && <span className="panel-card-count">({count})</span>}
          </span>
          <span className="panel-card-description">{description}</span>
        </span>
        <FontAwesomeIcon className="panel-card-chevron" icon={faChevronDown} />
      </button>
      <div id={bodyId} className="panel-card-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}
