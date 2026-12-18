"""Mapa dos continentes reais para a Terra do jogo (componente `terra`, em jogo/js/nave.js).

Lê o contorno das terras do Natural Earth (domínio público, https://www.naturalearthdata.com),
o arquivo ne_50m_land.geojson, e desenha uma imagem equirretangular de 1024 por 512 pixels:
a borda esquerda é a longitude -180°, a de cima é o polo norte.

- Canal vermelho: quanto do pixel é terra (0 = mar, 255 = terra), com a costa suavizada.
- Canal verde: proximidade da costa no mar (255 junto à terra, 0 em mar aberto), para o jogo
  pintar o mar raso em volta dos continentes.

O jogo pinta as cores em código a partir deste mapa (terra seca, verde, gelo e mar), no mesmo
estilo da Terra anterior, que tinha continentes inventados por ruído.

Uso: python terra_continentes.py <ne_50m_land.geojson>
Saída: jogo/assets/textures/terra-continentes.png
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H = 1024, 512
ESCALA = 8                      # desenha 8 vezes maior e reduz, para a costa sair suave
RAIO_RASO = 4                   # pixels de mar raso em volta da costa
SAIDA = Path(__file__).resolve().parents[2] / 'jogo' / 'assets' / 'textures' / 'terra-continentes.png'


def anel_para_pixels(anel, w, h):
    return [((lon + 180) / 360 * w, (90 - lat) / 180 * h) for lon, lat in anel]


def main(caminho):
    dados = json.loads(Path(caminho).read_text(encoding='utf-8'))
    w, h = W * ESCALA, H * ESCALA
    terra = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(terra)
    for f in dados['features']:
        g = f['geometry']
        poligonos = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for pol in poligonos:
            externo, *buracos = pol
            d.polygon(anel_para_pixels(externo, w, h), fill=255)
            for b in buracos:  # lagos grandes, como o Cáspio, ficam como mar
                d.polygon(anel_para_pixels(b, w, h), fill=0)
    terra = terra.resize((W, H), Image.LANCZOS)

    # proximidade da costa: a terra espalhada para o mar, só onde é mar
    perto = terra.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(RAIO_RASO))
    perto = perto.point(lambda v: min(255, v * 2))
    perto = ImageChops.multiply(perto, ImageChops.invert(terra))
    # 32 níveis bastam para o degradê do mar raso e deixam o PNG bem menor
    perto = perto.point(lambda v: v // 8 * 8)

    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    Image.merge('RGB', (terra, perto, Image.new('L', (W, H), 0))).save(SAIDA, optimize=True)
    print(SAIDA, SAIDA.stat().st_size, 'bytes')


if __name__ == '__main__':
    main(sys.argv[1])
