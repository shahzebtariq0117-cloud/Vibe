import { useState, useRef, useEffect, useCallback } from "react";

const COLORS = {
  bg: "#0a0a0f",
  surface: "#13131a",
  surfaceHover: "#1c1c26",
  border: "#1f1f2e",
  accent: "#ff2d5e",
  accentSoft: "rgba(255,45,94,0.15)",
  accentGlow: "rgba(255,45,94,0.4)",
  blue: "#3d8bff",
  blueSoft: "rgba(61,139,255,0.15)",
  gold: "#ffd166",
  text: "#f0f0f5",
  textMuted: "#8080a0",
  textDim: "#50506a",
  glass: "rgba(19,19,26,0.85)",
};

const MOCK_USERS = [
  { id: 1, username: "aurora.lens", displayName: "Aurora Chen", avatar: "🌸", followers: "2.4M", following: "312", bio: "Visual storyteller ✨ NYC → Tokyo", verified: true },
  { id: 2, username: "kai.motion", displayName: "Kai Rivers", avatar: "🎬", followers: "891K", following: "156", bio: "Filmmaker & creator 🎥", verified: true },
  { id: 3, username: "nova.beats", displayName: "Nova Solis", avatar: "🎵", followers: "3.1M", following: "89", bio: "Music producer & dancer 🎶", verified: true },
  { id: 4, username: "pixel.sage", displayName: "Sage Park", avatar: "🖤", followers: "445K", following: "203", bio: "Art & aesthetics curator", verified: false },
];

const MOCK_VIDEOS = [
  { id: 1, userId: 1, thumbnail: "linear-gradient(160deg, #1a0533 0%, #3d0a6e 50%, #8b1a8b 100%)", likes: 284700, comments: 3420, shares: 12800, description: "Golden hour in Tokyo never gets old 🌅 #travel #japan #aesthetic", audio: "Original Sound - aurora.lens", duration: "0:15" },
  { id: 2, userId: 2, thumbnail: "linear-gradient(160deg, #0a1a33 0%, #0a3d6e 50%, #1a5a8b 100%)", likes: 156300, comments: 2180, shares: 8900, description: "POV: You found the perfect café ☕ #vibes #cozy #aesthetic", audio: "Lofi Chill - Beats", duration: "0:22" },
  { id: 3, userId: 3, thumbnail: "linear-gradient(160deg, #1a0a0a 0%, #6e0a1a 50%, #8b3a1a 100%)", likes: 892100, comments: 14300, shares: 45600, description: "This transition 🔥🔥🔥 #dance #transition #fyp", audio: "Flowers - Miley Cyrus", duration: "0:30" },
  { id: 4, userId: 4, thumbnail: "linear-gradient(160deg, #0a1a0a 0%, #1a3d1a 50%, #3a5a1a 100%)", likes: 67400, comments: 890, shares: 3400, description: "Morning routine that changed my life ✨ #wellness #routine", audio: "Peaceful Morning - Calm", duration: "0:45" },
  { id: 5, userId: 1, thumbnail: "linear-gradient(160deg, #1a1a0a 0%, #3d3d0a 50%, #6e5a0a 100%)", likes: 445800, comments: 6700, shares: 21300, description: "Outfit check 🤍 #fashion #ootd #style", audio: "As It Was - Harry Styles", duration: "0:18" },
  { id: 6, userId: 2, thumbnail: "linear-gradient(160deg, #1a0a1a 0%, #3d1a3d 50%, #6e2a6e 100%)", likes: 234500, comments: 4500, shares: 15600, description: "Street photography in NYC 📸 #photography #nyc", audio: "Original Sound - kai.motion", duration: "0:28" },
];

const MOCK_COMMENTS = [
  { id: 1, user: MOCK_USERS[0], text: "Absolutely stunning! 😍", likes: 2340, time: "2h" },
  { id: 2, user: MOCK_USERS[1], text: "The editing is insane 🔥", likes: 1890, time: "3h" },
  { id: 3, user: MOCK_USERS[2], text: "Need the location asap!", likes: 987, time: "5h" },
  { id: 4, user: MOCK_USERS[3], text: "This made my day ✨", likes: 654, time: "6h" },
];

