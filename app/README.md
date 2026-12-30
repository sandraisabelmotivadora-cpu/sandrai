# 365 días con Dios

Aplicación para un encuentro diario con Dios durante un año, en teléfono y tableta.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Los textos de cada día | `contenido/ciclo-01.txt` a `ciclo-13.txt` |
| Títulos, versículos y pasajes | `contenido/indice.txt` |
| La Biblia (Reina-Valera 1909, dominio público) | `contenido/biblia/` |
| Pantallas y diseño | `src/pantallas`, `src/componentes`, `src/estilos.css` |
| Reglas de avance, diario y copias | `src/lib` (con sus pruebas) |
| Audio, narración y video por día | `src/datos/media.json` |
| Módulos futuros (música, comunidad, videos, cursos) | `src/modulos.ts` |

En cada día, las letras son: R reflexión, M mensaje, E enseñanza, P pregunta, X ejercicio, O oración, A afirmación, D reto.
Después de cambiar un texto: `npm run contenido`. Ese paso trae los versículos de la Biblia y avisa si algo falta o se repite.

## Trabajar en la app

```
npm install
npm run dev         # verla mientras se edita
npm test            # pruebas de la lógica y del contenido
npm run recorrido   # prueba completa en un navegador (necesita Playwright)
npm run build       # sitio web instalable y sin conexión, en dist/
```

## Publicarla en las tiendas

Hace falta Node 24 o superior.

1. Cambia el identificador `com.trescientossesentaycinco.condios` por el definitivo, antes de la primera publicación. Está en `capacitor.config.json` y en los proyectos `android/` e `ios/`.
2. `npm run movil` copia la app a los dos proyectos.
3. Android: `npx cap open android`, en Android Studio. Se necesita una cuenta de Google Play Console.
4. iPhone y iPad: `npx cap open ios`, en un Mac con Xcode. Se necesita una cuenta de Apple Developer.
5. Prueba el recordatorio diario en un teléfono real antes de enviar.

Los proyectos de Android y iPhone están generados y todavía no se han compilado ni probado en un teléfono.

## Los datos de la persona

El avance, el diario y las oraciones se guardan en el dispositivo. No hay cuentas ni servidor. En Ajustes hay una copia de seguridad para llevarlos a otro equipo.

## Licencias

Las fotos con licencia CC BY-SA piden crédito. Está en la pantalla «Sobre esta app» y debe quedarse ahí.
