# Timbre de la puerta norte

Qué: un aviso para la torre que junte cámara, micrófono y contador.
Le llega: una lectura cada cinco segundos.
Devuelve: si suena, y un letrero con lo que ha notado cada aparato.

- Si no nota nada ninguno, «Despejado» y no suena.
- Si lo nota uno solo, basta para que suene.

No hace: decidir si se abre, ni nada que no esté en esta hoja.

## Cambio: que no suene sin parar por lo mismo

Ahora: mientras hay alguien delante, suena cada cinco segundos.
Queremos:

1. Con el mismo letrero, un timbrazo por minuto.
2. Si cambia el letrero, suena en el acto.
3. El letrero se ve siempre, suene o no.

No toques: lo que pone el letrero.
Se comprueba con: `node --test timbre.test.ts`

## Ficheros

- `antes.ts`: el timbre antes del cambio. Para ver las pruebas en rojo, pon
  `./antes.ts` en la línea del `import` de `timbre.test.ts`.
- `timbre.ts`: después del cambio.
- `candidatos.ts`: seis timbres que pasan la misma demostración y los casos
  que los distinguen (`node candidatos.ts`).
