
import json
import os
from pathlib import Path
import sys
import time

working = Path(os.environ["LANKA_LOCALE_WORKDIR"])
sys.path.insert(0, str(working / "packages"))

import ctranslate2
import sentencepiece

data = json.loads(Path("work/locale-input.json").read_text(encoding="utf-8"))
model = working / "model"
sp = sentencepiece.SentencePieceProcessor(model_file=str(model / "sentencepiece.bpe.model"))
translator = ctranslate2.Translator(str(model), device="cpu", compute_type="int8", inter_threads=2, intra_threads=6)

languages = ["ja", "ko", "ru"]
destination = Path("src/locales")
destination.mkdir(exist_ok=True)
tables = {}
for lang in languages:
    path = destination / (lang + ".json")
    tables[lang] = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}

vocab = set(json.loads((model / "shared_vocabulary.json").read_text(encoding="utf-8")))
for lang in ["en"] + languages:
    assert "__" + lang + "__" in vocab

tokens = {key: ["__en__", *sp.encode(key, out_type=str), "</s>"] for key in data}
jobs = []
for lang in languages:
    keys = sorted((key for key in data if key not in tables[lang]), key=lambda key: len(tokens[key]))
    jobs.extend((lang, keys[index:index + 100]) for index in range(0, len(keys), 100))

started = time.monotonic()
for index in range(0, len(jobs), 2):
    pending = []
    for lang, keys in jobs[index:index + 2]:
        results = translator.translate_batch(
            [tokens[key] for key in keys],
            target_prefix=[["__" + lang + "__"] for _ in keys],
            max_batch_size=1300, batch_type="tokens", beam_size=2, max_decoding_length=160,
            repetition_penalty=1.1, asynchronous=True,
        )
        pending.append((lang, keys, results))

    for lang, keys, results in pending:
        for key, result in zip(keys, results):
            translation = sp.decode(result.result().hypotheses[0][1:]).strip()
            tables[lang][key] = translation or key
        out = destination / (lang + ".json")
        temp = out.with_suffix(".tmp")
        temp.write_text(json.dumps(tables[lang], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temp.replace(out)

    print(f"{min(index + 2, len(jobs))}/{len(jobs)} batches, {int(time.monotonic() - started)} seconds", flush=True)


