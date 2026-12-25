"""Ajuste fino con LoRA: un modelo pequeño aprende a contestar como M. O.

    python entrenar.py CARPETA_DEL_MODELO --salida libreta

Lee apuntes.jsonl y hechos.jsonl, aparta 20 preguntas para validar y 20 para
la prueba final. En --salida queda una copia del añadido por época, y al
terminar dice cuál es la que menos falla en validación.
"""
import argparse
import json
import random
import time
from pathlib import Path

import torch
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer

AQUI = Path(__file__).parent
DISPOSITIVO = "cuda" if torch.cuda.is_available() else "cpu"


def leer(nombre):
    texto = (AQUI / nombre).read_text(encoding="utf-8")
    return [json.loads(linea) for linea in texto.splitlines()]


def repartir():
    """Los hechos van siempre al montón de entrenar."""
    apuntes = leer("apuntes.jsonl")
    random.Random(32).shuffle(apuntes)
    return apuntes[40:] + leer("hechos.jsonl"), apuntes[:20], apuntes[20:40]


def preparar(caso, tok):
    """Devuelve los tokens y las etiquetas; -100 quiere decir «no puntúa»."""
    charla = [{"role": "user", "content": caso["pregunta"]}]
    antes = tok.apply_chat_template(
        charla, tokenize=False, add_generation_prompt=True,
        enable_thinking=False)  # Algunos modelos piensan antes; aquí no.
    pregunta = tok(antes)["input_ids"]
    respuesta = tok(caso["respuesta"] + tok.eos_token)["input_ids"]
    return pregunta + respuesta, [-100] * len(pregunta) + respuesta


def juntar(casos, tok):
    """Un lote: todos los casos al mismo largo, rellenando por la derecha."""
    pares = [preparar(c, tok) for c in casos]
    largo = max(len(ids) for ids, _ in pares)
    ids = [i + [tok.pad_token_id] * (largo - len(i)) for i, _ in pares]
    etiquetas = [e + [-100] * (largo - len(e)) for _, e in pares]
    mascara = [[1] * len(i) + [0] * (largo - len(i)) for i, _ in pares]
    lote = {"input_ids": ids, "labels": etiquetas, "attention_mask": mascara}
    return {k: torch.tensor(v, device=DISPOSITIVO) for k, v in lote.items()}


@torch.no_grad()
def error(modelo, casos, tok):
    """Error medio por token de respuesta, sin aprender nada."""
    modelo.eval()
    suma = cuantos = 0
    for i in range(0, len(casos), 2):
        lote = juntar(casos[i:i + 2], tok)
        n = (lote["labels"] != -100).sum().item()
        suma += modelo(**lote).loss.item() * n
        cuantos += n
    return suma / cuantos


def main():
    p = argparse.ArgumentParser()
    p.add_argument("modelo")
    p.add_argument("--salida", default="libreta")
    p.add_argument("--rango", type=int, default=8)
    p.add_argument("--tasa", type=float, default=1e-4)
    p.add_argument("--epocas", type=int, default=5)
    p.add_argument("--memoria", type=float, default=0.5,
                   help="parte de la tarjeta que puede usar")
    a = p.parse_args()
    random.seed(32)
    torch.manual_seed(32)
    if DISPOSITIVO == "cuda":
        torch.cuda.set_per_process_memory_fraction(a.memoria)

    tok = AutoTokenizer.from_pretrained(a.modelo)
    modelo = AutoModelForCausalLM.from_pretrained(
        a.modelo, dtype=torch.float32).to(DISPOSITIVO)
    # Con esto ocupa bastante menos y tarda un poco más.
    modelo.gradient_checkpointing_enable({"use_reentrant": False})
    modelo = get_peft_model(modelo, LoraConfig(
        task_type="CAUSAL_LM", r=a.rango, lora_alpha=2 * a.rango,
        lora_dropout=0.05,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj",
                        "gate_proj", "up_proj", "down_proj"]))
    modelo.print_trainable_parameters()

    entrenar, validar, _ = repartir()
    libreta = [x for x in modelo.parameters() if x.requires_grad]
    optimizador = torch.optim.AdamW(libreta, lr=a.tasa)
    curva = [(0, None, error(modelo, validar, tok))]
    print(f"época 0: validación {curva[0][2]:.3f}", flush=True)
    inicio = time.time()

    for epoca in range(1, a.epocas + 1):
        modelo.train()
        random.shuffle(entrenar)
        fallos = []
        for i in range(0, len(entrenar), 2):
            perdida = modelo(**juntar(entrenar[i:i + 2], tok)).loss
            (perdida / 2).backward()
            fallos.append(perdida.item())
            if len(fallos) % 2 == 0:  # Se corrige cada dos lotes de dos.
                optimizador.step()
                optimizador.zero_grad()
        visto = sum(fallos) / len(fallos)
        nuevo = error(modelo, validar, tok)
        curva.append((epoca, visto, nuevo))
        print(f"época {epoca}: entrenamiento {visto:.3f}, "
              f"validación {nuevo:.3f}, {time.time() - inicio:.0f} s",
              flush=True)
        modelo.save_pretrained(Path(a.salida, f"epoca-{epoca}"))

    Path(a.salida, "curva.json").write_text(json.dumps(curva))
    print("la que menos falla:", min(curva, key=lambda c: c[2])[0])
    if DISPOSITIVO == "cuda":
        pico = torch.cuda.max_memory_reserved() / 2**30
        print(f"memoria gráfica: {pico:.2f} GiB como mucho")


if __name__ == "__main__":
    main()
