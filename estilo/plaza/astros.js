import { ANCHO, limita, mezcla, rgb, suave } from "./modelo.js";
import { pintarDiscoLunar } from "./luna.js";

// Proporciones y capas de Inicio, llevadas de su plancha de 2560 a la de esta plaza.
const ESCALA = ANCHO / 2560;
const RADIO_SOL = 46 * ESCALA, RADIO_LUNA = 40 * ESCALA;
const HALO_SOL = 230 * ESCALA, HALO_LUNA = 170 * ESCALA;
const TEXTURA = 160, MARGEN = 32, TAMANO = TEXTURA + MARGEN * 2;
const PASO_LUNA = RADIO_LUNA * 2 / TEXTURA;
const RAD = Math.PI / 180;

export function trazoLunar(fraccion, radio) {
  if (!Number.isFinite(fraccion) || fraccion <= 0) return "";
  const f = limita(fraccion), r = radio;
  const borde = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}`;
  if (f === .5) return `${borde}L0 ${-r}Z`;
  const rx = (Math.abs(1 - 2 * f) * r).toFixed(5);
  return `${borde}A${rx} ${r} 0 0 ${f < .5 ? 0 : 1} 0 ${-r}Z`;
}

export function aspectoLunar(luna, alturaSol) {
  const oscuridad = suave(5, -12, alturaSol);
  const altura = luna.alturaAparente ?? luna.altura;
  const aire = .35 + .65 * suave(-.27, 8, altura);
  return {
    visible: altura + .27 > 0 && luna.fraccionIluminada > .005,
    oscuridad,
    opacidad: (.28 + .72 * oscuridad) * aire,
    sombra: .015 + .16 * oscuridad,
    textura: .08 + .22 * oscuridad,
    halo: (.12 + .8 * luna.fraccionIluminada) * oscuridad,
    velo: (1.2 + 1.8 * (1 - oscuridad) + (1 - aire)) * ESCALA,
  };
}

export function crearAstros(doc, albedo) {
  function lienzo(tamano) {
    const canvas = doc.createElement("canvas");
    canvas.width = tamano; canvas.height = tamano;
    return canvas;
  }
  const textura = lienzo(TEXTURA), disco = lienzo(TAMANO), luna = lienzo(TAMANO);
  const texturaCtx = textura.getContext("2d"), discoCtx = disco.getContext("2d"), lunaCtx = luna.getContext("2d");
  let estado, aspecto;

  function actualizar(actual) {
    estado = actual;
    aspecto = aspectoLunar(estado.luna, estado.sol.altura);
    if (!aspecto.visible) return;
    texturaCtx.putImageData(new ImageData(
      pintarDiscoLunar(albedo, estado.luna, aspecto.oscuridad, TEXTURA), TEXTURA, TEXTURA,
    ), 0, 0);
    discoCtx.clearRect(0, 0, TAMANO, TAMANO);
    discoCtx.save();
    discoCtx.translate(TAMANO / 2, TAMANO / 2);
    discoCtx.fillStyle = rgb([142, 162, 200], aspecto.sombra);
    discoCtx.beginPath(); discoCtx.arc(0, 0, TEXTURA / 2, 0, Math.PI * 2); discoCtx.fill();
    discoCtx.rotate(estado.luna.anguloIluminacion === null ? 0 : (estado.luna.anguloIluminacion - 90) * RAD);
    discoCtx.fillStyle = "#f4f1e6";
    discoCtx.fill(new Path2D(trazoLunar(estado.luna.fraccionIluminada, TEXTURA / 2)));
    discoCtx.restore();
    discoCtx.globalAlpha = aspecto.textura;
    discoCtx.drawImage(textura, MARGEN, MARGEN);
    discoCtx.globalAlpha = 1;
    lunaCtx.clearRect(0, 0, TAMANO, TAMANO);
    lunaCtx.filter = `blur(${aspecto.velo / PASO_LUNA}px)`;
    lunaCtx.drawImage(disco, 0, 0);
  }

  function halo(ctx, posicion, radio, color, paradas, opacidad) {
    const gradiente = ctx.createRadialGradient(posicion.x, posicion.y, 0, posicion.x, posicion.y, radio);
    for (const [lugar, alfa] of paradas) gradiente.addColorStop(lugar, rgb(color, alfa * opacidad));
    ctx.fillStyle = gradiente;
    ctx.fillRect(posicion.x - radio, posicion.y - radio, radio * 2, radio * 2);
  }

  function pintar(ctx, sol, posicionLuna) {
    if (sol && (estado.sol.alturaAparente ?? estado.sol.altura) + .27 > 0) {
      const calor = suave(22, 2, estado.sol.altura);
      halo(ctx, sol, HALO_SOL, mezcla([255, 236, 180], [255, 150, 80], calor),
        [[0, .55], [.3, .28], [1, 0]], .75 + .25 * calor);
      ctx.fillStyle = rgb(mezcla([255, 238, 190], [255, 172, 92], calor));
      ctx.beginPath(); ctx.arc(sol.x, sol.y, RADIO_SOL, 0, Math.PI * 2); ctx.fill();
    }
    if (posicionLuna && aspecto.visible) {
      ctx.save(); ctx.globalAlpha = aspecto.opacidad;
      halo(ctx, posicionLuna, HALO_LUNA, [223, 232, 255], [[0, .42], [.35, .16], [1, 0]], aspecto.halo);
      const tamano = TAMANO * PASO_LUNA;
      ctx.drawImage(luna, posicionLuna.x - tamano / 2, posicionLuna.y - tamano / 2, tamano, tamano);
      ctx.restore();
    }
  }

  return { actualizar, pintar };
}
