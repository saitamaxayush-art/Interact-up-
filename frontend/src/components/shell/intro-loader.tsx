import { Logo } from "@/components/art/stickers";

/**
 * First-visit opening night: a spotlight finds the logo on a closed velvet curtain, the curtain
 * parts, and the page takes the stage piece by piece (anything marked .intro-rise, plus headlines).
 * Pure CSS on transform and opacity, so it stays smooth while the page is still loading. A tap,
 * key or scroll hurries it along. An inline script adds .no-intro on repeat visits in a session.
 */
export function IntroLoader() {
  return (
    <div aria-hidden className="intro-loader">
      <div className="intro-curtain intro-left">
        <div className="intro-cloth" />
      </div>
      <div className="intro-curtain intro-right">
        <div className="intro-cloth" />
      </div>
      <div className="intro-spot" />
      <div className="intro-centre">
        <div className="intro-logo">
          <Logo className="w-[min(66vw,380px)]" bg="#ffc531" fg="#3d0610" />
        </div>
        <p className="intro-line hand text-2xl sm:text-3xl">The stage is yours.</p>
        <div className="intro-track">
          <div className="intro-fill" />
        </div>
      </div>
      <div className="intro-valance" />
      <style>{`
        .intro-loader{position:fixed;inset:0;z-index:150;overflow:hidden;pointer-events:none;color:#fff5da;
          animation:intro-gone 1ms linear 3.75s forwards}
        .intro-curtain{position:absolute;top:0;bottom:0;width:50.5%;will-change:transform}
        .intro-left{left:0;transform-origin:0 0;animation:intro-open-left 1.55s cubic-bezier(.7,0,.2,1) 2.15s forwards}
        .intro-right{right:0;transform-origin:100% 0;animation:intro-open-right 1.55s cubic-bezier(.7,0,.2,1) 2.15s forwards}
        .intro-cloth{position:absolute;inset:0;
          background:
            linear-gradient(180deg,rgba(20,2,6,.55),rgba(20,2,6,0) 30%,rgba(20,2,6,0) 72%,rgba(20,2,6,.6)),
            repeating-linear-gradient(90deg,#4a0710 0,#8e121d 3.2vmax,#b51d27 4.4vmax,#7c0e19 6.2vmax,#4a0710 8vmax)}
        .intro-left .intro-cloth{box-shadow:12px 0 40px rgba(0,0,0,.45);border-right:3px solid #ffc531}
        .intro-right .intro-cloth{box-shadow:-12px 0 40px rgba(0,0,0,.45);border-left:3px solid #ffc531}
        .intro-valance{position:absolute;left:0;right:0;top:0;height:clamp(44px,9vh,90px);
          background:repeating-linear-gradient(90deg,#3a050c 0,#7c0e19 40px,#3a050c 80px);
          -webkit-mask:linear-gradient(#000 0 0) top/100% calc(100% - 23px) no-repeat,radial-gradient(40px 24px at 50% 0,#000 98%,transparent) bottom/80px 24px repeat-x;
          mask:linear-gradient(#000 0 0) top/100% calc(100% - 23px) no-repeat,radial-gradient(40px 24px at 50% 0,#000 98%,transparent) bottom/80px 24px repeat-x;
          animation:intro-valance 1.1s cubic-bezier(.7,0,.2,1) 2.45s forwards}
        .intro-spot{position:absolute;inset:0;
          background:radial-gradient(ellipse 46vmax 40vmax at 50% 48%,rgba(255,232,160,.42),rgba(255,197,49,.12) 48%,rgba(12,1,4,.55) 100%);
          animation:intro-light 1.1s cubic-bezier(.4,0,.2,1) backwards,intro-fade .7s ease 2.15s forwards}
        .intro-centre{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;
          animation:intro-leave .6s cubic-bezier(.6,0,.4,1) 1.95s forwards}
        .intro-logo{filter:drop-shadow(0 18px 24px rgba(0,0,0,.45));animation:intro-arrive 1.2s cubic-bezier(.16,1,.3,1) .2s both}
        .intro-line{animation:intro-arrive .9s cubic-bezier(.16,1,.3,1) .6s both}
        .intro-track{width:min(40vw,200px);height:3px;border-radius:3px;overflow:hidden;background:rgba(255,245,218,.18);animation:intro-light .5s ease .5s both}
        .intro-fill{height:100%;background:#ffc531;transform-origin:0 50%;animation:intro-fill 1.35s cubic-bezier(.65,0,.35,1) .6s both}
        @keyframes intro-light{from{opacity:0}}
        @keyframes intro-fade{to{opacity:0}}
        @keyframes intro-arrive{from{opacity:0;transform:translateY(26px) scale(.94)}to{opacity:1;transform:none}}
        @keyframes intro-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes intro-leave{to{opacity:0;transform:translateY(-34px) scale(.97)}}
        @keyframes intro-open-left{to{transform:translateX(-102%) scaleX(.55)}}
        @keyframes intro-open-right{to{transform:translateX(102%) scaleX(.55)}}
        @keyframes intro-valance{to{transform:translateY(-110%)}}
        @keyframes intro-gone{to{visibility:hidden}}

        /* The page itself arrives as the curtain parts. translate and scale leave transform free. */
        html:not(.no-intro) .intro-rise{animation:intro-rise 1.15s cubic-bezier(.16,1,.3,1) calc(2.45s + var(--d,0s)) backwards}
        @keyframes intro-rise{from{opacity:0;translate:0 44px;scale:.965}}

        .no-intro .intro-loader{display:none}
        @media (prefers-reduced-motion: reduce){.intro-loader{display:none}html:not(.no-intro) .intro-rise{animation:none}}
      `}</style>
    </div>
  );
}

// Runs before first paint. Decides whether to play the opening, lets any input speed it up, and
// retires it once finished so later page changes do not replay the entrances.
export const introScript = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('iu-intro')){d.classList.add('no-intro');return}sessionStorage.setItem('iu-intro','1')}catch(e){d.classList.add('no-intro');return}
var inputs=['pointerdown','keydown','wheel','touchstart'];
function hurry(){if(!document.getAnimations)return;document.getAnimations().forEach(function(a){if(/^intro-/.test(a.animationName||''))a.updatePlaybackRate(3)})}
inputs.forEach(function(n){addEventListener(n,hurry,{passive:true})});
function done(e){if(e.animationName!=='intro-gone')return;document.removeEventListener('animationend',done);inputs.forEach(function(n){removeEventListener(n,hurry)});setTimeout(function(){d.classList.add('no-intro')},2500)}
document.addEventListener('animationend',done)})()`;
