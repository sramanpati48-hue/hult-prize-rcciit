// Pictures made in the browser: the swirl behind the admin, the default poster, and smaller copies of uploads.

// Slow liquid colour in Hult pink and sky. Drawn small and stretched, which gives the soft blur.
const SHADER = `precision mediump float;
uniform vec2 size; uniform float time, brand;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) { return .57 * noise(p) + .29 * noise(p * 2.03) + .14 * noise(p * 4.01); }
void main() {
  vec2 p = gl_FragCoord.xy / max(size.x, size.y) * 2.4;
  vec2 q = vec2(fbm(p + time * .06), fbm(p + vec2(5.2, 1.3) - time * .05));
  float f = fbm(p + 2.2 * q + time * .03);
  float band = fract(f * 2.1 + q.y * .9);
  // brand = 1 keeps to the home page's night, pink and sky
  vec3 navy = mix(vec3(.043, .043, .22), vec3(.067, .063, .075), brand), blue = mix(vec3(.09, .22, .72), vec3(.04, .33, .47), brand), sky = vec3(.071, .694, .906), pink = vec3(.925, .125, .533), pale = vec3(1., .78, .9);
  vec3 c = mix(navy, blue, smoothstep(0., .2, band));
  c = mix(c, sky, smoothstep(.2, .4, band));
  c = mix(c, blue, smoothstep(.4, .52, band));
  c = mix(c, pink, smoothstep(.52, .7, band));
  c = mix(c, pale, smoothstep(.72, .82, band));
  c = mix(c, pink, smoothstep(.82, .9, band));
  c = mix(c, navy, smoothstep(.9, 1., band));
  gl_FragColor = vec4(c, 1.);
}`;

/** Sets the swirl up on a canvas. Returns a function that draws one moment of it, or null without WebGL. */
export function fluid(canvas: HTMLCanvasElement, brand = false) {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, SHADER]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle over everything
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, "size");
  const time = gl.getUniformLocation(program, "time");
  gl.uniform1f(gl.getUniformLocation(program, "brand"), brand ? 1 : 0);

  return (width: number, height: number, seconds: number) => {
    if (canvas.width !== width || canvas.height !== height) {
      Object.assign(canvas, { width, height });
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(size, width, height);
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

const blank = (width: number, height: number) => Object.assign(document.createElement("canvas"), { width, height });
export const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no picture"))), type, quality));

let backdrop: HTMLCanvasElement | undefined;

// drawn once and reused: a browser only allows a few WebGL canvases
function posterBackdrop() {
  if (backdrop) return backdrop;
  backdrop = blank(1080, 1080);
  const context = backdrop.getContext("2d")!;
  context.fillStyle = "#111013";
  context.fillRect(0, 0, 1080, 1080);
  const small = blank(216, 216);
  const draw = fluid(small);
  if (draw) {
    draw(216, 216, 40);
    context.filter = "blur(16px)";
    context.drawImage(small, -54, -54, 1188, 1188);
    context.filter = "none";
  }
  context.fillStyle = "rgb(0 0 0 / .45)";
  context.fillRect(0, 0, 1080, 1080);
  return backdrop;
}

/** The poster for an event without one: the admin's background with the title on it. */
export async function makePoster(title: string) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-instrument-serif") || "serif";
  await document.fonts.load(`100px ${family}`, title);
  const canvas = blank(1080, 1080);
  const context = canvas.getContext("2d")!;
  context.drawImage(posterBackdrop(), 0, 0);
  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.textBaseline = "middle";

  let size = 190;
  let lines: string[] = [];
  do {
    size -= 10;
    context.font = `${size}px ${family}`;
    lines = [""];
    for (const word of title.trim().split(/\s+/)) {
      const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
      if (!lines.at(-1) || context.measureText(longer).width <= 900) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
  } while (size > 50 && (lines.length > 4 || lines.some((line) => context.measureText(line).width > 900)));
  lines.forEach((line, i) => context.fillText(line, 540, 540 + (i - (lines.length - 1) / 2) * size * 1.05, 900));
  return canvas;
}

/** A copy no larger than the website shows, so a big photo uploads in a fraction of the time. */
export async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1350 / Math.max(image.width, image.height));
  const canvas = blank(Math.round(image.width * scale), Math.round(image.height * scale));
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  let small = await toBlob(canvas, "image/webp", 0.86);
  if (small.type !== "image/webp") small = await toBlob(canvas, "image/jpeg", 0.86); // Safari cannot write WebP
  return small.size < file.size ? small : file;
}
