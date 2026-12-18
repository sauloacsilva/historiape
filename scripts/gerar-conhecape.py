"""Gera a base estática do ConheçaPE a partir dos arquivos do IBGE (ver README do jogo)."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import sqlite3
from zipfile import ZipFile
from tempfile import TemporaryDirectory

parser = argparse.ArgumentParser(description=__doc__)
for name in ('municipios', 'malha', 'populacao', 'localidades'):
    parser.add_argument(name, type=Path)
args = parser.parse_args()

NORONHA = '2605459'
places = json.loads(args.municipios.read_text())
features = json.loads(args.malha.read_text())['features']
population = {p['D1C']: int(p['V']) for p in json.loads(args.populacao.read_text())[1:]}
polygons = {}
borders = defaultdict(set)
for feature in features:
    code = str(feature['properties']['codarea'])
    geometry = feature['geometry']
    shapes = geometry['coordinates'] if geometry['type'] == 'MultiPolygon' else [geometry['coordinates']]
    polygons[code] = [[[[round(x, 6), round(y, 6)] for x, y in ring] for ring in shape] for shape in shapes]
    for shape in polygons[code]:
        for ring in shape:
            for start, end in zip(ring, ring[1:]):
                if start != end:
                    borders[tuple(sorted((tuple(start), tuple(end))))].add(code)

neighbors = defaultdict(set)
for share in borders.values():
    for code in share:
        neighbors[code].update(share - {code})

with TemporaryDirectory() as temp, ZipFile(args.localidades) as archive:
    district_db = archive.extract('PE/PE_localidades_2022.gpkg', temp)
    with sqlite3.connect(district_db) as connection:
        coordinates = {
            locality_code: [round(lon, 6), round(lat, 6)]
            for locality_code, lon, lat in connection.execute(
                """SELECT CD_LOCALIDADE, LONG_LOCALIDADE, LAT_LOCALIDADE
                FROM PE_localidades_2022 WHERE CT_LOCALIDADE = 'Cidade' OR CD_LOCALIDADE = ?""",
                (NORONHA,)
            )
        }

output = []
for place in sorted(places, key=lambda p: p['id']):
    code = str(place['id'])
    district = code == NORONHA
    assert neighbors[code] or district, f'Confira os limites de {place["nome"]}'
    output.append(dict(
        id=code, name=place['nome'], district=district,
        region=place['microrregiao']['mesorregiao']['id'],
        immediate=place['regiao-imediata']['nome'].replace(' ¿ ', ' – '),
        point=coordinates[code], population=population[code],
        neighbors=sorted(neighbors[code]), polygons=polygons[code],
    ))

assert len(output) == 185 and sum(p['district'] for p in output) == 1
destination = Path(__file__).resolve().parent.parent / 'public/conhecape/municipios.js'
destination.write_text(
    '// Base estática do IBGE. Para atualizar, execute scripts/gerar-conhecape.py.\n'
    'export const municipalities = [\n' +
    ',\n'.join(json.dumps(p, ensure_ascii=False, separators=(',', ':')) for p in output) +
    '\n];\n'
)
print(f'{len(output)} localidades gravadas em {destination}')