const formatCount = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  body { 
    font-family: 'DM Sans', sans-serif; 
    background: ${COLORS.bg};
    color: ${COLORS.text};
    overflow: hidden;
    height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  ::-webkit-scrollbar { width: 0; }
  
  .app-container {
    max-width: 430px;
    margin: 0 auto;
    height: 100vh;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
    background: ${COLORS.bg};
  }

  .screen {
    flex: 1;
    overflow: hidden;
    position: relative;
  }

  /* TOP BAR */
  .top-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    padding: 16px 20px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: linear-gradient(to bottom, rgba(10,10,15,0.9) 0%, transparent 100%);
  }

  .logo {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 800;
    background: linear-gradient(135deg, #ff2d5e, #ff6b35);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    letter-spacing: -0.5px;
  }

  /* VIDEO FEED */
  .feed-container {
    height: 100%;
    overflow-y: scroll;
    scroll-snap-type: y mandatory;
    scrollbar-width: none;
  }

  .video-item {
    height: 100vh;
    scroll-snap-align: start;
    position: relative;
    overflow: hidden;
  }

  .video-bg {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 80px;
  }

  .video-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.1) 40%, transparent 60%);
  }

  .video-actions {
    position: absolute;
    right: 16px;
    bottom: 120px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: center;
  }

  .action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    transition: transform 0.2s ease;
    background: none;
    border: none;
    color: white;
  }

  .action-btn:active { transform: scale(0.9); }

  .action-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(255,255,255,0.12);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    border: 1px solid rgba(255,255,255,0.1);
    transition: all 0.2s ease;
  }

  .action-btn.liked .action-icon { 
    background: ${COLORS.accentSoft}; 
    border-color: ${COLORS.accent};
    animation: heartPop 0.3s ease;
  }

  @keyframes heartPop {
    0% { transform: scale(1); }
    50% { transform: scale(1.3); }
    100% { transform: scale(1); }
  }

  .action-count {
    font-size: 12px;
    font-weight: 600;
    color: white;
    font-family: 'DM Sans', sans-serif;
  }

  .video-info {
    position: absolute;
    bottom: 100px;
    left: 16px;
    right: 80px;
  }

  .creator-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .creator-avatar-sm {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    border: 2px solid rgba(255,255,255,0.3);
  }

  .creator-name {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 15px;
    color: white;
  }

  .follow-btn-sm {
    margin-left: auto;
    padding: 5px 14px;
    border-radius: 20px;
    border: 1.5px solid white;
    background: transparent;
    color: white;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s;
  }

  .follow-btn-sm.following {
    background: ${COLORS.accent};
    border-color: ${COLORS.accent};
  }

  .video-desc {
    font-size: 14px;
    color: rgba(255,255,255,0.9);
    line-height: 1.5;
    margin-bottom: 8px;
  }

  .video-audio {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: rgba(255,255,255,0.7);
  }

  .audio-disc {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: linear-gradient(135deg, #1a1a2e, #3d3d6e);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    border: 1.5px solid rgba(255,255,255,0.2);
    animation: spin 4s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  /* BOTTOM NAV */
  .bottom-nav {
    height: 72px;
    background: rgba(10,10,15,0.95);
    backdrop-filter: blur(20px);
    border-top: 1px solid ${COLORS.border};
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 0 8px;
    z-index: 200;
  }

  .nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 16px;
    cursor: pointer;
    border-radius: 16px;
    transition: all 0.2s ease;
    border: none;
    background: none;
    color: ${COLORS.textMuted};
    min-width: 60px;
  }

  .nav-item.active { color: ${COLORS.text}; }

  .nav-item svg { width: 24px; height: 24px; }

  .nav-label {
    font-size: 10px;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: 0.3px;
  }

  .upload-nav {
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35) !important;
    color: white !important;
    border-radius: 20px !important;
    padding: 10px 20px !important;
    box-shadow: 0 4px 20px ${COLORS.accentGlow};
  }

  /* EXPLORE */
  .explore-screen {
    height: 100%;
    overflow-y: auto;
    padding: 80px 16px 20px;
    scrollbar-width: none;
  }

  .search-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    background: ${COLORS.surface};
    border: 1px solid ${COLORS.border};
    border-radius: 16px;
    padding: 14px 18px;
    margin-bottom: 24px;
  }

  .search-input {
    flex: 1;
    background: none;
    border: none;
    outline: none;
    color: ${COLORS.text};
    font-size: 15px;
    font-family: 'DM Sans', sans-serif;
  }

  .search-input::placeholder { color: ${COLORS.textMuted}; }

  .section-title {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 16px;
    color: ${COLORS.text};
  }

  .trending-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 28px;
  }

  .tag {
    padding: 8px 16px;
    border-radius: 20px;
    background: ${COLORS.surface};
    border: 1px solid ${COLORS.border};
    font-size: 13px;
    font-weight: 600;
    color: ${COLORS.textMuted};
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
  }

  .tag:hover { background: ${COLORS.accentSoft}; border-color: ${COLORS.accent}; color: ${COLORS.accent}; }

  .explore-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .grid-item {
    border-radius: 16px;
    overflow: hidden;
    position: relative;
    cursor: pointer;
    aspect-ratio: 9/16;
  }

  .grid-item:nth-child(3n+1) { grid-column: span 2; aspect-ratio: 16/9; }

  .grid-item-bg {
    width: 100%;
    height: 100%;
    transition: transform 0.3s ease;
  }

  .grid-item:hover .grid-item-bg { transform: scale(1.05); }

  .grid-item-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%);
  }

  .grid-item-stats {
    position: absolute;
    bottom: 10px;
    left: 12px;
    font-size: 13px;
    font-weight: 600;
    color: white;
  }

  /* PROFILE */
  .profile-screen {
    height: 100%;
    overflow-y: auto;
    scrollbar-width: none;
  }

  .profile-header-bg {
    height: 200px;
    position: relative;
    background: linear-gradient(160deg, #1a0533 0%, #3d0a6e 50%, #1a0a3d 100%);
  }

  .profile-header-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, transparent 50%, ${COLORS.bg} 100%);
  }

  .profile-avatar {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40px;
    border: 3px solid ${COLORS.bg};
    position: relative;
    z-index: 2;
    margin: -44px auto 0;
  }

  .verified-badge {
    width: 22px;
    height: 22px;
    background: ${COLORS.blue};
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    position: absolute;
    bottom: 2px;
    right: 2px;
    border: 2px solid ${COLORS.bg};
  }

  .profile-info {
    text-align: center;
    padding: 12px 20px 20px;
  }

  .profile-name {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 800;
    margin-bottom: 4px;
  }

  .profile-username {
    color: ${COLORS.textMuted};
    font-size: 14px;
    margin-bottom: 10px;
  }

  .profile-bio {
    font-size: 14px;
    color: ${COLORS.textMuted};
    line-height: 1.5;
    margin-bottom: 16px;
  }

  .stats-row {
    display: flex;
    justify-content: center;
    gap: 32px;
    margin-bottom: 20px;
  }

  .stat-item {
    text-align: center;
  }

  .stat-value {
    font-family: 'Syne', sans-serif;
    font-size: 20px;
    font-weight: 800;
    color: ${COLORS.text};
    display: block;
  }

  .stat-label {
    font-size: 12px;
    color: ${COLORS.textMuted};
    font-weight: 500;
  }

  .profile-actions {
    display: flex;
    gap: 10px;
    justify-content: center;
    margin-bottom: 24px;
  }

  .btn-primary {
    padding: 11px 28px;
    border-radius: 12px;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    color: white;
    border: none;
    font-weight: 700;
    font-size: 14px;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: opacity 0.2s;
    box-shadow: 0 4px 16px ${COLORS.accentGlow};
  }

  .btn-secondary {
    padding: 11px 20px;
    border-radius: 12px;
    background: ${COLORS.surface};
    border: 1px solid ${COLORS.border};
    color: ${COLORS.text};
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: background 0.2s;
  }

  .profile-tabs {
    display: flex;
    border-bottom: 1px solid ${COLORS.border};
    margin-bottom: 4px;
  }

  .profile-tab {
    flex: 1;
    padding: 14px;
    text-align: center;
    font-size: 13px;
    font-weight: 600;
    color: ${COLORS.textMuted};
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
  }

  .profile-tab.active {
    color: ${COLORS.text};
    border-bottom-color: ${COLORS.accent};
  }

  .profile-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px;
    padding: 0;
  }

  .profile-video-thumb {
    aspect-ratio: 9/16;
    position: relative;
    cursor: pointer;
    overflow: hidden;
  }

  .profile-video-likes {
    position: absolute;
    bottom: 6px;
    left: 6px;
    font-size: 12px;
    font-weight: 700;
    color: white;
    display: flex;
    align-items: center;
    gap: 3px;
  }

  /* UPLOAD */
  .upload-screen {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 24px;
    gap: 0;
  }

  .upload-zone {
    width: 100%;
    max-width: 320px;
    aspect-ratio: 9/16;
    border-radius: 24px;
    border: 2px dashed ${COLORS.border};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    background: ${COLORS.surface};
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    margin-bottom: 20px;
  }

  .upload-zone:hover {
    border-color: ${COLORS.accent};
    background: ${COLORS.accentSoft};
  }

  .upload-icon-wrap {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    box-shadow: 0 8px 32px ${COLORS.accentGlow};
  }

  .upload-text {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    font-weight: 700;
    text-align: center;
  }

  .upload-subtext {
    font-size: 13px;
    color: ${COLORS.textMuted};
    text-align: center;
  }

  /* AUTH SCREEN */
  .auth-screen {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px 24px;
    position: relative;
    overflow: hidden;
  }

  .auth-bg-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(60px);
    pointer-events: none;
  }

  .auth-logo {
    font-family: 'Syne', sans-serif;
    font-size: 42px;
    font-weight: 800;
    background: linear-gradient(135deg, #ff2d5e, #ff6b35);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 8px;
  }

  .auth-tagline {
    font-size: 15px;
    color: ${COLORS.textMuted};
    margin-bottom: 40px;
    text-align: center;
  }

  .auth-form {
    width: 100%;
    max-width: 340px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .form-input {
    padding: 16px 20px;
    border-radius: 14px;
    background: ${COLORS.surface};
    border: 1px solid ${COLORS.border};
    color: ${COLORS.text};
    font-size: 15px;
    font-family: 'DM Sans', sans-serif;
    outline: none;
    transition: border-color 0.2s;
  }

  .form-input:focus { border-color: ${COLORS.accent}; }

  .auth-btn {
    padding: 16px;
    border-radius: 14px;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    color: white;
    border: none;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    font-family: 'Syne', sans-serif;
    letter-spacing: 0.3px;
    box-shadow: 0 8px 32px ${COLORS.accentGlow};
    transition: opacity 0.2s;
    margin-top: 6px;
  }

  .auth-btn:hover { opacity: 0.9; }

  .auth-switch {
    text-align: center;
    font-size: 14px;
    color: ${COLORS.textMuted};
    margin-top: 16px;
    cursor: pointer;
  }

  .auth-switch span { color: ${COLORS.accent}; font-weight: 600; }

  /* COMMENTS */
  .comments-sheet {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: ${COLORS.surface};
    border-radius: 24px 24px 0 0;
    border-top: 1px solid ${COLORS.border};
    z-index: 500;
    max-height: 70%;
    display: flex;
    flex-direction: column;
    animation: slideUp 0.3s ease;
  }

  @keyframes slideUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  .sheet-handle {
    width: 36px;
    height: 4px;
    background: ${COLORS.border};
    border-radius: 2px;
    margin: 12px auto;
  }

  .sheet-title {
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 700;
    text-align: center;
    padding-bottom: 12px;
    border-bottom: 1px solid ${COLORS.border};
  }

  .comments-list {
    overflow-y: auto;
    padding: 16px;
    flex: 1;
    scrollbar-width: none;
  }

  .comment-item {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
  }

  .comment-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
  }

  .comment-body { flex: 1; }

  .comment-user {
    font-weight: 700;
    font-size: 13px;
    margin-bottom: 3px;
    color: ${COLORS.text};
    font-family: 'Syne', sans-serif;
  }

  .comment-text {
    font-size: 14px;
    color: rgba(240,240,245,0.85);
    line-height: 1.4;
  }

  .comment-meta {
    font-size: 11px;
    color: ${COLORS.textMuted};
    margin-top: 5px;
    display: flex;
    gap: 12px;
  }

  .comment-input-row {
    padding: 12px 16px;
    border-top: 1px solid ${COLORS.border};
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .comment-input {
    flex: 1;
    padding: 12px 16px;
    border-radius: 24px;
    background: ${COLORS.surfaceHover};
    border: 1px solid ${COLORS.border};
    color: ${COLORS.text};
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    outline: none;
  }

  .send-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, ${COLORS.accent}, #ff6b35);
    border: none;
    color: white;
    font-size: 18px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* NOTIFICATION DOT */
  .notif-dot {
    width: 8px;
    height: 8px;
    background: ${COLORS.accent};
    border-radius: 50%;
    position: absolute;
    top: 8px;
    right: 8px;
  }

  .avatar-ring {
    background: conic-gradient(${COLORS.accent} 60%, ${COLORS.gold} 100%);
    padding: 2px;
    border-radius: 50%;
  }
`;

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>
  )},
  { id: "explore", label: "Explore", icon: (active) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )},
  { id: "upload", label: "", icon: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  )},
  { id: "profile", label: "Profile", icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  )},
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [likedVideos, setLikedVideos] = useState(new Set());
  const [followingUsers, setFollowingUsers] = useState(new Set());
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ username: "", password: "", displayName: "" });
  const [commentText, setCommentText] = useState("");

  const handleAuth = () => {
    if (authMode === "login") {
      const user = MOCK_USERS.find(u => u.username === authForm.username) || MOCK_USERS[0];
      setCurrentUser(user);
    } else {
      const newUser = {
        id: 99,
        username: authForm.username || "newuser",
        displayName: authForm.displayName || "New User",
        avatar: "😊",
        followers: "0",
        following: "0",
        bio: "Just joined Vibe ✨",
        verified: false,
      };
      setCurrentUser(newUser);
    }
  };

  const toggleLike = (videoId) => {
    setLikedVideos(prev => {
      const next = new Set(prev);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      return next;
    });
  };

  const toggleFollow = (userId) => {
    setFollowingUsers(prev => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app-container">
        {!currentUser ? (
          <AuthScreen mode={authMode} form={authForm} setForm={setAuthForm} onSubmit={handleAuth} onSwitch={() => setAuthMode(m => m === "login" ? "signup" : "login")} />
        ) : (
          <>
            <div className="screen">
              {activeTab === "home" && (
                <FeedScreen videos={MOCK_VIDEOS} users={MOCK_USERS} likedVideos={likedVideos} toggleLike={toggleLike} followingUsers={followingUsers} toggleFollow={toggleFollow} onComments={() => setCommentsOpen(true)} />
              )}
              {activeTab === "explore" && <ExploreScreen />}
              {activeTab === "upload" && <UploadScreen />}
              {activeTab === "profile" && <ProfileScreen user={currentUser} videos={MOCK_VIDEOS} onLogout={() => setCurrentUser(null)} />}
              {commentsOpen && (
                <CommentsSheet comments={MOCK_COMMENTS} onClose={() => setCommentsOpen(false)} commentText={commentText} setCommentText={setCommentText} />
              )}
            </div>
            <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
          </>
        )}
      </div>
    </>
  );
}

function AuthScreen({ mode, form, setForm, onSubmit, onSwitch }) {
  return (
    <div className="auth-screen">
      <div className="auth-bg-orb" style={{ width: 300, height: 300, background: "rgba(255,45,94,0.12)", top: -80, right: -80 }} />
      <div className="auth-bg-orb" style={{ width: 200, height: 200, background: "rgba(61,139,255,0.08)", bottom: 100, left: -60 }} />
      <div className="auth-logo">VIBE</div>
      <div className="auth-tagline">Share your world, one clip at a time.</div>
      <div className="auth-form">
        {mode === "signup" && (
          <input className="form-input" placeholder="Display name" value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))} />
        )}
        <input className="form-input" placeholder="Username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
        <input className="form-input" type="password" placeholder="Password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
        <button className="auth-btn" onClick={onSubmit}>{mode === "login" ? "Sign In" : "Create Account"}</button>
      </div>
      <div className="auth-switch" onClick={onSwitch}>
        {mode === "login" ? <>New here? <span>Create account</span></> : <>Already have an account? <span>Sign in</span></>}
      </div>
    </div>
  );
}

function FeedScreen({ videos, users, likedVideos, toggleLike, followingUsers, toggleFollow, onComments }) {
  return (
    <>
      <div className="top-bar">
        <div className="logo">VIBE</div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ color: "white", cursor: "pointer", fontSize: 20 }}>🔔</div>
          <div style={{ color: "white", cursor: "pointer", fontSize: 20 }}>💬</div>
        </div>
      </div>
      <div className="feed-container">
        {videos.map(video => {
          const user = users.find(u => u.id === video.userId);
          const liked = likedVideos.has(video.id);
          const following = followingUsers.has(user?.id);
          return (
            <div key={video.id} className="video-item">
              <div className="video-bg" style={{ background: video.thumbnail }}>
                <div style={{ fontSize: 60, opacity: 0.3 }}>▶</div>
              </div>
              <div className="video-overlay" />
              <div className="video-actions">
                <button className={`action-btn ${liked ? "liked" : ""}`} onClick={() => toggleLike(video.id)}>
                  <div className="action-icon">❤️</div>
                  <span className="action-count">{formatCount(video.likes + (liked ? 1 : 0))}</span>
                </button>
                <button className="action-btn" onClick={onComments}>
                  <div className="action-icon">💬</div>
                  <span className="action-count">{formatCount(video.comments)}</span>
                </button>
                <button className="action-btn">
                  <div className="action-icon">↗️</div>
                  <span className="action-count">{formatCount(video.shares)}</span>
                </button>
                <button className="action-btn">
                  <div className="action-icon">⋯</div>
                </button>
              </div>
              <div className="video-info">
                <div className="creator-row">
                  <div className="creator-avatar-sm">{user?.avatar}</div>
                  <div className="creator-name">@{user?.username}</div>
                  {user?.verified && <span style={{ fontSize: 14, color: COLORS.blue }}>✓</span>}
                  <button className={`follow-btn-sm ${following ? "following" : ""}`} onClick={() => toggleFollow(user?.id)}>
                    {following ? "Following" : "+ Follow"}
                  </button>
                </div>
                <div className="video-desc">{video.description}</div>
                <div className="video-audio">
                  <div className="audio-disc">🎵</div>
                  <span>{video.audio}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function ExploreScreen() {
  const tags = ["#fyp", "#dance", "#aesthetic", "#travel", "#food", "#fashion", "#music", "#fitness", "#art", "#comedy"];
  return (
    <div className="explore-screen">
      <div style={{ height: 10 }} />
      <div className="search-bar">
        <span style={{ fontSize: 20 }}>🔍</span>
        <input className="search-input" placeholder="Search creators, sounds, hashtags..." />
      </div>
      <div className="section-title">Trending</div>
      <div className="trending-tags">
        {tags.map(t => <div key={t} className="tag">{t}</div>)}
      </div>
      <div className="section-title">For You</div>
      <div className="explore-grid">
        {MOCK_VIDEOS.map(v => (
          <div key={v.id} className="grid-item">
            <div className="grid-item-bg" style={{ background: v.thumbnail, width: "100%", height: "100%" }} />
            <div className="grid-item-overlay" />
            <div className="grid-item-stats">❤️ {formatCount(v.likes)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UploadScreen() {
  const [step, setStep] = useState(0);
  const [caption, setCaption] = useState("");
  return (
    <div className="upload-screen">
      <div style={{ paddingTop: 40, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 8 }}>New Video</div>
        <div style={{ color: COLORS.textMuted, fontSize: 14, marginBottom: 24 }}>Share your moment</div>
      </div>
      {step === 0 ? (
        <div className="upload-zone" onClick={() => setStep(1)}>
          <div className="upload-icon-wrap">📱</div>
          <div className="upload-text">Tap to upload</div>
          <div className="upload-subtext">MP4, MOV up to 4GB{"\n"}Up to 10 minutes</div>
        </div>
      ) : (
        <div style={{ width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ width: "100%", aspectRatio: "9/16", borderRadius: 20, background: "linear-gradient(160deg, #1a0533 0%, #3d0a6e 50%, #8b1a8b 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>✨</div>
          <textarea
            style={{ padding: "14px 18px", borderRadius: 14, background: COLORS.surface, border: `1px solid ${COLORS.border}`, color: COLORS.text, fontSize: 15, fontFamily: "'DM Sans', sans-serif", outline: "none", resize: "none", height: 80 }}
            placeholder="Write a caption..."
            value={caption}
            onChange={e => setCaption(e.target.value)}
          />
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setStep(0)}>Back</button>
            <button className="btn-primary" style={{ flex: 2 }} onClick={() => setStep(0)}>Post 🚀</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileScreen({ user, videos, onLogout }) {
  const [tab, setTab] = useState("videos");
  const userVideos = videos.filter(v => v.userId === user.id || user.id === 99 ? videos.slice(0, 3) : []);
  const displayVideos = user.id === 99 ? videos.slice(0, 3) : videos.filter(v => v.userId === user.id);
  return (
    <div className="profile-screen">
      <div className="profile-header-bg">
        <div className="profile-header-overlay" />
      </div>
      <div style={{ position: "relative" }}>
        <div style={{ position: "relative", display: "inline-block", display: "flex", justifyContent: "center" }}>
          <div className="profile-avatar" style={{ position: "relative" }}>
            {user.avatar}
            {user.verified && <div className="verified-badge">✓</div>}
          </div>
        </div>
        <div className="profile-info">
          <div className="profile-name">{user.displayName}</div>
          <div className="profile-username">@{user.username}</div>
          <div className="profile-bio">{user.bio}</div>
          <div className="stats-row">
            <div className="stat-item"><span className="stat-value">{user.followers}</span><span className="stat-label">Followers</span></div>
            <div className="stat-item"><span className="stat-value">{user.following}</span><span className="stat-label">Following</span></div>
            <div className="stat-item"><span className="stat-value">{formatCount(videos.reduce((a, v) => a + v.likes, 0))}</span><span className="stat-label">Likes</span></div>
          </div>
          <div className="profile-actions">
            <button className="btn-primary">Edit Profile</button>
            <button className="btn-secondary">Share</button>
            <button className="btn-secondary" onClick={onLogout} style={{ padding: "11px 14px" }}>⎋</button>
          </div>
        </div>
        <div className="profile-tabs">
          {["videos", "liked", "saved"].map(t => (
            <div key={t} className={`profile-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t === "videos" ? "📱" : t === "liked" ? "❤️" : "🔖"} {t.charAt(0).toUpperCase() + t.slice(1)}
            </div>
          ))}
        </div>
        <div className="profile-grid">
          {displayVideos.map(v => (
            <div key={v.id} className="profile-video-thumb" style={{ background: v.thumbnail }}>
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)" }} />
              <div className="profile-video-likes">❤️ {formatCount(v.likes)}</div>
            </div>
          ))}
        </div>
        <div style={{ height: 80 }} />
      </div>
    </div>
  );
}

