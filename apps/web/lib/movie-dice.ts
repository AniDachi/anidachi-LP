/**
 * Two rounded 3D dice, drawn pixel by pixel with orthographic rays (no WebGL, no library).
 * Ported from the owner's reference design for the movie picker (ANI-112). Loaded on the first
 * roll only; until then the page shows /tools/die-*.webp, rendered from START_POSES.
 * In model space each die is two units across. +Y is up, +Z faces the viewer.
 */
type Mat = number[];
type Pose = [number, number, number];
const PI = Math.PI, {abs, max, min, sqrt, cos, sin} = Math;
const clamp = (t: number) => max(0, min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a)*t;
const rx = (a: number): Mat => [1,0,0, 0,cos(a),-sin(a), 0,sin(a),cos(a)];
const ry = (a: number): Mat => [cos(a),0,sin(a), 0,1,0, -sin(a),0,cos(a)];
const rz = (a: number): Mat => [cos(a),-sin(a),0, sin(a),cos(a),0, 0,0,1];
const mul = (a: Mat, b: Mat): Mat => a.map((_,k) => {
  const i = k - k%3, j = k%3;
  return a[i]*b[j]+a[i+1]*b[j+3]+a[i+2]*b[j+6];
});
const eye = rx(.495);
const tops: [number, number][] = [[0,0], [0,0], [1,0], [0,1], [0,-1], [-1,0], [2,0]];
function pose(top: number, angle: number, quarter = 0): Pose {
  return [tops[top][0]*PI/2, angle+quarter*PI/2, tops[top][1]*PI/2];
}
function rotation([x,y,z]: Pose): Mat { return mul(ry(y), mul(rx(x), rz(z))); }

