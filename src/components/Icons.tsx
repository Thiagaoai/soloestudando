// Ícones de traço simples (24×24, currentColor).
type P = { className?: string };
const S = ({ className = "h-6 w-6", children }: P & { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {children}
  </svg>
);
export const IconBook = (p: P) => (<S {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /></S>);
export const IconSearch = (p: P) => (<S {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></S>);
export const IconBookmark = (p: P) => (<S {...p}><path d="M6 3h12v18l-6-4-6 4z" /></S>);
export const IconMore = (p: P) => (<S {...p}><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></S>);
export const IconUser = (p: P) => (<S {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></S>);
export const IconPen = (p: P) => (<S {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></S>);
export const IconHighlighter = (p: P) => (<S {...p}><path d="m9 11 6-6 4 4-6 6" /><path d="m9 11-4 4v3h3l4-4" /><path d="M3 22h8" /></S>);
export const IconCopy = (p: P) => (<S {...p}><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></S>);
export const IconShare = (p: P) => (<S {...p}><path d="M12 3v13" /><path d="m7 8 5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></S>);
export const IconDownload = (p: P) => (<S {...p}><path d="M12 3v13" /><path d="m7 11 5 5 5-5" /><path d="M5 21h14" /></S>);
export const IconPlusSquare = (p: P) => (<S {...p}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M12 8v8M8 12h8" /></S>);
export const IconClose = (p: P) => (<S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>);
export const IconAsk = (p: P) => (<S {...p}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 2-2.2 3.1" /><path d="M12 16.2h.01" /></S>);
export const IconSunrise = (p: P) => (<S {...p}><path d="M12 3v4" /><path d="m5.6 8.6 1.8 1.8M18.4 8.6l-1.8 1.8M2 17h20" /><path d="M7 17a5 5 0 0 1 10 0" /><path d="M5 21h14" /></S>);
export const IconCheck = (p: P) => (<S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>);
export const IconMusic = (p: P) => (<S {...p}><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></S>);
