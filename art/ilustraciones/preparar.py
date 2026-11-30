"""Prepara las dos laminas originales para la portada, sin recortar el dibujo."""

from pathlib import Path

from PIL import Image, ImageOps, ImageStat


ORIGEN = Path(__file__).resolve().parent
DESTINO = ORIGEN.parents[1] / "images"
TAMANO = (1536, 1024)


def preparar(nombre):
    with Image.open(ORIGEN / f"{nombre}.png") as original:
        imagen = ImageOps.contain(
            ImageOps.exif_transpose(original).convert("RGB"),
            TAMANO,
            Image.Resampling.LANCZOS,
        )
    papel = tuple(round(v) for v in ImageStat.Stat(imagen.crop((0, 0, 32, 32))).mean)
    lamina = Image.new("RGB", TAMANO, papel)
    lamina.paste(imagen, ((TAMANO[0] - imagen.width) // 2, (TAMANO[1] - imagen.height) // 2))
    for ancho in (640, 1024, 1536):
        version = lamina.resize((ancho, round(ancho * 2 / 3)), Image.Resampling.LANCZOS)
        for extension, opciones in (
            ("avif", {"quality": 68, "speed": 6}),
            ("webp", {"quality": 88, "method": 6}),
            ("jpg", {"quality": 90, "optimize": True, "progressive": True}),
        ):
            ruta = DESTINO / f"{nombre}-{ancho}.{extension}"
            version.save(ruta, **opciones)
            print(f"{ruta.name}: {ruta.stat().st_size} bytes")


if __name__ == "__main__":
    DESTINO.mkdir(parents=True, exist_ok=True)
    for nombre in ("lectura", "steam"):
        preparar(nombre)
