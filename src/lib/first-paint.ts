/**
 * Runs while the page is parsed, before anything is drawn. The server doesn't know the visitor's
 * language, or that they have been here before; this tells the intro both (see "Intro" in globals.css):
 * data-hello is the language, data-no-intro leaves it out. The same rules as resolveLang in i18n.ts and
 * the check in OS.tsx.
 */
export const firstPaintScript = `(function(){var d=document.documentElement,s={},l;try{s=(JSON.parse(localStorage.getItem("gilang-os-settings"))||{}).state||{}}catch(e){}
l=s.language;if(l!=="en"&&l!=="id"){l="en";var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var c=String(n[i]).toLowerCase();if(/^(id|in)/.test(c)){l="id";break}if(/^en/.test(c))break}}
d.dataset.hello=l;if(s.welcomed&&!s.introEveryVisit||/[?&]app=/.test(location.search))d.dataset.noIntro=""})()`;
