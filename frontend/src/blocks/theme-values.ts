import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-[15px] text-red-600",
    field: "flex flex-col gap-[7px]",
    form: "flex flex-col gap-[16px]",
    input:
      "w-full h-[36px] px-[16px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    label: "text-[15px] text-[var(--brand-fg-muted)]",
    link: "text-[15px] text-[var(--brand-fg)] underline underline-offset-4 transition-colors duration-200 hover:text-[var(--brand-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    notice: "mt-[16px] text-[15px] text-center text-[var(--brand-fg-muted)]",
    root: "w-full max-w-[420px] mx-auto my-[36px] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] p-[36px] shadow-sm font-[family-name:var(--brand-font-body)] text-[15px] text-[var(--brand-fg)]",
    sso: "flex flex-col gap-[12px] pt-[21px] mt-[21px] border-t border-[var(--brand-border)]",
    ssoButton:
      "w-full h-[36px] px-[21px] text-[15px] bg-[var(--brand-surface)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    submit:
      "w-full h-[36px] px-[21px] text-[15px] bg-[var(--brand-primary)] text-[var(--brand-surface)] rounded-[var(--brand-radius)] transition-colors duration-200 hover:bg-[var(--brand-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    title:
      "text-[16px] font-medium text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)] mb-[21px] text-center",
  },
  DataForm: {
    actions:
      "flex items-center justify-end gap-[12px] pt-[21px] border-t border-[var(--brand-border)]",
    checkbox:
      "h-[16px] w-[16px] mr-[7px] accent-[var(--brand-primary)] border border-[var(--brand-border)] rounded-[4px] transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    error: "text-[15px] text-red-600",
    field: "flex flex-col gap-[7px]",
    input:
      "w-full h-[36px] px-[16px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    label: "text-[15px] text-[var(--brand-fg-muted)]",
    notice: "text-[15px] text-[var(--brand-fg-muted)]",
    root: "w-full max-w-2xl mx-auto bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] p-[36px] shadow-sm flex flex-col gap-[16px] font-[family-name:var(--brand-font-body)] text-[15px] text-[var(--brand-fg)]",
    select:
      "w-full h-[36px] px-[16px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    submit:
      "h-[36px] px-[21px] text-[15px] bg-[var(--brand-primary)] text-[var(--brand-surface)] rounded-[var(--brand-radius)] transition-colors duration-200 hover:bg-[var(--brand-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    textarea:
      "w-full min-h-[96px] px-[16px] py-[12px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[8px] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
  },
  DataList: {
    action:
      "h-[36px] px-[16px] text-[15px] bg-[var(--brand-primary)] text-[var(--brand-surface)] rounded-[var(--brand-radius)] transition-colors duration-200 hover:bg-[var(--brand-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    badge:
      "inline-flex items-center px-[12px] py-[7px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)]",
    empty: "py-[36px] text-center text-[15px] text-[var(--brand-fg-muted)]",
    error: "py-[21px] text-center text-[15px] text-red-600",
    image:
      "h-[36px] w-[36px] shrink-0 rounded-[50px] object-cover border border-[var(--brand-border)]",
    item: "flex items-center gap-[16px] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] p-[16px] shadow-sm transition-colors duration-200 hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    itemMeta: "ml-auto text-[15px] text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-[15px] text-[var(--brand-fg-muted)]",
    itemTitle: "text-[16px] text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    list: "flex flex-col gap-[12px]",
    root: "w-full max-w-3xl mx-auto flex flex-col gap-[16px] font-[family-name:var(--brand-font-body)] text-[15px] text-[var(--brand-fg)]",
    search:
      "w-full h-[36px] px-[16px] text-[15px] bg-[var(--brand-surface)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    skeleton:
      "h-[36px] rounded-[var(--brand-radius)] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
  },
  DataTable: {
    cell: "px-[16px] py-[12px] text-[15px] text-[var(--brand-fg)]",
    empty: "py-[36px] text-center text-[15px] text-[var(--brand-fg-muted)]",
    error: "py-[21px] text-center text-[15px] text-red-600",
    filter:
      "h-[36px] px-[16px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    head: "border-b border-[var(--brand-border)]",
    headCell:
      "px-[16px] py-[12px] text-[15px] font-medium text-[var(--brand-fg-muted)] font-[family-name:var(--brand-font-heading)]",
    pageButton:
      "h-[36px] min-w-[36px] px-[16px] text-[15px] bg-[var(--brand-surface)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    pagination: "flex items-center justify-end gap-[7px] pt-[21px]",
    root: "w-full max-w-5xl mx-auto bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] p-[21px] shadow-sm font-[family-name:var(--brand-font-body)] text-[15px] text-[var(--brand-fg)]",
    row: "border-b border-[var(--brand-border)] transition-colors duration-200 hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    search:
      "flex-1 min-w-[200px] h-[36px] px-[16px] text-[15px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] outline-none transition-colors duration-200 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]",
    skeleton:
      "h-[16px] my-[12px] rounded-[99px] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
    table: "w-full border-collapse text-[15px] text-left",
    toolbar: "flex flex-wrap items-center gap-[12px] mb-[21px]",
  },
};
