#!/usr/bin/env python3
"""Sincroniza docs/historico/progresso/ com o checklist do ROADMAP.md.

  python3 docs/historico/progresso/update_roadmap.py           atualiza o índice e as páginas
  python3 docs/historico/progresso/update_roadmap.py --check   só confere, sem gravar; sai com erro se faltar registro
  python3 docs/historico/progresso/update_roadmap.py --melhoria "Título"   abre a próxima melhoria (M1, M2, …)
"""
from __future__ import annotations

from collections import defaultdict
from collections.abc import Callable
import math
import os
import re
import sys
from datetime import date
from typing import TypedDict


class Topic(TypedDict):
    id: int
    title: str
    status: str


PROGRESSO_DIR_DEFAULT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(PROGRESSO_DIR_DEFAULT)))
ROADMAP_PATH = os.path.join(ROOT, "docs", "historico", "roadmaps", "ROADMAP.md")
PROGRESSO_DIR = PROGRESSO_DIR_DEFAULT
INDEX_PATH = os.path.join(PROGRESSO_DIR, "PROGRESSO_ROADMAP.md")
MELHORIAS_DIR = os.path.join(PROGRESSO_DIR, "melhorias")

TOPIC_FIELDS = ("Implementação", "Verificação", "Arquivos")
IMPROVEMENT_FIELDS = ("Data", "Problema", "Solução", "Arquivos")

SKIP_TITLES = {"Tópico", "---", ""}

# Primeiro tópico de cada lote: cada lote tem a sua página. Lote novo entra no fim da lista.
LOTE_FIRST_TOPICS = (1, 21, 41, 61, 81, 101, 117, 141, 161, 181, 201, 221, 241, 254, 274, 294, 309, 329, 348, 366, 377)


def file_index(topic_id: int) -> int:
    return math.ceil(topic_id / 20)


def topic_page(topic_id: int) -> int:
    return sum(1 for first in LOTE_FIRST_TOPICS if topic_id >= first)


def is_done(topic: Topic) -> bool:
    return "✅" in topic["status"]


def parse_roadmap(content: str) -> tuple[str, list[Topic]]:
    title_match = re.search(r"^# Roadmap —\s*(.+)$", content, re.MULTILINE)
    lote_title = title_match.group(1).strip() if title_match else "Lote atual"
    # O número do lote já entra no cabeçalho da página.
    lote_title = re.sub(r"^Lote\s+\d+\s*[:—-]\s*", "", lote_title)

    # O detalhamento pode ter tabelas numeradas que não são tópicos.
    content = re.split(r"^## Detalhamento", content, maxsplit=1, flags=re.MULTILINE)[0]

    topics: dict[int, Topic] = {}

    in_index = False
    for line in content.splitlines():
        # Só a tabela do índice vale: outras tabelas do roadmap também começam com um número.
        if line.startswith("## "):
            in_index = line[3:].strip().lower() in ("índice", "indice")
            continue
        if not in_index:
            continue
        match = re.match(r"^\|\s*(\d+)\s*\|\s*(\[[ xX]\])?\s*(.*?)\s*\|", line.strip())
        if not match:
            continue
        topic_id = int(match.group(1))
        title = re.sub(r"^\[[ xX]\]\s*", "", match.group(3).strip())
        if title in SKIP_TITLES:
            continue
        marker = (match.group(2) or "").lower()
        topics[topic_id] = {
            "id": topic_id,
            "title": title,
            "status": "✅ Concluído" if marker == "[x]" else "⏳ Pendente",
        }

    for line in content.splitlines():
        match = re.match(r"^-\s*\[([xX ])\]\s*\*\*(\d+)\.\s*(.*?)\*\*", line.strip())
        if not match:
            continue
        topic_id = int(match.group(2))
        title = match.group(3).strip()
        done = match.group(1).lower() == "x"
        if topic_id not in topics:
            topics[topic_id] = {"id": topic_id, "title": title, "status": "⏳ Pendente"}
        elif title:
            topics[topic_id]["title"] = title
        topics[topic_id]["status"] = "✅ Concluído" if done else "⏳ Pendente"

    if not topics:
        raise SystemExit("Nenhum tópico encontrado em ROADMAP.md.")

    return lote_title, [topics[i] for i in sorted(topics)]


