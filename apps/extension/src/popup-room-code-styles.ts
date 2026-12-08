export const popupRoomCodeStyles = `
  .room-code-entry { margin:14px 2px 0; display:grid; gap:12px; }
  .room-code-field { position:relative; display:flex; justify-content:center; align-items:center; gap:6px; height:46px; }
  .room-code-field input {
    position:absolute; z-index:1; inset:0; width:100%; height:100%; margin:0; padding:0;
    border:0; background:transparent; opacity:0; cursor:text; font-size:20px;
  }
  .room-code-cell {
    display:grid; place-items:center; height:46px; border:1px solid #ffffff24; background:#202024; border-radius:12px;
  }
  .room-code-cell { flex:1 1 0; max-width:46px; font-size:24px; font-weight:530; line-height:1; color:#fff7ef; font-variant-numeric:tabular-nums; }
  .room-code-cell:nth-of-type(4) { margin-left:clamp(6px,5vw,18px); }
  .room-code-cell i { width:12px; height:2px; border-radius:1px; background:white; opacity:.56; }
  .room-code-cell[data-current=true] { border-color:#ffad64; }
  .room-code-cell[data-current=true] i { opacity:1; }
  @media(prefers-reduced-motion:no-preference) {
    .room-code-cell[data-current=true] i { animation:room-code-blink 1.2s ease-in-out infinite; }
    @keyframes room-code-blink { 50% {opacity:.13} }
  }
  .room-code-entry button[type=submit] {
    position:relative; display:grid; place-items:center; width:100%; height:44px; padding:0 46px;
    border:1px solid transparent; border-radius:14px; background:#f5f5f5; color:#181818;
    line-height:1.2; font-family:inherit; font-size:16px; font-weight:680; box-shadow:none; cursor:pointer;
  }
  .room-code-entry button[type=submit] svg { position:absolute; right:17px; }
  .room-code-entry button[type=submit]:disabled { background:#202024; color:#adaab2; border-color:#ffffff15; opacity:1; cursor:default; }
  .room-code-entry button[type=submit]:enabled:hover { background:#fff; color:#181818; box-shadow:none; }
  .room-code-entry button[type=submit]:focus-visible { outline:2px solid white; outline-offset:2px; }
  .room-code-entry p { margin:0; color:#ffbda9; font-size:13px; }
`;
