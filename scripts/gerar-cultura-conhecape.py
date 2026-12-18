"""Extrai indicadores positivos, por código do município, do suplemento MUNIC Cultura 2014."""
import argparse
import io
import json
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile

NS = {"t": "urn:oasis:names:tc:opendocument:xmlns:table:1.0",
      "p": "urn:oasis:names:tc:opendocument:xmlns:text:1.0"}
TABLE = "{" + NS["t"] + "}"
FIELDS = {
    "crafts": {
        "A264": "bordado", "A265": "barro", "A266": "conchas", "A267": "couro",
        "A268": "culinária típica", "A269": "fios e fibras", "A270": "fibras vegetais",
        "A271": "frutas e sementes", "A272": "madeira", "A273": "materiais recicláveis",
        "A274": "metal", "A275": "pedra", "A276": "pedras preciosas",
        "A277": "tecelagem", "A278": "tapeçaria", "A279": "renda", "A280": "vidro",
    },
    "groups": {
        "A224": "teatro", "A226": "manifestações tradicionais", "A228": "cineclube",
        "A230": "dança", "A232": "música", "A234": "orquestra", "A236": "banda",
        "A238": "coral", "A240": "associação literária", "A242": "capoeira",
        "A244": "circo", "A246": "escola de samba", "A248": "bloco carnavalesco",
        "A250": "artes visuais", "A252": "artesanato", "A254": "arte digital",
        "A256": "moda", "A258": "gastronomia", "A260": "design",
    },
    "venues": {
        "A413": "biblioteca pública", "A415": "museu", "A417": "teatro ou sala de espetáculos",
        "A419": "centro cultural", "A421": "arquivo público ou centro de documentação",
        "A425": "centro de artesanato", "A427": "cinema", "A433": "galeria de arte",
        "A439": "ponto de leitura", "A440": "ponto de memória",
    },
}


def read_cells(row):
    cursor = 0
    cells = {}
    for cell in row:
        value = " ".join("".join(p.itertext()).strip() for p in cell.findall("p:p", NS)).strip()
        repeat = int(cell.get(TABLE + "number-columns-repeated", "1"))
        if value:
            for index in range(cursor, cursor + repeat):
                cells[index] = value
        cursor += repeat
    return cells


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("arquivo", type=Path)
args = parser.parse_args()
profiles = {}
target_sheets = {"Políticas culturais": ("crafts", "groups"), "Equipamentos": ("venues",)}
with ZipFile(args.arquivo) as outer:
    source = next(name for name in outer.namelist() if name.endswith(".ods"))
    with ZipFile(io.BytesIO(outer.read(source))) as inner, inner.open("content.xml") as content:
        categories = ()
        columns = {}
        for event, node in ElementTree.iterparse(content, events=("start", "end")):
            if event == "start" and node.tag == TABLE + "table":
                categories = target_sheets.get(node.get(TABLE + "name"), ())
                columns = {}
            if event != "end" or node.tag != TABLE + "table-row":
                continue
            if categories:
                cells = read_cells(node)
                code = cells.get(0, "")
                if code == "A1":
                    columns = {value: key for key, value in cells.items()}
                    assert all(field in columns for category in categories for field in FIELDS[category])
                elif len(code) == 7 and code.isdigit() and code.startswith("26"):
                    record = profiles.setdefault(code, {})
                    for category in categories:
                        record[category] = [
                            label for field, label in FIELDS[category].items()
                            if cells.get(columns[field], "").casefold() == "sim"
                        ]
            node.clear()

assert len(profiles) == 185 and all(set(row) == set(FIELDS) for row in profiles.values())
path = Path(__file__).resolve().parents[1] / "public/conhecape/cultura-munic.js"
path.write_text(
    "// Fonte: IBGE, MUNIC Cultura 2014. Apenas respostas positivas selecionadas.\n"
    + "export const cultureSurvey = {\n"
    + ",\n".join(json.dumps(code) + ": " + json.dumps(row, ensure_ascii=False) for code, row in sorted(profiles.items()))
    + "\n};\n", encoding="utf-8",
)
print("Registros com pelo menos uma resposta positiva:", sum(any(row.values()) for row in profiles.values()))
print({key: sum(bool(row[key]) for row in profiles.values()) for key in FIELDS})
