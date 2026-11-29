import { useEffect, useState } from "react"
import { useLocale } from "../locale"

/**
 * Site-wide "Plan your journey" button.
 * Rendered once by App, so it is present on every page and every route.
 */
export default function PlanJourneyButton({ onPlan }: { onPlan: () => void }) {
  const { t } = useLocale()
  const [footerVisible, setFooterVisible] = useState(false)

  // Step aside when the footer (and its language switcher) scrolls into view.
  useEffect(() => {
    const footer = document.querySelector(".site-footer")
    if (!footer || typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.06 },
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`plan-cta${footerVisible ? " is-tucked" : ""}`}>
      <button
        type="button"
        className="plan-cta__button"
        onClick={onPlan}
        aria-label={t("Plan your journey")}
      >
        <span className="plan-cta__compass" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8.4" stroke="currentColor" strokeWidth="1.25" opacity=".55" />
            <path
              d="m15.9 8.1-1.9 5.9-5.9 1.9 1.9-5.9 5.9-1.9Z"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="1" fill="#07251f" />
          </svg>
        </span>

        <span className="plan-cta__copy">
          <span className="plan-cta__eyebrow">{t("Tailor-made trips")}</span>
          <span className="plan-cta__title">{t("Plan your journey")}</span>
        </span>

        <span className="plan-cta__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none">
            <path
              d="M4.4 11.6 11.6 4.4M5.6 4.4h6v6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
    </div>
  )
}
