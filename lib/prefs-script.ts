// Shared by the server layout (inline script) and the client store in lib/prefs.ts.
export const KEY = "aira-prefs-2";

/** Runs before paint. Reduced motion is the default when the system asks for it. */
export const prefsScript = `(function(){var d=document.documentElement,p={};try{p=JSON.parse(localStorage.getItem("${KEY}")||"{}")}catch(e){}
var m=p.motion===undefined?!matchMedia("(prefers-reduced-motion: reduce)").matches:p.motion;
d.dataset.motion=m?"on":"off";d.dataset.sound=p.sound===false?"off":"on";d.dataset.ping=p.ping===false?"off":"on";d.classList.add("js");
try{if(m&&location.pathname==="/"&&!sessionStorage.getItem("booted")){d.classList.add("boot");sessionStorage.setItem("booted","1")}}catch(e){}})()`;
