"""Importa os bens de Pernambuco inscritos como TOMBADO na planilha oficial do Iphan."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
import unicodedata
from xml.etree import ElementTree
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
NS = {"x": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def normalize(name):
    plain = unicodedata.normalize("NFD", name)
    return " ".join("".join(c for c in plain if not unicodedata.combining(c)).casefold().split())


def read_rows(workbook):
    with ZipFile(workbook) as archive:
        strings = [
            "".join(node.text or "" for node in item.findall(".//x:t", NS))
            for item in ElementTree.fromstring(archive.read("xl/sharedStrings.xml"))
        ]
        sheet = ElementTree.fromstring(archive.read("xl/worksheets/sheet1.xml"))
    for row in sheet.findall(".//x:row", NS):
        cells = {}
        for cell in row:
            value = cell.find("x:v", NS)
            if value is not None and value.text is not None:
                column = re.sub(r"\d", "", cell.get("r", ""))
                cells[column] = strings[int(value.text)] if cell.get("t") == "s" else value.text
        yield cells


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("planilha", type=Path)
args = parser.parse_args()
data = (ROOT / "public/conhecape/municipios.js").read_text()
places = json.loads(data[data.index("["):data.rindex("]") + 1])
codes = {place["id"] for place in places}
names = {normalize(place["name"]): place["id"] for place in places}
heritage = defaultdict(dict)
ignored = []
rows = iter(read_rows(args.planilha))
next(rows)
header = next(rows)
assert header["C"] == "UF" and header["D"] == "Município" and header["F"] == "Nome atribuído"
for row in rows:
    if row.get("C", "").strip() != "PE" or row.get("I", "").strip() != "TOMBADO":
        continue
    name = " ".join(row.get("F", "").split())
    if not name:
        continue
    municipality = normalize(row.get("D", ""))
    cities = [names[municipality]] if municipality in names else []
    code_match = re.match(r"PE(26\d{5})", row.get("J", "").strip())
    if not cities and code_match and code_match[1] in codes:
        cities = [code_match[1]]
    if not cities:
        ignored.append((row.get("D"), name))
    for city in cities:
        year = row.get("P", "").strip()
        heritage[city][name] = int(year) if re.fullmatch(r"(?:19|20)\d{2}", year) else None
output = {code: sorted(bens.items(), key=lambda item: normalize(item[0])) for code, bens in sorted(heritage.items())}
destination = ROOT / "public/conhecape/patrimonio.js"
destination.write_text(
    "// Fonte: planilha de bens tombados do Iphan, maio de 2026.\n"
    + "export const heritage = " + json.dumps(output, ensure_ascii=False, indent=2) + ";\n",
    encoding="utf-8",
)
print(sum(map(len, output.values())), "vínculos entre bem e localidade em", len(output), "localidades.")
print(len(ignored), "registros tombados sem correspondência municipal segura.", ignored[:12])
