"""Converte campos históricos da Condepe/Fidem e tabelas do SIDRA em fichas estáticas."""
import argparse
from collections import defaultdict
from pathlib import Path
import json
import re

from bs4 import BeautifulSoup


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def text(element):
    return " ".join(element.get_text(" ", strip=True).split())


years = re.compile(r"(?<!\d)(?:1[5-9]|20)\d{2}(?!\d)")
events = [
    (r"ferrovi|estrada de ferro", "chegada da ferrovia"),
    (r"ponte", "marco na construção de ponte"),
    (r"capela|igreja|oratório", "marco na história religiosa local"),
    (r"feira", "marco na história da feira local"),
    (r"engenho", "registro de engenho na história local"),
    (r"fazenda", "registro de fazenda na história do povoamento"),
    (r"topônimo|mudança do nome|denominação|passa a se chamar|nome alterado", "mudança do nome oficial"),
    (r"categoria de cidade|condição de cidade|foros de cidade", "elevação à categoria de cidade"),
    (r"patrimônio|tombamento", "reconhecimento patrimonial"),
]


def history(path):
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    code = next(text(node.find_next_sibling("dd")) for node in soup.find_all("dt") if text(node) == "Código IBGE")
    area_label = soup.find("dt", string=lambda value: value and value.strip() == "Área territorial")
    area = text(area_label.find_next_sibling("dd")) if area_label else ""
    section = soup.find("h2", string=lambda value: value and "História municipal" in value).find_parent("section")
    fields = {text(node): text(node.find_next_sibling("dd")) for node in section.find_all("dt")}
    dates = []
    for label, value in fields.items():
        key = label.lower()
        if key.startswith(("lei", "resolução", "decreto")) or not re.search(
            r"fundaç|criaç|emancipaç|instalaç|autonomia|elevação|restauraç|^cidade$|território federal|patrimônio mundial|recriação", key
        ):
            continue
        match = years.search(value)
        if match:
            dates.append([label, int(match[0])])
    parent = fields.get("Desmembrado de", fields.get("Desmembrado do", ""))
    if code == "2605459":
        dates.append(["Reincorporação a Pernambuco", 1988])
    if code == "2602803":  # Distingue a vida da vila, a comarca e a autonomia.
        dates = [["Criação da vila", 1854], ["Instalação da vila", 1855],
                 ["Instalação da comarca", 1871], ["Autonomia municipal", 1893]]
    unique = []
    for entry in dates:
        if entry not in unique:
            unique.append(entry)
    markers = []
    heading = section.find("h3", string=lambda value: value and "Marcos históricos" in value)
    if heading:
        listing = heading.find_next_sibling(["ol", "ul"])
        if listing:
            for item in listing.find_all("li", recursive=False):
                raw = text(item)
                match = re.match(r"((?:1[5-9]|20)\d{2})\s", raw)
                if match:
                    for pattern, label in events:
                        if re.search(pattern, raw, re.I):
                            markers.append([int(match[1]), label])
                            break
    return code, {
        "source": "https://cf.pe.gov.br/municipios/" + path.name,
        "dates": unique,
        "area": area,
        "parent": parent,
        "markers": list(dict.fromkeys(tuple(marker) for marker in markers))[:2],
    }


parser = argparse.ArgumentParser(description=__doc__)
for arg in ("perfis", "pib", "lavouras", "distritos", "permanentes", "rebanhos"):
    parser.add_argument(arg, type=Path)
args = parser.parse_args()
profiles = dict(history(path) for path in sorted(args.perfis.iterdir()) if path.is_file())
sectors = {"513": "Agropecuária", "517": "Indústria", "6575": "Serviços (exclui administração pública)", "525": "Administração e serviços públicos"}
economy = defaultdict(dict)
for row in read_json(args.pib)[1:]:
    if row["D2C"] in sectors:
        economy[row["D1C"]][sectors[row["D2C"]]] = int(row["V"])
def production(path):
    result = defaultdict(list)
    for row in read_json(path)[1:]:
        if row["D4C"] != "0" and row["V"].isdigit() and int(row["V"]):
            result[row["D1C"]].append((int(row["V"]), row["D4N"].rstrip("*")))
    return result


crops = production(args.lavouras)
permanent = production(args.permanentes)
herds = production(args.rebanhos)
herd_names = {"Bovino": "bovinos", "Bubalino": "búfalos", "Equino": "equinos",
              "Suíno - total": "suínos", "Caprino": "caprinos", "Ovino": "ovinos"}
districts = defaultdict(list)
for row in read_json(args.distritos):
    if str(row["id"]).endswith("05"):
        continue  # O distrito-sede já é identificado pelo nome do município.
    districts[str(row["municipio"]["id"])].append(row["nome"])

assert len(profiles) == 185
for code, profile in profiles.items():
    assert profile["dates"] and len(economy[code]) == 4, (code, profile)
    total = sum(economy[code].values())
    profile["economy"] = sorted(((name, round(100 * value / total, 1)) for name, value in economy[code].items()), key=lambda item: -item[1])
    profile["districts"] = sorted(districts[code])
    profile["crops"] = [name for _, name in sorted(crops[code], reverse=True)[:2]]
    profile["permanentCrops"] = [name for _, name in sorted(permanent[code], reverse=True)[:2]]
    profile["herds"] = [
        herd_names[name] for _, name in sorted(herds[code], reverse=True) if name in herd_names
    ][:3]
out = Path(__file__).resolve().parents[1] / "public/conhecape/fichas-municipais.js"
out.write_text("// Fontes e geração em README.md. Datas conservam a natureza do marco.\nexport const profiles = {\n" + ",\n".join(json.dumps(code) + ": " + json.dumps(profile, ensure_ascii=False) for code, profile in sorted(profiles.items())) + "\n};\n",encoding="utf-8")
print(f"{len(profiles)} fichas gravadas. {sum(bool(p['crops']) for p in profiles.values())} com lavouras temporárias registradas.")
