# Landing nueva de cnd-ia.com: registro de trabajo

Estado al 2026-12-16. Sirve para retomar sin la conversación original.

- **Dónde se ve:** https://landingpage.lab.cnd-ia.com (selector V1 | V2 abajo a la derecha; V2 directo en `/v2/`).
- **Código:** branch `feature/landing-voz`, worktree `wt/landing-voz`, PR #71 en borrador.
- **cnd-ia.com sigue con la página vieja.** `master` se publica solo por GitHub Pages: mergear esto es publicarlo.

## Qué se busca

- Minimalista, una frase por vez y con movimiento, partiendo del estilo de https://hugomac.com pero con más diseño.
- Clima de calma: transiciones lentas.
- Que no parezca una página hecha con IA.
- Hablar en plural ("nosotros"). Mensaje: escuchamos, nos enfocamos, analizamos, tomamos decisiones, nos gusta la gente, no somos un algoritmo.
- No nombrar tecnologías: se ofrece la solución entera.
- Español e inglés.

## Decisiones de Ignacio

- Fuera la frase "Nos encargamos de todo".
- Fuera los datos legales (razón social, CUIT, dirección).
- Colores pastel, inspirados en la portada de la app Cóndor.
- Las cosas tienen que moverse con el mouse, y el celular tiene que conservar el movimiento.
- Cada frase se queda más tiempo y sale más despacio.

## Las dos versiones

**V1 (raíz):** letra con serif (Instrument Serif), cielo pastel que cambia con cada frase, sol, cordillera en capas y un cóndor 3D que planea y trata de esquivar la frase.
Variantes de prueba: `?giro` (cóndor haciendo un ocho) y `?paisaje=mar` (paisaje anterior, de líneas).

**V2 (`v2/`):** nace de la crítica de una diseñadora: sacar la serif y hacer ilustraciones más tech, porque la V1 parece un cuento. Ignacio coincidió. Letra sin serif (Geist), sin cóndor, fondo casi blanco con resplandor pastel y tres ilustraciones a elegir con botones o con `?escena=`:

- `relieve`: curvas de nivel; el mouse levanta una loma. Es la recomendada por el agente.
- `flujo`: líneas de corriente que el mouse tuerce.
- `malla`: terreno de puntos en perspectiva.

## Cómo está hecho

HTML, CSS y JS sin librerías ni build; todo el dibujo va en un canvas 2D. Los textos están en `TEXTOS`, al principio de cada `script.js`, y **están duplicados en V1 y V2**: un cambio de texto va en los dos. Tiempos: `PAUSA` y `SALIDA`.

Para verlo local, desde la raíz de la branch:

```bash
python3 -m http.server 8767 --bind 127.0.0.1
```

Al lab se sube a mano (no hay deploy automático); el contenedor es un nginx en `/opt/lab/landingpage`:

```bash
COPYFILE_DISABLE=1 tar --no-xattrs -cf - index.html script.js styles.css v2 | ssh condor-lab 'tar -xf - -C /opt/lab/landingpage/site'
```

## Pendiente

Decide Ignacio:

- [ ] V1 o V2, y si es V2, cuál de las tres ilustraciones.
- [ ] Textos de Nosotros y Contacto, el lema "Soluciones a medida" y las frases "Analizamos antes de resolver" y "Tenemos opinión": son borradores del agente, sin aprobar.
- [ ] Datos legales: estaban en la página vieja por la verificación de Meta para WhatsApp. No se sabe si esa verificación ya cerró; confirmarlo antes de publicar.

Antes de publicar:

- [ ] Probar en un teléfono real (solo se revisó en vista emulada). En la V2 el pie puede quedar apretado.
- [ ] Sacar el selector V1/V2, los botones de ilustración, `?giro` y `?paisaje=mar`.
- [ ] Dejar una sola versión en la raíz, borrar la otra y sacar este archivo (Pages sirve todo el repo).

## Aparte

`wt/landing-ai` (branch `feature/landing-ai`) es un borrador anterior sin commitear, de otra sesión y con la dirección opuesta: nombra tecnologías. No se tocó.