function CommentsSheet({ comments, onClose, commentText, setCommentText }) {
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 499 }} onClick={onClose} />
      <div className="comments-sheet">
        <div className="sheet-handle" />
        <div className="sheet-title">Comments · {comments.length}</div>
        <div className="comments-list">
          {comments.map(c => (
            <div key={c.id} className="comment-item">
              <div className="comment-avatar">{c.user.avatar}</div>
              <div className="comment-body">
                <div className="comment-user">{c.user.displayName}</div>
                <div className="comment-text">{c.text}</div>
                <div className="comment-meta">
                  <span>{c.time}</span>
                  <span>❤️ {formatCount(c.likes)}</span>
                  <span>Reply</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="comment-input-row">
          <input className="comment-input" placeholder="Add a comment..." value={commentText} onChange={e => setCommentText(e.target.value)} />
          <button className="send-btn">➤</button>
        </div>
      </div>
    </>
  );
}

function BottomNav({ activeTab, setActiveTab }) {
  return (
    <div className="bottom-nav">
      {NAV_ITEMS.map(item => (
        <button
          key={item.id}
          className={`nav-item ${activeTab === item.id ? "active" : ""} ${item.id === "upload" ? "upload-nav" : ""}`}
          onClick={() => setActiveTab(item.id)}
        >
          {item.icon(activeTab === item.id)}
          {item.label && <span className="nav-label">{item.label}</span>}
        </button>
      ))}
    </div>
  );
}