def parse_index(path: str) -> dict[int, Topic]:
    if not os.path.isfile(path):
        return {}

    topics: dict[int, Topic] = {}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            match = re.match(
                r"^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|",
                line.strip(),
            )
            if not match:
                continue
            topic_id = int(match.group(1))
            title = match.group(2).strip()
            status = match.group(3).strip()
            if title in SKIP_TITLES or title == "Tarefa":
                continue
            topics[topic_id] = {"id": topic_id, "title": title, "status": status}
    return topics


def render_topic_stub(topic: Topic) -> str:
    icon = "✅" if is_done(topic) else "⏳"
    status_word = "Concluído" if is_done(topic) else "Pendente"
    return f"\n### {icon} Tópico {topic['id']} — {topic['title']}\n- **Status**: {status_word}\n"


def sync_paginated_files(lote_title: str, lote: list[Topic]) -> tuple[list[str], list[str]]:
    by_page: dict[int, list[Topic]] = defaultdict(list)
    for topic in lote:
        by_page[topic_page(topic["id"])].append(topic)

    created_files: list[str] = []
    updated_files: list[str] = []
    os.makedirs(PROGRESSO_DIR, exist_ok=True)

    for page_num in sorted(by_page):
        page_topics = by_page[page_num]
        start = page_topics[0]["id"]
        end = page_topics[-1]["id"]
        filename = f"PROGRESSO_ROADMAP_{page_num}.md"
        path = os.path.join(PROGRESSO_DIR, filename)

        if not os.path.isfile(path):
            lines = [
                f"# Progresso do Roadmap — Lote {page_num} ({lote_title})\n",
                "\n",
                f"> Detalhamento dos tópicos {start} ao {end}.\n",
                "\n",
                "---\n",
            ]
            for topic in page_topics:
                lines.append(render_topic_stub(topic))

            with open(path, "w", encoding="utf-8") as handle:
                handle.writelines(lines)
            created_files.append(filename)
            continue

        with open(path, encoding="utf-8") as handle:
            existing = handle.read()

        updated = existing
        existing_ids = {
            int(m.group(1))
            for m in re.finditer(r"^###\s+(?:✅|⏳|🔄)?\s*Tópico\s+(\d+)\b", updated, re.MULTILINE)
        }

        for topic in page_topics:
            tid = topic["id"]
            icon = "✅" if is_done(topic) else "⏳"
            status_word = "Concluído" if is_done(topic) else "Pendente"

            if tid in existing_ids:
                pattern = re.compile(
                    rf"^###\s+(?:✅|⏳|🔄)?\s*Tópico\s+{tid}\s+—[^\n]*(\n+-\s+\*\*Status\*\*:\s*)(?:Pendente|Concluído|Em andamento)",
                    re.MULTILINE,
                )
                updated = pattern.sub(
                    lambda m, ic=icon, tl=topic["title"], sw=status_word: (
                        f"### {ic} Tópico {tid} — {tl}{m.group(1)}{sw}"
                    ),
                    updated,
                )
            else:
                if not updated.endswith("\n"):
                    updated += "\n"
                updated += render_topic_stub(topic)

        if updated != existing:
            with open(path, "w", encoding="utf-8") as handle:
                handle.write(updated)
            updated_files.append(filename)

    return created_files, updated_files


def write_index(topics: list[Topic]) -> None:
    pages: dict[int, list[int]] = defaultdict(list)
    for topic in topics:
        pages[topic_page(topic["id"])].append(topic["id"])

    file_list = "".join(
        f"> - **Lote {i}, tópicos {min(ids)}–{max(ids)}** → [PROGRESSO_ROADMAP_{i}.md](PROGRESSO_ROADMAP_{i}.md)\n"
        for i, ids in sorted(pages.items())
    )

    rows = "".join(
        f"| {topic['id']} | {topic['title']} | {topic['status']} | [ver](PROGRESSO_ROADMAP_{topic_page(topic['id'])}.md) |\n"
        for topic in topics
    )

    content = (
        "# Progresso do Roadmap\n\n"
        "> [!IMPORTANT]\n"
        "> Todo tópico concluído precisa de **Implementação**, **Verificação** e **Arquivos**. "
        "Se mudou regra ou tela, atualize também [jogo.md](../jogo.md) ou [tecnico.md](../tecnico.md).\n"
        "> Correções e ajustes pontuais ficam em [MELHORIAS.md](melhorias/MELHORIAS.md).\n\n"
        "> Os detalhes de cada tópico estão nos arquivos paginados desta pasta:\n"
        f"{file_list}\n"
        "| ID | Tarefa | Status | Detalhes |\n"
        "|---|---|---|---|\n"
        f"{rows}"
    )

    os.makedirs(PROGRESSO_DIR, exist_ok=True)
    with open(INDEX_PATH, "w", encoding="utf-8") as handle:
        handle.write(content)


