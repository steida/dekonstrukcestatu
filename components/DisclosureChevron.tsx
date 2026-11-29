import type { FC } from "react";

export const DisclosureChevron: FC = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    className="ds-disclosure__chevron"
    aria-hidden="true"
  >
    <path
      d="m5 7.5 5 5 5-5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
