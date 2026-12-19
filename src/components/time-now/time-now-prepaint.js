/**
 * Pre-hydration paint for TimeNowHero (server-only usage via TimeNowHeroPrepaint).
 *
 * The hero sits in the static shell, so the server cannot know the visitor's
 * second. This inline script runs while the HTML is parsed (before React
 * loads) and writes the real time, 12-hour reading, offset and both dates into
 * the hero's placeholder nodes, so the first paint and the LCP element are
 * already correct. React takes over on mount; the touched nodes use
 * suppressHydrationWarning.
 *
 * It takes the RAW IANA zone and applies the Morocco tzdata correction itself
 * (mirrors effectiveTimeZone in src/lib/tz-overrides.js): the server's ICU and
 * the browser's ICU can disagree, so the decision must be made in the browser.
 */
export const TIME_NOW_HERO_ID = 'tn-hero';

export function prepaintScript(rootId, tz) {
  return `(function(){try{var r=document.getElementById(${JSON.stringify(rootId)});if(!r)return;var z=${JSON.stringify(tz || null)}||undefined;`
    + "if(z==='Africa/Casablanca'||z==='Africa/El_Aaiun'){var l=(new Intl.DateTimeFormat('en',{timeZone:z,timeZoneName:'shortOffset'}).formatToParts(new Date(Date.UTC(2027,0,15,12))).filter(function(p){return p.type==='timeZoneName'})[0]||{}).value;if(l!=='GMT'&&l!=='GMT+0'&&l!=='UTC')z='Etc/GMT'}"
    + "var n=new Date(),v={};new Intl.DateTimeFormat('en',{timeZone:z,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(n).forEach(function(p){v[p.type]=p.value});"
    + "var P=function(x){return(x<10?'0':'')+x},h=+v.hour%24,m=+v.minute,d={h:P(h),m:P(m),s:P(+v.second)};"
    + "r.querySelectorAll('[data-tn-u]').forEach(function(e){e.textContent=d[e.getAttribute('data-tn-u')].charAt(+e.getAttribute('data-tn-i'))});"
    + "var f=function(k,t){r.querySelectorAll('[data-tn=\"'+k+'\"]').forEach(function(e){e.textContent=t})},o={timeZone:z,weekday:'long',year:'numeric',month:'long',day:'numeric'};"
    + "var off=(new Intl.DateTimeFormat('en',{timeZone:z,timeZoneName:'shortOffset'}).formatToParts(n).filter(function(p){return p.type==='timeZoneName'})[0]||{}).value||'';"
    + "f('c12',(h%12||12)+':'+P(m));f('per',h<12?'صباحاً':'مساءً');f('off',off==='GMT'?'GMT+0':off);"
    + "f('greg',new Intl.DateTimeFormat('ar-u-nu-latn',o).format(n));f('hijri',new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',o).format(n));"
    + "}catch(e){}})()";
}
