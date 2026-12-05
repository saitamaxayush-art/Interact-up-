/**
 * First-visit opening: "InteractUp" pops up letter by letter on the home page's own colour, then
 * the letters lift away and the screen dissolves into the hero as its pieces rise into place
 * (anything marked .intro-rise, plus headlines). Pure CSS on transform and opacity, so it stays
 * smooth. It waits on a plain yellow screen until the page has loaded and the browser has stopped
 * stalling (React has started, see intro-gate), so every letter gets its own moment. A tap, key or scroll hurries it along. An inline
 * script adds .no-intro on repeat visits in a session.
 */

const NAME = "InteractUp";

/** Same jitter as the headline, kept local so this server component pulls in no client code. */
function jitter(i: number, seed = 1) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

export function IntroLoader() {
  return (
    <div aria-hidden className="intro-loader">
      <p className="intro-name display">
        {NAME.split("").map((ch, i) => (
          <span key={i} className="intro-letter" style={{ "--i": i, "--r": `${r2((jitter(i, 7) - 0.5) * 18)}deg` } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </p>
      <i className="intro-cue" />
      <style>{`
        .intro-loader{position:fixed;inset:0;z-index:150;display:flex;align-items:center;justify-content:center;pointer-events:none;
          background:#ffc531;animation:intro-fade .55s cubic-bezier(.4,0,.2,1) 2s forwards,intro-gone 1ms linear 2.6s forwards}
        .intro-cue{position:absolute;animation:intro-cue 1ms linear 2.1s both}
        .intro-name{margin:0;font-size:clamp(3.4rem,15vw,11rem);line-height:1;color:#3d0610;white-space:nowrap}
        .intro-letter{display:inline-block;will-change:transform,opacity;
          animation:intro-pop .6s cubic-bezier(.22,1.45,.36,1) calc(.1s + var(--i) * .075s) both,
                    intro-out .5s cubic-bezier(.55,0,.75,.25) calc(1.7s + var(--i) * .03s) forwards}
        @keyframes intro-pop{from{opacity:0;transform:translateY(.6em) scale(.4) rotate(var(--r))}55%{opacity:1}to{opacity:1;transform:none}}
        @keyframes intro-out{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-.5em) scale(1.08) rotate(calc(var(--r) * -.5))}}
        @keyframes intro-fade{to{opacity:0}}
        @keyframes intro-cue{to{opacity:1}}
        @keyframes intro-gone{to{visibility:hidden}}

        /* The hero rises in as the name clears. translate and scale leave transform free. */
        html:not(.no-intro) .intro-rise{animation:intro-rise 1.1s cubic-bezier(.16,1,.3,1) calc(2.05s + var(--d,0s)) backwards}
        @keyframes intro-rise{from{opacity:0;translate:0 40px;scale:.97}}

        /* Held on the first frame until the script says the page is calm enough to play smoothly. */
        .intro-wait .intro-loader,.intro-wait .intro-loader *,.intro-wait .intro-rise{animation-play-state:paused}
        .no-intro .intro-loader{display:none}
        @media (prefers-reduced-motion: reduce){.intro-loader{display:none}html:not(.no-intro) .intro-rise{animation:none}}
      `}</style>
    </div>
  );
}

// Runs before first paint. Decides whether to play the opening, lets any input speed it up, and
// retires it once finished so later page changes do not replay the entrances.
export const introScript = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('iu-intro')){d.classList.add('no-intro');return}sessionStorage.setItem('iu-intro','1')}catch(e){d.classList.add('no-intro');return}
d.classList.add('intro-wait');var t0=performance.now();
function go(){if(go.on)return;go.on=1;d.classList.remove('intro-wait')}
function settle(){if(settle.on)return;settle.on=1;var last=performance.now(),calm=0;function f(n){calm=n-last<24?calm+1:0;last=n;if(calm>=8||n-t0>3200)go();else requestAnimationFrame(f)}requestAnimationFrame(f)}
function loaded(){if(window.__iuReady)settle();else addEventListener('iu:ready',settle)}
if(document.readyState==='complete')loaded();else addEventListener('load',loaded);setTimeout(go,3600);
var inputs=['pointerdown','keydown','wheel','touchstart'];
function hurry(){go();if(!document.getAnimations)return;document.getAnimations().forEach(function(a){if(/^intro-/.test(a.animationName||''))a.updatePlaybackRate(3)})}
inputs.forEach(function(n){addEventListener(n,hurry,{passive:true})});
function done(e){if(e.animationName!=='intro-gone')return;document.removeEventListener('animationend',done);inputs.forEach(function(n){removeEventListener(n,hurry)});setTimeout(function(){d.classList.add('no-intro')},2500)}
document.addEventListener('animationend',done)})()`;
