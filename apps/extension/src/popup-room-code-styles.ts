export const popupRoomCodeStyles = `
  .room-code-entry { margin:14px 2px 0; }
  .room-code-ticket {
    /* Keep the transparent input's z-index below the open platform picker. */
    isolation:isolate;
    position:relative; display:flex; align-items:center; height:58px; padding:9px;
    border:1px solid #ffffff20; border-radius:16px; background:linear-gradient(115deg,#242429,#1b1b21);
  }
  .room-code-ticket:focus-within { border-color:#ffffff57; }
  .room-code-field {
    position:relative; display:flex; flex:1; align-items:center; justify-content:center;
    height:100%; padding-left:38px; gap:5px; cursor:text;
  }
  .room-code-field > svg { position:absolute; left:8px; color:#ffead4; }
  .room-code-placeholder { position:absolute; color:#b7b5bb; font-size:15px; font-weight:480; }
  .room-code-field input {
    position:absolute; z-index:1; inset:0; width:100%; height:100%; margin:0; padding:0;
    border:0; background:transparent; opacity:0; cursor:text; font-size:20px;
  }
  .room-code-cell {
    display:grid; place-items:center; width:17px; height:36px; border-radius:4px;
    font-size:25px; font-weight:520; line-height:1; color:#fff7ef; font-variant-numeric:tabular-nums;
  }
  .room-code-cell[data-visible=false] { visibility:hidden; }
  .room-code-cell:nth-last-child(3) { margin-left:10px; }
  .room-code-cell i { width:13px; height:2px; border-radius:1px; background:white; opacity:.56; }
  .room-code-cell[data-current=true]:not(:has(i)) { background:#ffffff20; }
  .room-code-cell[data-current=true] i { opacity:1; }
  @media(prefers-reduced-motion:no-preference) {
    .room-code-cell[data-current=true] i { animation:room-code-blink 1.2s ease-in-out infinite; }
    @keyframes room-code-blink { 50% {opacity:.13} }
    .room-code-ticket .lucide-loader-circle { animation:room-code-spin 1s linear infinite; }
    @keyframes room-code-spin { to {transform:rotate(360deg)} }
  }
  .room-code-entry button[type=submit] {
    display:grid; place-items:center; flex:0 0 38px; width:38px; height:38px; padding:0;
    border:0; border-radius:50%; background:#fff0db; color:#211911; box-shadow:none; cursor:pointer;
  }
  .room-code-entry button[type=submit]:disabled { background:#313137; color:#aaa9af; opacity:1; cursor:default; }
  .room-code-entry button[type=submit]:enabled:hover { background:#fff6eb; box-shadow:none; }
  .room-code-entry button[type=submit]:focus-visible, .room-code-share button:focus-visible,
  .rooms-return:focus-visible { outline:2px solid white; outline-offset:2px; }
  .room-code-entry p, .room-copy-error { margin:9px 0 0; color:#ffbda9; font-size:13px; }
  .rooms-card:has(.room-code-share) .rooms-heading { min-height:50px; font-size:16px; }
  .rooms-status { display:inline-flex; align-items:center; gap:7px; color:#c7c6c9; }
  .rooms-status::before { content:""; width:7px; height:7px; border-radius:50%; background:#74dea1; }
  .room-code-share {
    display:grid; justify-items:center; gap:4px; padding:14px 0 17px;
    background:linear-gradient(115deg,#232328,#1b1b20); border-top:1px solid #ffffff15;
    box-shadow:inset 1px 0 #ffffff12,inset -1px 0 #ffffff12;
    color:#bcbac1; font-size:12px; line-height:17px; font-weight:510;
  }
  .room-code-share button, .rooms-return {
    padding:0; border:0; background:none; color:#faf7f3; font:inherit; cursor:pointer;
  }
  .room-code-share .room-code-copy {
    position:relative; padding:0 34px; font-size:29px; line-height:37px;
    font-weight:560; letter-spacing:.045em; font-variant-numeric:tabular-nums;
  }
  .room-code-copy svg { position:absolute; right:7px; top:50%; transform:translateY(-50%); color:#babac1; }
  .room-code-copy:hover svg { color:white; }
  .room-code-copy .lucide-check { color:#85e4ac; }
  .room-code-retry, .room-code-loading { display:grid; align-items:center; height:37px; }
  .room-code-retry:hover, .rooms-return:hover { text-decoration:underline; }
  .rooms-card .room-link-copy {
    display:flex; align-items:center; justify-content:center; gap:9px; min-height:42px; font-size:14px;
  }
  .room-link-copy .lucide-link-2 { transform:rotate(-42deg); }
  .rooms-return { display:block; margin:10px auto 0; padding:6px 12px; font-weight:600; }
`;
