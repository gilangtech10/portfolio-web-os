/**
 * Runs while the page is parsed, before anything is drawn, on every page.
 *
 * The theme: the plain pages (/journal, /work…) look like the desktop, also when the Browser app shows them.
 * SiteTheme.tsx and OS.tsx keep it up to date from there.
 *
 * The intro: the server doesn't know who switched it off, or came for one app: data-no-intro leaves it out for
 * them (see "Intro" in globals.css). The same check as in OS.tsx. Settings from before version 6 don't count:
 * the intro was off in them for everyone.
 */
export const firstPaintScript = `(function(){var p={};try{p=JSON.parse(localStorage.getItem("gilang-os-settings"))||{}}catch(e){}
var d=document.documentElement,s=p.state||{},t=s.theme||"light";
d.dataset.theme=t==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;
if(p.version>=6&&s.introEveryVisit===false||/[?&]app=/.test(location.search))d.dataset.noIntro=""})()`;
