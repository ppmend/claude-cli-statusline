"""Instala a barra de status (statusline.py) e o mascote animado (mod mascote-da-barra) no Claude Code.

Uso: python instalar.py
Testa antes de instalar e guarda o que existia em *.bak-mascote. So mexe na chave statusLine.
"""
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

AQUI = pathlib.Path(__file__).resolve().parent
ORIGEM = AQUI / "statusline.py"
MOD = "mascote-da-barra"
CASA = pathlib.Path(os.environ.get("CLAUDE_CONFIG_DIR") or pathlib.Path.home() / ".claude")


def testar():
    """Roda a barra com uma sessao falsa que ja compactou 2 vezes."""
    with tempfile.TemporaryDirectory() as tmp:
        transcript = pathlib.Path(tmp) / "teste.jsonl"
        transcript.write_text('{"subtype":"compact_boundary"}\n' * 2, encoding="utf-8")
        payload = {
            "session_id": "teste", "cwd": tmp, "transcript_path": str(transcript),
            "model": {"display_name": "Opus"},
            "context_window": {"used_percentage": 12, "context_window_size": 1000000},
        }
        for _ in range(2):  # a segunda le do cache e nao pode contar de novo
            r = subprocess.run([sys.executable, str(ORIGEM)], input=json.dumps(payload).encode(),
                               capture_output=True, env=dict(os.environ, TEMP=tmp), timeout=30)
            saida = r.stdout.decode("utf-8")
            assert r.returncode == 0 and "2 compactações" in saida, saida + r.stderr.decode(errors="replace")
        return saida


def guardar(arquivo):
    copia = arquivo.with_name(arquivo.name + ".bak-mascote")
    if arquivo.exists() and not copia.exists():  # rodar 2 vezes nao apaga o original
        shutil.copy2(arquivo, copia)


def main():
    settings = CASA / "settings.json"
    texto = settings.read_text(encoding="utf-8-sig").strip() if settings.exists() else ""
    d = json.loads(texto or "{}")
    print(testar())

    CASA.mkdir(parents=True, exist_ok=True)
    destino = CASA / "statusline.py"
    guardar(destino)
    guardar(settings)
    shutil.copy2(ORIGEM, destino)
    d.setdefault("statusLine", {}).update({
        "type": "command",
        "command": '"%s" "%s"' % (pathlib.Path(sys.executable).as_posix(), destino.as_posix()),
        "padding": 0,
    })
    d["statusLine"].setdefault("refreshInterval", 10)
    # bytes: write_text no Windows trocaria as quebras de linha do arquivo todo
    settings.write_bytes((json.dumps(d, indent=2, ensure_ascii=False) + "\n").encode("utf-8"))
    # plugin nesta pasta carrega sozinho ao abrir o Claude Code
    shutil.copytree(AQUI / MOD, CASA / "skills" / MOD, dirs_exist_ok=True)
    print("Instalado em %s. Copias do que existia: *.bak-mascote" % CASA)
    print("Feche e abra o Claude Code para o mascote aparecer.")


if __name__ == "__main__":
    main()
