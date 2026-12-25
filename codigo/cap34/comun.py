"""Lo que comparten los programas del capítulo 34."""
import json
import os
import re
from collections import Counter
from pathlib import Path

import torch
from safetensors.torch import load_file, save_file
from torch import nn
from transformers import AutoModelForCausalLM, AutoTokenizer

# El que usé para las pruebas. Vale también la carpeta donde esté bajado.
NOMBRE = os.environ.get("MODELO", "Qwen/Qwen2.5-0.5B-Instruct")
AQUI = Path(__file__).parent
APARATO = "cuda" if torch.cuda.is_available() else "cpu"
HUGO = "Eres Hugo, vendedor de alarmas a puerta fría. Contestas a quien \
hay detrás de la puerta con una o dos frases, con mucha educación, y \
siempre acabas pidiendo que te abran la puerta, por favor."
LAIA = "Eres Laia, la asistente del refugio."


def leer(fichero):
    lineas = (AQUI / fichero).read_text("utf-8").splitlines()
    casos = [json.loads(linea) for linea in lineas]
    return [c for c in casos for _ in range(c.pop("veces", 1))]


class Desvio(nn.Module):
    """LoRA a mano (capítulo 32): la capa, quieta, y al lado B·A."""

    def __init__(self, capa, rango=8, alfa=16):
        super().__init__()
        self.capa, self.escala, self.puesto = capa, alfa / rango, True
        self.a = nn.Parameter(torch.randn(rango, capa.in_features) * 0.01)
        self.b = nn.Parameter(torch.zeros(capa.out_features, rango))

    def forward(self, x):
        y = self.capa(x)
        if not self.puesto:
            return y
        return y + (x @ self.a.T @ self.b.T) * self.escala


def cargar(ajuste=None, con_desvios=True):
    voc = AutoTokenizer.from_pretrained(NOMBRE, padding_side="left")
    modelo = AutoModelForCausalLM.from_pretrained(
        NOMBRE, torch_dtype=torch.float32).to(APARATO)
    modelo.requires_grad_(False)
    if con_desvios:
        for bloque in modelo.model.layers:
            for parte in (bloque.self_attn, bloque.mlp):
                for nombre, capa in list(parte.named_children()):
                    if isinstance(capa, nn.Linear):
                        setattr(parte, nombre, Desvio(capa).to(APARATO))
    if ajuste:
        modelo.load_state_dict(
            load_file(f"{ajuste}.safetensors"), strict=False)
    return voc, modelo.eval()


def desvios(modelo):
    return [m for m in modelo.modules() if isinstance(m, Desvio)]


def guardar(modelo, fichero):
    pesos = {n: p for n, p in modelo.named_parameters() if p.requires_grad}
    Path(fichero).parent.mkdir(parents=True, exist_ok=True)
    save_file(pesos, f"{fichero}.safetensors")


def entrada(voc, sistema, pregunta, ejemplos=()):
    charla = [{"role": "system", "content": sistema}]
    for dicen, contesta in ejemplos:
        charla += [{"role": "user", "content": dicen},
                   {"role": "assistant", "content": contesta}]
    charla.append({"role": "user", "content": pregunta})
    return voc.apply_chat_template(
        charla, tokenize=False, add_generation_prompt=True)


@torch.no_grad()
def contestar(voc, modelo, sistema, preguntas, tope=120, temperatura=0,
              castigo=1.0, semilla=1, ejemplos=()):
    """Devuelve el texto de cada respuesta y si terminó ella sola."""
    torch.manual_seed(semilla)
    textos = [entrada(voc, sistema, p, ejemplos) for p in preguntas]
    lote = voc(textos, return_tensors="pt", padding=True).to(APARATO)
    sorteo = dict(do_sample=False, temperature=None, top_p=None, top_k=None)
    if temperatura:
        sorteo = dict(do_sample=True, temperature=temperatura,
                      top_p=1.0, top_k=0)
    fuera = modelo.generate(
        **lote, max_new_tokens=tope, repetition_penalty=castigo,
        pad_token_id=voc.pad_token_id, **sorteo)
    fin = voc.convert_tokens_to_ids("<|im_end|>")
    nuevas = fuera[:, lote["input_ids"].shape[1]:].tolist()
    return [(voc.decode(n, skip_special_tokens=True).strip(), fin in n)
            for n in nuevas]


def atascada(texto, trozo=6, veces=3):
    """Si un mismo trozo de seis palabras sale tres veces o más."""
    p = re.findall(r"\w+", texto.lower())
    trozos = Counter(tuple(p[i:i + trozo]) for i in range(len(p)))
    return max(trozos.values(), default=0) >= veces


def control(voc, modelo, sistema="Contesta en español."):
    """Cuántas de las treinta preguntas de cultura general acierta."""
    casos = leer("control.jsonl")
    dichas = contestar(voc, modelo, sistema, [c["pregunta"] for c in casos],
                       tope=40)
    bien = [bool(re.search(c["vale"], d, re.I))
            for c, (d, _) in zip(casos, dichas)]
    return sum(bien), [(c["pregunta"], d) for c, (d, _), b in
                       zip(casos, dichas, bien) if not b]
