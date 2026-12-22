/**
 * Runs while the page is parsed, before anything is drawn. The server doesn't know who has been here
 * before: data-no-intro leaves the intro out for them (see "Intro" in globals.css). The same check as in OS.tsx.
 */
export const firstPaintScript = `(function(){var s={};try{s=(JSON.parse(localStorage.getItem("gilang-os-settings"))||{}).state||{}}catch(e){}
if(s.introduced&&!s.introEveryVisit||/[?&]app=/.test(location.search))document.documentElement.dataset.noIntro=""})()`;
