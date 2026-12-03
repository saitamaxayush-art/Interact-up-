import { Logo } from "@/components/art/stickers";

/**
 * First-visit intro, pure CSS so it never blocks the page if JavaScript is slow.
 * An inline script in the root layout adds .no-intro on repeat visits in the same session.
 */
export function IntroLoader() {
  return (
    <div aria-hidden className="intro-loader">
      <div className="intro-logo">
        <Logo className="w-[min(60vw,340px)]" bg="#3d0610" fg="#ffc531" />
      </div>
      <style>{`
        .intro-loader{position:fixed;inset:0;z-index:150;background:#ffc531;display:grid;place-items:center;pointer-events:none;
          animation:intro-lift .8s cubic-bezier(.76,0,.24,1) 1.05s forwards;clip-path:ellipse(150% 150% at 50% 0%)}
        .intro-logo{animation:intro-pop .7s cubic-bezier(.34,1.56,.64,1) .1s both}
        @keyframes intro-pop{from{transform:scale(.3) rotate(-25deg);opacity:0}to{transform:none;opacity:1}}
        @keyframes intro-lift{to{clip-path:ellipse(150% 0% at 50% 0%);visibility:hidden}}
        .no-intro .intro-loader{display:none}
        @media (prefers-reduced-motion: reduce){.intro-loader{display:none}}
      `}</style>
    </div>
  );
}

export const introScript = `try{if(sessionStorage.getItem('iu-intro')){document.documentElement.classList.add('no-intro')}else{sessionStorage.setItem('iu-intro','1')}}catch(e){document.documentElement.classList.add('no-intro')}`;