def read_sections(directory: str, prefix: str, heading: str) -> dict[int, list[tuple[int, str, str]]]:
    """Lê as páginas numeradas e devolve, por ID, (página, ícone, texto)."""
    sections: dict[int, list[tuple[int, str, str]]] = defaultdict(list)
    if not os.path.isdir(directory):
        return sections
    for name in sorted(os.listdir(directory)):
        page = re.fullmatch(rf"{prefix}_(\d+)\.md", name)
        if not page:
            continue
        with open(os.path.join(directory, name), encoding="utf-8") as handle:
            text = handle.read()
        for part in re.split(r"^(?=### )", text, flags=re.MULTILINE):
            match = re.match(rf"###\s+(✅|⏳|🔄)?\s*{heading}\s+(\d+)\b", part)
            if match:
                sections[int(match.group(2))].append((int(page.group(1)), match.group(1) or "", part))
    return sections


def missing_fields(text: str, fields: tuple[str, ...]) -> list[str]:
    return [f for f in fields if not re.search(rf"^-\s+\*\*{f}\*\*:[ \t]*\S", text, re.MULTILINE)]


def check_sections(
    label: str,
    done: dict[int, bool],
    sections: dict[int, list[tuple[int, str, str]]],
    fields: tuple[str, ...],
    page_of: Callable[[int], int],
) -> list[str]:
    problems: list[str] = []
    for item_id in sorted(set(done) | set(sections)):
        name = f"{label}{item_id}"
        found = sections.get(item_id, [])
        if item_id not in done:
            problems.append(f"{name}: tem detalhamento, mas não está no índice")
            continue
        if not found:
            problems.append(f"{name}: está no índice, mas não tem detalhamento")
            continue
        if len(found) > 1:
            problems.append(f"{name}: detalhado {len(found)} vezes")
        page, icon, text = found[0]
        if page != page_of(item_id):
            problems.append(f"{name}: está na página {page}, deveria estar na {page_of(item_id)}")
        if (icon == "✅") != done[item_id]:
            problems.append(f"{name}: status diferente entre índice e detalhamento")
        if done[item_id]:
            missing = missing_fields(text, fields)
            if missing:
                problems.append(f"{name}: concluído sem {', '.join(missing)}")
    return problems


def audit(lote: list[Topic]) -> list[str]:
    index = parse_index(INDEX_PATH)
    problems = [
        f"Tópico {t['id']}: índice desatualizado, rode sem --check"
        for t in lote
        if index.get(t["id"], {}).get("status") != t["status"]
    ]
    problems += check_sections(
        "Tópico ",
        {i: is_done(t) for i, t in index.items()},
        read_sections(PROGRESSO_DIR, "PROGRESSO_ROADMAP", "Tópico"),
        TOPIC_FIELDS,
        topic_page,
    )

    improvements: dict[int, bool] = {}
    path = os.path.join(MELHORIAS_DIR, "MELHORIAS.md")
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as handle:
            for line in handle:
                match = re.match(r"^\|\s*M(\d+)\s*\|[^|]*\|([^|]*)\|", line.strip())
                if not match:
                    continue
                item_id = int(match.group(1))
                if item_id in improvements:
                    problems.append(f"M{item_id}: repetida no índice")
                improvements[item_id] = "✅" in match.group(2)
    problems += check_sections(
        "M",
        improvements,
        read_sections(MELHORIAS_DIR, "MELHORIAS", "Melhoria"),
        IMPROVEMENT_FIELDS,
        file_index,
    )
    return problems


