import type { Config } from "tailwindcss";

const typographyStyles: Config = {
  theme: {
    typography: () => ({
      DEFAULT: {
        css: {
          "--tw-prose-body": "var(--ink)",
          "--tw-prose-headings": "var(--ink)",
          "--tw-prose-lead": "var(--ink-muted)",
          "--tw-prose-links": "var(--accent)",
          "--tw-prose-bold": "var(--ink)",
          "--tw-prose-counters": "var(--ink-muted)",
          "--tw-prose-bullets": "var(--accent)",
          "--tw-prose-hr": "var(--border-strong)",
          "--tw-prose-quotes": "var(--ink)",
          "--tw-prose-quote-borders": "var(--accent)",
          "--tw-prose-captions": "var(--ink-muted)",
          "--tw-prose-code": "var(--ink)",
          "--tw-prose-pre-code": "var(--ink)",
          "--tw-prose-pre-bg": "var(--surface)",
          "--tw-prose-th-borders": "var(--border-strong)",
          "--tw-prose-td-borders": "var(--border)",

          maxWidth: "none",
          color: "var(--ink)",
          fontSize: "1.125rem",
          lineHeight: "2rem",

          p: {
            marginTop: "1.5rem",
            marginBottom: "1.5rem",
          },

          h2: {
            color: "var(--ink)",
            fontWeight: "700",
            fontSize: "1.625rem",
            lineHeight: "2.25rem",
            letterSpacing: "-0.02em",
            marginTop: "3rem",
            marginBottom: "1rem",
            paddingTop: "calc(1.5rem - 1px)",
            borderTop: "1px solid var(--border)",
          },

          "> h2:first-child": {
            borderTop: "none",
            paddingTop: "0",
          },

          h3: {
            color: "var(--ink)",
            fontWeight: "650",
            fontSize: "1.25rem",
            lineHeight: "1.75rem",
            letterSpacing: "-0.015em",
            marginTop: "2rem",
            marginBottom: "0.75rem",
          },

          h4: {
            color: "var(--ink)",
            fontWeight: "600",
            fontSize: "1.125rem",
            lineHeight: "1.5rem",
            marginTop: "1.5rem",
            marginBottom: "0.5rem",
          },

          a: {
            color: "var(--accent)",
            textDecoration: "underline",
            textDecorationColor: "color-mix(in srgb, var(--accent) 42%, transparent)",
            textUnderlineOffset: "3px",
            textDecorationThickness: "1px",
            fontWeight: "500",
            transitionProperty: "color, text-decoration-color",
            transitionDuration: "150ms",
            "&:hover": {
              color: "var(--accent-hover)",
              textDecorationColor: "var(--accent-hover)",
            },
          },

          ":is(h2, h3, h4, h5) a": {
            color: "inherit",
            textDecoration: "none",
            fontWeight: "inherit",
          },

          strong: {
            color: "var(--ink)",
            fontWeight: "650",
          },

          "a strong": {
            color: "inherit",
          },

          blockquote: {
            fontStyle: "normal",
            fontWeight: "400",
            color: "var(--ink-muted)",
            borderLeftWidth: "2px",
            borderLeftColor: "var(--accent)",
            borderRadius: "0 var(--radius) var(--radius) 0",
            backgroundColor: "var(--surface)",
            marginTop: "1.5rem",
            marginBottom: "1.5rem",
            padding: "1rem 1.25rem",
            fontSize: "1.0625rem",
            lineHeight: "1.75rem",
          },

          "blockquote p:first-of-type": {
            marginTop: "0",
          },
          "blockquote p:last-of-type": {
            marginBottom: "0",
          },
          "blockquote p:first-of-type::before": {
            content: "none",
          },
          "blockquote p:last-of-type::after": {
            content: "none",
          },

          ul: {
            marginTop: "1rem",
            marginBottom: "1rem",
            paddingLeft: "1.5rem",
            listStyleType: "square",
          },
          "ul > li::marker": {
            color: "var(--accent)",
          },
          ol: {
            marginTop: "1rem",
            marginBottom: "1rem",
            paddingLeft: "1.5rem",
            listStyleType: "decimal",
          },
          "ol > li::marker": {
            color: "var(--ink-muted)",
            fontVariantNumeric: "tabular-nums",
          },
          li: {
            marginTop: "0.5rem",
            marginBottom: "0.5rem",
          },
          "li > p": {
            marginTop: "0.5rem",
            marginBottom: "0.5rem",
          },

          hr: {
            borderColor: "var(--border-strong)",
            borderTopWidth: "1px",
            marginTop: "2rem",
            marginBottom: "calc(2rem - 1px)",
          },
          "hr:has(+ h2)": {
            display: "none",
          },

          code: {
            color: "var(--ink)",
            backgroundColor: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            padding: "0.1em 0.35em",
            fontSize: "0.86em",
            fontWeight: "500",
            fontVariantNumeric: "tabular-nums",
          },
          "code::before": {
            content: "none",
          },
          "code::after": {
            content: "none",
          },
          "blockquote code": {
            backgroundColor: "var(--surface-elevated)",
          },

          pre: {
            backgroundColor: "var(--surface)",
            color: "var(--ink)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "1rem 1.25rem",
            fontSize: "0.9375rem",
            lineHeight: "1.5rem",
            overflowX: "auto",
          },
          "pre code": {
            backgroundColor: "transparent",
            border: "none",
            padding: "0",
            fontSize: "inherit",
          },

          // Tables (wrapped in .table-wrap by rehype)
          table: {
            width: "100%",
            marginTop: "0",
            marginBottom: "0",
            borderCollapse: "collapse",
            fontSize: "0.9375rem",
            lineHeight: "1.5rem",
            fontVariantNumeric: "tabular-nums",
          },
          thead: {
            backgroundColor: "color-mix(in srgb, var(--surface) 88%, transparent)",
            borderBottomWidth: "1px",
            borderBottomColor: "var(--border-strong)",
          },
          "thead th": {
            color: "var(--ink)",
            fontWeight: "650",
            textAlign: "left",
            verticalAlign: "bottom",
            padding: "0.75rem 0.875rem calc(0.75rem - 1px)",
            whiteSpace: "nowrap",
          },
          "tbody tr": {
            borderBottomWidth: "1px",
            borderBottomColor: "var(--border)",
          },
          "tbody tr:last-child": {
            borderBottomWidth: "0",
          },
          "tbody td": {
            verticalAlign: "top",
            padding: "0.75rem 0.875rem calc(0.75rem - 1px)",
            color: "var(--ink)",
          },

          "> :first-child": {
            marginTop: "0",
          },
          "> :last-child": {
            marginBottom: "0",
          },
        },
      },
    }),
  },
} satisfies Config;

export default typographyStyles;
