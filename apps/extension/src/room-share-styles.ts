export const roomShareStyles = `
  .room-share { position:relative; flex:none; width:36px; height:36px; }
  .panel-icon-action.room-share-trigger {
    --action-index:0; color:#7ce5ac; background:#15372b; border-color:#337655;
  }
  .panel-icon-action.room-share-trigger:not(:disabled):hover { color:#a0f7c4; background:#1c4937; border-color:#5bc58b; }
  .panel-icon-action.room-share-trigger[aria-expanded=true]:not(:disabled) {
    color:#0a2b1b; background:#78dfa4; border-color:#87e8af;
  }
  .room-share-trigger .lucide-link-2, .room-share-link { transform:rotate(-42deg); }
  .room-share-menu {
    position:absolute; z-index:45; top:46px; right:-80px; width:236px; padding:5px;
    border:1px solid #ffffff26; border-radius:15px; background:#191b1f; color:#f4f4f6;
    box-shadow:0 10px 28px #0009,0 2px 5px #0004; transform-origin:58% 0;
  }
  .room-share-menu::before {
    content:""; position:absolute; right:92px; top:-5px; width:8px; height:8px;
    background:#191b1f; border:solid #ffffff26; border-width:1px 0 0 1px; transform:rotate(45deg);
  }
  .room-share-menu button {
    display:flex; align-items:center; gap:10px; position:relative; width:100%; height:41px;
    padding:0 10px; border:none; border-radius:9px; color:inherit; background:transparent;
    font:510 13px/1.2 "AniDachi Panel",sans-serif; white-space:nowrap; cursor:pointer;
  }
  .room-share-menu button + button::before { content:""; position:absolute; top:0; inset-inline:10px; height:1px; background:#ffffff17; }
  .room-share-menu button:not(:disabled):hover { background:#ffffff0d; }
  .room-share button:focus-visible { outline:1px solid #7ae2a8; outline-offset:-1px; }
  .room-share-menu button:disabled { cursor:default; color:#b7bdc4; }
  .room-share-menu button strong, .room-share-menu button span, .room-share-menu button:last-of-type svg:last-child { margin-left:auto; }
  .room-share-menu button strong { font-size:15px; font-weight:630; letter-spacing:.045em; font-variant-numeric:tabular-nums; word-spacing:2px; }
  .room-share-menu svg { color:#b7bdc4; stroke-width:1.8; }
  .room-share-menu button[data-copied=true], .room-share-menu button[data-copied=true] svg:last-child { color:#84e9b0; }
  .room-share-error { padding:4px 10px 8px; font-size:12px; color:#ffc3b4; }
  .panel-room-actions:has(.room-share-menu) .panel-action-feedback { display:none; }
  @media(prefers-reduced-motion:no-preference) {
    .room-share-menu { animation:room-share-open 140ms ease-out; }
    @keyframes room-share-open { from { opacity:0; transform:translateY(-3px) scale(.98); } }
  }
`;
