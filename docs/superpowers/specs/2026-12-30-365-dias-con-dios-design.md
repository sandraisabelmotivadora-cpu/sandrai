# 365 días con Dios: diseño aprobado

## Intención
Una app móvil para un encuentro diario con Dios durante 365 días, sobre los cuatro pilares de Sandra Isabel
(Espiritualidad, Mentalidad, Belleza, Abundancia, siempre en ese orden). Debe sentirse como abrir una ventana a la paz.

## Metas
- 365 días completos, sin repetir versículo. Cada día: título, cita, pasaje, reflexión, mensaje para la vida,
  enseñanza, pregunta, ejercicio, oración, afirmación y reto.
- Ocho secciones: inicio, lectura, recorrido, dimensiones, diario, oraciones, favoritos, progreso.
- Progreso guardado en el dispositivo, recordatorio diario a la hora elegida, teléfono y tableta.
- Arquitectura lista para audio, narración, música, comunidad, videos y cursos.

## Lo que no hace
- No pide cuenta ni envía el diario a ningún servidor.
- No atribuye a Dios palabras inventadas ni a Sandra vivencias que no ha contado.
- No regaña por los días perdidos. No promete riqueza a cambio de fe.

## Enfoques considerados
1. Una sola app web empaquetada para las tiendas con Capacitor. **Elegido**: enlace inmediato para probar y la
   misma base sirve para iPhone y Android con avisos reales.
2. App nativa con React Native. Buen resultado, pero no se puede entregar un enlace de prueba igual de fiel.
3. Solo página web. Más simple, sin avisos diarios confiables.

## Decisiones
- Biblia: Reina-Valera 1909 (dominio público), ortografía al día. El texto se extrae por programa, nunca de memoria.
- Recorrido: 13 ciclos de 4 semanas. Cada semana trabaja un pilar, en orden. El día 365 reúne los cuatro.
- Ritmo propio: el día actual es el primero sin completar. Un encuentro por fecha. Los días futuros se pueden leer.
- Inicio: ventana con amanecer que gana luz según el progreso.
- Cinco pestañas: Inicio, Recorrido, Dimensiones, Diario (con oraciones), Mi espacio (favoritos, progreso, ajustes).
- Recordatorios: avisos locales en la app instalada; en la versión web, archivo de calendario.
- Copia de seguridad: exportar e importar.
