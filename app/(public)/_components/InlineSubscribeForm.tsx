"use client";

import { useId, useState, useTransition } from "react";

// Anonymous "Tilmeld" CTA — instead of sending the visitor to the generic
// /subscribe page (where it isn't obvious which newsletter they're signing up
// for), the button unfolds the e-mail field + permission checkbox right where
// it sits, and posts to /save in the background (see app/save/route.ts's JSON
// branch). The plain /subscribe link stays as the no-JS fallback via href.
export function InlineSubscribeForm({
  newsletterId,
  newsletterTitle,
  permissionText,
}: {
  newsletterId: string;
  newsletterTitle: string;
  permissionText: string;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const [isPending, startTransition] = useTransition();
  const fieldId = useId();

  if (!open) {
    return (
      <a
        className="newsletter-card__link"
        href={`/subscribe?id=${newsletterId}`}
        onClick={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
      >
        Tilmeld
      </a>
    );
  }

  if (status === "done") {
    return (
      <p className="inline-subscribe__done" role="status">
        Tak! Vi har sendt en mail, så du kan bekræfte din tilmelding til &quot;{newsletterTitle}&quot;.
      </p>
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setStatus("idle");
    startTransition(async () => {
      try {
        const response = await fetch("/save", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData,
        });
        const data = await response.json();
        setStatus(data.ok ? "done" : "error");
      } catch {
        setStatus("error");
      }
    });
  }

  return (
    <form className="inline-subscribe" onSubmit={handleSubmit}>
      <input type="hidden" name="newsletter_id" value={newsletterId} />
      <label className="visually-hidden" htmlFor={`${fieldId}-email`}>
        E-mail
      </label>
      <div className="inline-subscribe__row">
        <input
          className="form-field__input inline-subscribe__email"
          id={`${fieldId}-email`}
          type="email"
          name="email"
          placeholder="Din e-mail"
          autoComplete="email"
          autoFocus
          required
        />
        <button className="button" type="submit" disabled={isPending}>
          {isPending ? "Tilmelder…" : "Tilmeld"}
        </button>
      </div>
      <div className="form-field--checkbox inline-subscribe__consent">
        <input type="checkbox" id={`${fieldId}-consent`} name="check-input" required />
        <label htmlFor={`${fieldId}-consent`}>{permissionText}</label>
      </div>
      {status === "error" && (
        <p className="form-field__error" role="alert">
          Noget gik galt. Tjek din e-mail og prøv igen.
        </p>
      )}
    </form>
  );
}