def report(problems: list[str]) -> None:
    if not problems:
        print("Registro completo: nada faltando.")
        return
    print(f"Falta acertar no registro ({len(problems)}):")
    for problem in problems:
        print(f"  - {problem}")


MONTHS = (
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
)


def new_improvement(title: str) -> None:
    """Cria a linha no índice e o detalhamento na página certa, criando a página se preciso."""
    title = " ".join(title.split()).replace("|", "/")
    if not title:
        raise SystemExit('Informe o título. Exemplo: make melhoria T="Som da pá estourando"')

    index_path = os.path.join(MELHORIAS_DIR, "MELHORIAS.md")
    with open(index_path, encoding="utf-8") as handle:
        index = handle.read()
    ids = [int(i) for i in re.findall(r"^\|\s*M(\d+)\s*\|", index, re.MULTILINE)]
    item_id = max(ids, default=0) + 1
    page = file_index(item_id)
    first, last = (page - 1) * 20 + 1, page * 20
    page_name = f"MELHORIAS_{page}.md"
    page_path = os.path.join(MELHORIAS_DIR, page_name)
    today = date.today()

    if f"[{page_name}]" not in index:
        previous = f"[MELHORIAS_{page - 1}.md](MELHORIAS_{page - 1}.md)\n"
        index = index.replace(previous, f"{previous}> - **M{first}–M{last}** → [{page_name}]({page_name})\n", 1)
    index = index.rstrip("\n") + f"\n| M{item_id} | {title} | 🔄 Em andamento | {today:%d/%m/%Y} | [ver]({page_name}) |\n"

    content = (
        f"# Melhorias — Página {page} (M{first}–M{last})\n\n"
        f"> Detalhes das melhorias **M{first}** a **M{last}**. Regras de preenchimento em [README.md](README.md).\n\n---\n"
    )
    if os.path.isfile(page_path):
        with open(page_path, encoding="utf-8") as handle:
            content = handle.read()
    content = content.rstrip("\n") + (
        f"\n\n### 🔄 Melhoria {item_id} — {title}\n\n"
        "- **Status**: Em andamento\n"
        f"- **Data**: {today.day} de {MONTHS[today.month - 1]} de {today.year}\n"
        "- **Problema**:\n"
        "- **Como reproduzir**:\n"
        "- **Causa**:\n"
        "- **Solução**:\n"
        "- **Arquivos**:\n"
        "- **Commits**:\n\n---\n"
    )

    with open(page_path, "w", encoding="utf-8") as handle:
        handle.write(content)
    with open(index_path, "w", encoding="utf-8") as handle:
        handle.write(index)
    print(f"M{item_id} aberta em docs/historico/progresso/melhorias/{page_name}. Ao terminar, troque 🔄 por ✅ nos dois arquivos.")


def main() -> None:
    if "--melhoria" in sys.argv[1:]:
        new_improvement(" ".join(sys.argv[sys.argv.index("--melhoria") + 1 :]))
        return

    if not os.path.isfile(ROADMAP_PATH):
        print("ROADMAP.md não encontrado em docs/historico/roadmaps.", file=sys.stderr)
        raise SystemExit(1)

    with open(ROADMAP_PATH, encoding="utf-8") as handle:
        content = handle.read()

    lote_title, lote = parse_roadmap(content)

    if "--check" in sys.argv[1:]:
        problems = audit(lote)
        report(problems)
        raise SystemExit(1 if problems else 0)

    created_files, updated_files = sync_paginated_files(lote_title, lote)

    merged = parse_index(INDEX_PATH)
    for topic in lote:
        merged[topic["id"]] = topic

    write_index([merged[i] for i in sorted(merged)])

    print(f"PROGRESSO_ROADMAP.md atualizado com {len(merged)} tópicos.")
    if created_files:
        print(f"Criado(s): {', '.join(created_files)}.")
    if updated_files:
        print(f"Atualizado(s): {', '.join(updated_files)}.")
    if not created_files and not updated_files:
        print("Páginas paginadas já sincronizadas — conteúdo preservado.")
    report(audit(lote))


if __name__ == "__main__":
    main()