function pitDistance(n: number, u: number, v: number): number {
  const a = abs(u), b = abs(v);
  const corners = (a-.49)**2 + (b-.49)**2;
  const center = u*u+v*v;
  if (n === 1) return center;
  if (n === 4) return corners;
  if (n === 5) return min(corners,center);
  if (n === 6) return (a-.46)**2 + min(b*b,(b-.52)**2);
  const diagonal = (u*v >= 0) ? corners : (min(a,b)+.49)**2 + (max(a,b)-.49)**2;
  return n === 3 ? min(diagonal,center) : diagonal;
}
// Intersect each pixel with the box first. Only the rounded border requires
// extra steps. The distance to the inner box also gives the surface normal.
/** Draws one die into an RGBA buffer of size x size. `face` is the logo on the single-pip side. */
export function renderDie(pixels: Uint8ClampedArray, size: number, red: boolean, mat: Mat, texture: Uint8ClampedArray | null) {
  pixels.fill(0);
  const [ax,ay,az,bx,by,bz,cx,cy,cz] = mat;
  const ix = 1/(cx || 1e-8), iy = 1/(cy || 1e-8), iz = 1/(cz || 1e-8);
  const maxX = cx<0 ? -1 : 1, maxY = cy<0 ? -1 : 1, maxZ = cz<0 ? -1 : 1;
  const edge = .252, inner = 1 - edge, step = 3.48/size;
  const faceX = cx > 0 ? 3 : 4, faceY = cy > 0 ? 1 : 6, faceZ = cz > 0 ? 5 : 2;
  const xmax = (abs(ax)+abs(ay)+abs(az))*inner+edge;
  const ymax = (abs(bx)+abs(by)+abs(bz))*inner+edge;
  const startX = max(0,Math.floor(size*.5-xmax/step));
  const startY = max(0,Math.floor(size*.5-ymax/step));
  for (let j=startY; j<size-startY; j++) {
    const sy = (size*.5-j-.5)*step;
    for (let k=startX; k<size-startX; k++) {
      const sx = (k+.5-size*.5)*step;
      const ox = ax*sx+bx*sy, oy = ay*sx+by*sy, oz = az*sx+bz*sy;
      let t = min((maxX-ox)*ix, (maxY-oy)*iy, (maxZ-oz)*iz);
      let x=ox+cx*t, y=oy+cy*t, z=oz+cz*t;
      if (abs(x)>1.00001 || abs(y)>1.00001 || abs(z)>1.00001) continue;
      let nx=0,ny=0,nz=0,surface=false;
      for (let q=0; q<6; q++) {
        nx=x-max(-inner,min(inner,x));
        ny=y-max(-inner,min(inner,y));
        nz=z-max(-inner,min(inner,z));
        const d=sqrt(nx*nx+ny*ny+nz*nz);
        const slope=nx*cx+ny*cy+nz*cz;
        if (slope<=0) break;
        if (d-edge<.00035) {
          nx/=d; ny/=d; nz/=d; surface=true;
          break;
        }
        t -= (d-edge)*d/slope;
        x=ox+cx*t; y=oy+cy*t; z=oz+cz*t;
      }
      if (!surface) continue;
      const X=ax*nx+ay*ny+az*nz, Y=bx*nx+by*ny+bz*nz, Z=cx*nx+cy*ny+cz*nz;
      const key = max(0,-.50*X+.761*Y+.41*Z);
      const bounce = max(0,-Y*.84+X*.36+.29*Z);
      const fade = clamp(.51+.29*sy-.17*sx);
      const fresnel = (1-Z)**3;
      const gloss = max(0,-.36*X+.46*Y+.81*Z);
      const shine = min(1,gloss)**38;
      const strip = max(0,.67*X+.645*Y+.367*Z)**60;
      const edgeLight = min(1,max(0,-.88*X+.37*Y+.285*Z))**52;
      // Reflections from two long softboxes, a rim light and a warm bounce.
      const rx=2*X*Z, ry=2*Y*Z;
      const streak = clamp(1-abs(ry-.855+rx*.17)*9)*clamp(1-abs(rx+.23)*1.37);
      const glow = clamp(1-abs(rx-.88)*12)*clamp(1-abs(ry-.25)*1.42);
      const spec = 172*shine + 158*strip + 127*edgeLight + 80*fresnel + 61*streak + 83*glow;
      const rim = clamp(1-Z)*clamp(.54+.64*sy);
      const soften = clamp(.5+.35*sy-.18*sx);
      let r: number,g: number,b: number;
      if (red) {
        r=181+65*key+54*fade+27*bounce+spec+49*rim+13*soften;
        g=21+60*key+51*fade+3*bounce+spec+48*rim+30*soften;
        b=8+7*key+13*fade+spec*.91+41*rim;
      } else {
        r=224+36*key+28*fade+15*bounce+spec;
        g=167+53*key+46*fade+16*soften+spec;
        b=131+64*key+41*fade+16*soften+spec;
      }
      // A narrow bright lower lip and a shaded upper edge model recessed pips.
      if (max(abs(nx),abs(ny),abs(nz))>.9999) {
        let n: number,u: number,v: number,uu: number,vv: number;
        if (abs(nx)>.99) { n=faceX; u=z; v=y; uu=az; vv=bz; }
        else if (abs(ny)>.99) { n=faceY; u=x; v=z; uu=ax; vv=bx; }
        else { n=faceZ; u=x; v=y; uu=ax; vv=bx; }
        const distance=pitDistance(n,u,v);
        const radius=n===1 ? .247 : (n===6 ? .166 : .18);
        if (red && n===1 && texture && abs(u)<.743 && abs(v-.083)<.738) {
          const texel=4*(Math.floor(((v-.083)/.817+1)*128)*256+Math.floor((u/.817+1)*128));
          const R=texture[texel], G=texture[texel+1];
          const alpha=texture[texel+3]/255*clamp((127-(R-G))/117);
          const white=clamp((G-54)/170);
          r=mix(r,35+218*white,alpha);
          g=mix(g,28+216*white+white*fade*11,alpha);
          b=mix(b,39+192*white+white*fade*16,alpha);
        } else
        if (distance < (radius+.034)**2) {
          const d=sqrt(distance)/radius;
          const du = abs(u)<.245 && (n===1||n===3||n===5) && abs(v)<.245 ? u : u-Math.sign(u)*(n===6?.46:.49);
          const dv = abs(v)<.26 && n===6 ? v : abs(v)<.245 && abs(u)<.245 && (n%2) ? v : v-Math.sign(v)*(n===6?.52:.49);
          const va = ny*ny>.99 ? az : ay;
          const vb = ny*ny>.99 ? bz : by;
          const gradient=clamp(.5 + ((uu*du+va*dv)*.5-(vv*du+vb*dv)*.86)*.52/radius);
          const rim=clamp(1-abs(d-1.02)*8);
          const ink=clamp((1-d)*14);
          const high=red ? 58 : 19;
          const shade = (gradient*2-1)*rim*101;
          const recess = gradient*(.6+.4*d)*high;
          const bright = red ? 210+key*17+recess : 33+recess;
          r=mix(r+shade,bright,ink);
          g=mix(g+shade,red?bright-9:14+recess,ink);
          b=mix(b+shade,red?bright-26:24+recess,ink);
        }
      }
      const p=4*(j*size+k);
      pixels[p]=r; pixels[p+1]=g; pixels[p+2]=b; pixels[p+3]=255;
    }
  }
}

