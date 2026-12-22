/**
 * Runs while the page is parsed, before anything is drawn. The server doesn't know who switched the intro
 * off, or came for one app: data-no-intro leaves it out for them (see "Intro" in globals.css). The same check
 * as in OS.tsx. Settings from before version 6 don't count: the intro was off in them for everyone.
 */
export const firstPaintScript = `(function(){var p={};try{p=JSON.parse(localStorage.getItem("gilang-os-settings"))||{}}catch(e){}
if(p.version>=6&&p.state&&p.state.introEveryVisit===false||/[?&]app=/.test(location.search))document.documentElement.dataset.noIntro=""})()`;
