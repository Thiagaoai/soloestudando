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
export const IconHome = (p: P) => (<S {...p}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></S>);
export const IconScroll = (p: P) => (<S {...p}><path d="M7 4h11a2 2 0 0 1 2 2v1h-4" /><path d="M16 7v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10" /><path d="M7 4a2 2 0 0 0-2 2v11" /><path d="M9 9h4M9 13h4" /></S>);
export const IconLetter = (p: P) => (<S {...p}><path d="M5 19 10 5h1l5 14" /><path d="M7 14h7" /><path d="M17 9c2 0 3 1 3 3s-1 3-3 3" /></S>);
export const IconColumns = (p: P) => (<S {...p}><path d="M4 21h16M4 7h16M12 3 4 7M12 3l8 4" /><path d="M6 10v8M10 10v8M14 10v8M18 10v8" /></S>);
export const IconDoc = (p: P) => (<S {...p}><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /><path d="M9 12h7M9 16h7" /></S>);
export const IconLink = (p: P) => (<S {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></S>);
export const IconLayers = (p: P) => (<S {...p}><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></S>);
export const IconMap = (p: P) => (<S {...p}><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></S>);
export const IconLibrary = (p: P) => (<S {...p}><path d="M4 4h4v16H4zM10 4h4v16h-4z" /><path d="m16 5 3.8-1 2.2 15.6-3.8 1z" /></S>);
export const IconSpark = (p: P) => (<S {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></S>);
export const IconHistory = (p: P) => (<S {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></S>);