export const START_POSES: Pose[] = [pose(3,.53), pose(2,-.42)];
/** Total length of one roll in milliseconds. */
export const ROLL_MS = 840;

/** Where a die is at one moment: its matrix, and how far it is lifted and shifted. */
export function dieView(index: number, angles: Pose, jump = 0) {
  const model = rotation(angles);
  const side = index ? 1 : -1;
  const elevation = jump + (abs(model[3])+abs(model[4])+abs(model[5])-1)*.085;
  const twist = side*((index ? -.457 : -.281)+elevation*.54);
  return { matrix: mul(rz(twist), mul(eye, model)), elevation };
}

export type DiceStage = { canvas: HTMLCanvasElement; shadow: HTMLElement };

async function loadTexture(src: string): Promise<Uint8ClampedArray | null> {
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, 256, 256);
    return context.getImageData(0, 0, 256, 256).data;
  } catch {
    return null;
  }
}

/** Returns null when the browser has no 2D canvas; the still images then stay in place. */
export async function createDice(stages: DiceStage[], logoSrc: string) {
  const contexts = stages.map(({ canvas }) => canvas.getContext("2d"));
  if (contexts.some((context) => !context)) return null;
  const texture = await loadTexture(logoSrc);
  const buffers = stages.map(() => new Map<number, ImageData>());
  let poses = START_POSES;
  let frame = 0;

  function draw(i: number, angles: Pose, jump: number, drift: number, moving: boolean) {
    const { canvas, shadow } = stages[i];
    const context = contexts[i]!;
    const { matrix, elevation } = dieView(i, angles, jump);
    shadow.style.transform = `translateX(${drift*100}%) scale(${1+elevation*1.25})`;
    shadow.style.opacity = String(max(.12, 1-elevation*2.9));
    canvas.style.transform = `translate(${drift*100}%, ${-elevation*95}%) scale(${1+elevation*.34})`;
    const small = window.innerWidth < 650;
    const size = moving ? (small ? 142 : 192) : (small ? 366 : 578);
    if (canvas.width !== size) canvas.width = canvas.height = size;
    let image = buffers[i].get(size);
    if (!image) buffers[i].set(size, image = context.createImageData(size, size));
    renderDie(image.data, size, i === 1, matrix, texture);
    context.putImageData(image, 0, 0);
  }

  function settle() {
    window.cancelAnimationFrame(frame);
    poses.forEach((p, i) => draw(i, p, 0, 0, false));
  }

  /** A first bounce, then two lower hops. The spin slows at each impact. */
  function roll(values: readonly [number, number]) {
    window.cancelAnimationFrame(frame);
    const old = poses;
    poses = values.map((n, i) => pose(n, (i ? -1 : 1)*(.4+Math.random()*.42), Math.floor(Math.random()*4)));
    const start = performance.now();
    const direction = Math.random() < .5 ? -1 : 1;
    const delta = poses.map((next, i) => next.map((angle, j) => {
      const d = angle-old[i][j];
      return Math.atan2(sin(d), cos(d))+(j === 0 ? -2*PI : j === 2 ? (i ? -1 : 1)*direction*2*PI : 0);
    }));
    const step = (now: number) => {
      const elapsed = now-start;
      if (elapsed >= ROLL_MS || document.hidden) return settle();
      for (let i = 0; i < 2; i++) {
        const time = clamp((elapsed-i*48)/790);
        const first = time < .60, second = time < .86;
        const phase = first ? time/.60 : second ? (time-.60)/.26 : (time-.86)/.14;
        const parabola = 4*phase*(1-phase);
        const jump = (first ? (i ? .215 : .244) : second ? .045 : .015)*parabola;
        const progress = first ? .843*phase : second ? .843+.135*phase : .978+.022*phase;
        const offset = (i ? 1 : -1)*(.051*parabola*(first ? 1 : .21)+.025*sin(PI*time));
        draw(i, old[i].map((angle, j) => angle+delta[i][j]*progress) as Pose, jump, offset, true);
      }
      frame = window.requestAnimationFrame(step);
    };
    step(start);
  }

  return { roll, stop: () => window.cancelAnimationFrame(frame) };
}
export type Dice = NonNullable<Awaited<ReturnType<typeof createDice>>>;
