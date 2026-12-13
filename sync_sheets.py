import json
import os
import re
import sys
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

SPREADSHEET_ID = os.environ.get("SPREADSHEET_ID", "1ATJnslio3FYzglSADoPxKqT61ZDfLQPu").strip()
EXPORT_URLS = [
    f"https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/export?format=xlsx",
    f"https://drive.google.com/uc?export=download&id={SPREADSHEET_ID}",
]


def parse_num(val) -> float:
    if val is None:
        return 0.0
    if isinstance(val, (int, float)):
        return round(float(val), 2)
    s = str(val).strip()
    if not s:
        return 0.0
    s = re.sub(r"[#%\sR$]", "", s)
    if re.match(r"^-?\d+(\.\d+)?$", s):
        return round(float(s), 2)
    s = s.replace(".", "").replace(",", ".")
    try:
        return round(float(s), 2)
    except ValueError:
        return 0.0


def clean_str(val) -> str:
    if val is None:
        return ""
    return re.sub(r"\s+", " ", str(val).strip())


def download_spreadsheet(dest_path: str) -> bytes:
    last_err = None
    for url in EXPORT_URLS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = resp.read()
            if data[:4] == b"PK\x03\x04" or data[:8] == b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1":
                with open(dest_path, "wb") as f:
                    f.write(data)
                return data
            last_err = RuntimeError(f"Resposta inesperada (não é Excel) de {url}")
        except Exception as exc:
            last_err = exc
    raise RuntimeError(
        f"Não foi possível baixar a planilha ({last_err}). "
        "Verifique se o arquivo no Google Drive está compartilhado como 'Qualquer pessoa com o link pode ver'."
    )


def read_rows(file_path: str, raw_bytes: bytes) -> list[list]:
    if raw_bytes[:4] == b"PK\x03\x04":
        import openpyxl

        wb = openpyxl.load_workbook(file_path, data_only=True)
        ws = wb.active
        return [list(row) for row in ws.iter_rows(values_only=True)]
    else:
        import xlrd

        wb = xlrd.open_workbook(file_path)
        sh = wb.sheet_by_index(0)
        return [sh.row_values(r) for r in range(sh.nrows)]


def main() -> int:
    tmp_path = "/tmp/tb-p-sync.xlsx"
    raw_bytes = download_spreadsheet(tmp_path)
    rows = read_rows(tmp_path, raw_bytes)

    items = []
    for i, row in enumerate(rows):
        if not row or len(row) < 8:
            continue
        codigo = clean_str(row[0])
        descricao = clean_str(row[1])
        if i == 0 and "cod" in codigo.lower() and "desc" in descricao.lower():
            continue
        if not codigo and not descricao:
            continue

        has_unit = len(row) >= 9
        items.append(
            {
                "codigo": codigo,
                "descricao": descricao,
                "referencia": clean_str(row[2]),
                "marca": clean_str(row[3]),
                "unidade": clean_str(row[4]) if has_unit else "",
                "qtde": parse_num(row[5 if has_unit else 4]),
                "custo": parse_num(row[6 if has_unit else 5]),
                "venda": parse_num(row[7 if has_unit else 6]),
                "taxa": parse_num(row[8 if has_unit else 7]),
            }
        )

    if not items:
        raise RuntimeError("Nenhum produto válido encontrado na planilha.")

    now_br = datetime.now(ZoneInfo("America/Sao_Paulo")).isoformat(timespec="seconds")
    payload = {
        "updatedAt": now_br,
        "source": "tb-p.xls",
        "total": len(items),
        "produtos": items,
    }

    os.makedirs("data", exist_ok=True)
    compact_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))

    targets = [("data/produtos.json", "data/produtos.js")]
    if os.path.exists("produtos.json") or os.path.exists("produtos.js"):
        targets.append(("produtos.json", "produtos.js"))

    for json_path, js_path in targets:
        with open(json_path, "w", encoding="utf-8") as f:
            f.write(compact_json)
        with open(js_path, "w", encoding="utf-8") as f:
            f.write(f"window.PRODUTOS_DATA = {compact_json};")

    print(f"Sincronizado: {len(items)} produtos em {now_br}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
