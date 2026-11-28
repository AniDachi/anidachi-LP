"use client";

import { useEffect } from "react";

type Grain = {
  age: number;
  life: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  sway: number;
  phase: number;
  radius: number;
  alpha: number;
};

export function InviteTicketDust() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>("main#main-content");
    const ticket = page?.querySelector<HTMLElement>('article[aria-label="Room invitation"]');
    const face = ticket?.querySelector("header");
    const surface = face?.parentElement;
    if (!page || !ticket || !face || !surface) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    page.prepend(canvas);

    // Four zero-size markers locate the paper in screen space even as it tilts or flips.
    const markers = [[0,0], [100,0], [100,100], [0,100]].map(([left, top]) => {
      const marker = document.createElement("span");
      marker.setAttribute("aria-hidden", "true");
      marker.style.cssText = `position:absolute;width:0;height:0;pointer-events:none;left:${left}%;top:${top}%`;
      surface.append(marker);
      return marker;
    });

    function emit(): Grain {
      const corners = markers.map(marker => marker.getBoundingClientRect());
      const bounds = canvas.getBoundingClientRect();
      const w = surface!.offsetWidth, h = surface!.offsetHeight;
      const edge = Math.random() * (w + h) < w
        ? (Math.random() < .54 ? 0 : 2)
        : (Math.random() < .5 ? 1 : 3);
      const a = corners[edge], b = corners[(edge + 1) % 4];
      const horizontal = edge % 2 === 0;
      const length = horizontal ? w : h;
      // The straight rim starts after each die-cut corner.
      const inset = Math.min(50, length / 4);
      let t = (inset + Math.random() * (length - inset * 2)) / length;
      if (horizontal && face!.offsetWidth < w - 2) {
        const seam = edge === 0 ? face!.offsetWidth / w : 1 - face!.offsetWidth / w;
        if (Math.abs(t - seam) * w < 18) t += (t < seam ? -1 : 1) * 18 / w;
      }
      const dx = b.x - a.x, dy = b.y - a.y;
      const norm = Math.hypot(dx,dy) || 1;
      const handedness = (corners[1].x-corners[0].x)*(corners[3].y-corners[0].y)
        - (corners[1].y-corners[0].y)*(corners[3].x-corners[0].x) >= 0 ? 1 : -1;
      const speed = 5 + Math.random() * 10;
      return {
        x: a.x + t*dx - bounds.x, y: a.y + t*dy - bounds.y,
        vx: handedness * dy/norm * speed, vy: -handedness * dx/norm * speed,
        age: 0, life: 3.4 + Math.random()*4.8,
        sway: (Math.random()-.5)*14, phase: Math.random()*Math.PI*2,
        radius: .65 + Math.random()**2*1.9, alpha: .42 + Math.random()*.48,
      };
    }

    const grains: Grain[] = [];
    let width = 1, height = 1, frame = 0, last = 0;
    function draw(dt: number) {
      ctx!.clearRect(0, 0, width, height);
      for (let i = 0; i < grains.length; i++) {
        let g = grains[i];
        g.age += dt;
        if (g.age >= g.life) g = grains[i] = emit();
        const u = g.age / g.life;
        const x = g.x + g.vx*g.age + g.sway*u*Math.sin(g.phase+u*2.8);
        const y = g.y + g.vy*g.age - 14*u*u;
        const alpha = g.alpha * Math.min(1, u/.055) * (1-u**1.5);
        const r = g.radius*(1.55 + u*.6);
        const halo = ctx!.createRadialGradient(x,y,0,x,y,r);
        halo.addColorStop(0,`rgba(255,219,163,${alpha})`);
        halo.addColorStop(.4,`rgba(255,182,100,${alpha*.68})`);
        halo.addColorStop(1,"rgba(255,156,75,0)");
        ctx!.fillStyle=halo;
        ctx!.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    function resize() {
      width = canvas.clientWidth; height = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio,2);
      canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
      ctx!.setTransform(dpr,0,0,dpr,0,0);
      const count = Math.min(116,Math.max(38,Math.round((surface!.offsetWidth+surface!.offsetHeight)/15)));
      grains.length=0;
      for(let i=0;i<count;i++) {
        const grain=emit();
        grain.age=Math.random()*grain.life;
        grains.push(grain);
      }
      draw(0);
    }

    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    function tick(now:number) {
      if(now-last >= 33) { draw(Math.min((now-last)/1000,.1)); last=now; }
      frame=requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(frame);
      last=performance.now();
      if(!document.hidden && !reduced.matches) frame=requestAnimationFrame(tick);
    }
    const observer=new ResizeObserver(resize);
    observer.observe(page); observer.observe(surface); resize(); resume();
    document.addEventListener("visibilitychange",resume);
    reduced.addEventListener("change",resume);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); canvas.remove();
      markers.forEach(marker=>marker.remove());
      document.removeEventListener("visibilitychange",resume);
      reduced.removeEventListener("change",resume);
    };
  }, []);
  return null;
}
