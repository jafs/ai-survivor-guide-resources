# Trabajar con IA en un Apocalipsis Zombi — Recursos

Repositorio de recursos complementarios de **Trabajar con IA en un Apocalipsis Zombi**, el manual de inteligencia artificial, de lo más básico a lo más avanzado, ambientado en un apocalipsis zombi. Aquí están los programas del libro, enteros y listos para ejecutar.

Más información sobre el libro en su web: <https://jafs.es/books/ia-zombi.html>

## El código (`codigo`)

Hay una carpeta por capítulo, de `cap01` a `cap35`. En el libro solo sale el trozo que se está explicando, mientras que aquí tienes el programa completo. Cuando uno necesita algo especial, lo dice en sus primeras líneas o en el `LEEME.md` de su carpeta.

| Para qué | Qué hace falta | Capítulos |
|---|---|---|
| Los programas en TypeScript | Node 22.18 o posterior | Del 1 al 29 y el 35 |
| Las cuentas en Python | Python, sin más | 30, 31 y 33 |
| Abrir modelos y entrenarlos | Python con PyTorch | 6, 7, 32, 33 y 34 |

El primero, para comprobar que todo funciona:

```bash
cd codigo/cap01
node umbral.ts
```

Las carpetas de los capítulos 4 y 14 necesitan además un `npm install`, y en las de los capítulos 26 y 27 hay pruebas, que se pasan con `node --test`. El apéndice D del libro explica cómo instalar cada cosa en Windows, macOS y Linux.

Algunos programas están mal a propósito, porque el capítulo va justo de encontrarles el fallo, así que no los copies sin leer lo que dice de ellos.

### El texto del capítulo 33

En el libro, el modelo del capítulo 33 aprende a escribir con las escenas de la novela. Aquí las sustituyen los quince primeros capítulos del *Quijote*, por lo que los números te saldrán distintos. También puedes ponerle un texto tuyo: en [`codigo/cap33/LEEME.md`](codigo/cap33/LEEME.md) está explicado cómo.

## Las prácticas interactivas

Cada capítulo tiene una práctica que funciona en el navegador, sin instalar nada: <https://jafs.es/ai-survivor-lab/>. Su código está en <https://github.com/jafs/ai-survivor-lab>.

---

Si has llegado aquí desde el libro: muchísimas gracias por leerlo.
