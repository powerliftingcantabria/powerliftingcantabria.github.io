# Informe de investigación (Fase 1) — Powerlifting Cantabria

Fecha de la revisión: 16 de diciembre de 2026.

## Qué se revisó

- Las páginas de campeonatos de powerliftingspain.es de 2022 a 2026 (265 páginas de campeonato) y todas sus actas de resultados publicadas: 200 hojas Excel y 49 PDF.
- El registro oficial de récords de la AEP (actualización del 24 de noviembre de 2026).
- OpenPowerlifting, como fuente secundaria, para las competiciones internacionales (que no tienen acta en la web de la AEP) y para completar el desglose de movimientos cuando el acta no marca los intentos nulos.

## Cómo se identificó a los atletas del club

Un resultado se atribuye al club solo si el acta oficial muestra como equipo «POWERLIFTING CANTABRIA» o una de sus siglas. En las actas aparecen cinco: **PCAN** (la habitual; el propio acta del Absoluto 2025 incluye la leyenda «PCAN = POWERLIFTING CANTABRIA»), **PCANT**, **PCANTA**, **PWCANT** y **POWCAN**. No se ha atribuido ningún resultado por lugar de nacimiento ni de residencia. Los atletas de otros clubes cántabros (por ejemplo, Young Ambition Cantabria o Team Elitetrainer Cantabria) no se han incluido.

## Resultado

| | |
|---|---|
| Atletas identificados | 49 (20 mujeres y 29 hombres) |
| Competiciones | 32 (29 de la AEP y 3 internacionales de la EPF) |
| Participaciones | 153 |
| Podios individuales | 70 (2023: 9, 2024: 19, 2025: 21, 2026: 21) |
| Récords de España vigentes | 3 |

El inventario completo, con enlace a cada acta, está en `data/resultados.csv` y `data/competiciones.csv`. La página «Fuentes y método» de la web los lista.

### Logros principales verificados

- **Elena Del Pueyo López** (-52 kg): campeona de España junior 2025, campeona de España absoluta 2025 y 2026, bronce en el Campeonato de Europa Junior Classic 2025 (EPF) y récords de España junior en sentadilla (142,5 kg) y total (392,5 kg).
- **Soraya Alonso Sierra** (-47 kg): campeona de España junior 2026.
- **María García Fernández** (-52 kg, Master 1): campeona de España máster 2023, ganadora de la Copa de España Masters 2024 y séptima en el Europeo Masters 2024.
- **Manuel Montoya Yepes** (Master 1): campeón de España máster en -74 kg (2023), segundo en la Copa de España Masters 2024 en -66 kg y récord de España Master I de press banca en -66 kg (120 kg).
- **Álvaro Manso Rubín** (-93 kg): noveno en la Copa Universitaria Europea 2024.
- Por clubes: 2.º masculino máster en el Campeonato de España Masters 2023; 2.º femenino y 2.º masculino en la Copa de España Masters 2024; 3.º masculino en el regional de Cordovilla 2025; 5.º femenino en el Absoluto 2026, entre otros.

## Datos pendientes o no verificables

1. **Bronce en press banca de Álvaro Manso en la Copa Universitaria Europea 2024**: no aparece en las fuentes consultadas (OpenPowerlifting solo registra la clasificación de total). Se muestra como pendiente.
2. **Campeonas por equipos femenino del Noroeste zona 2 en 2026**: no se ha encontrado la clasificación por clubes que lo confirme en las actas de 2026. Se muestra como pendiente.
3. **Diferencia en el número de podios**: el recuento del club (2023: 8, 2024: 22, 2025: 23, 2026: 26) no coincide con el obtenido de las actas (9, 19, 21, 21). Posibles causas: podios en campeonatos de press banca o peso muerto sueltos, podios por clubes o por categorías de edad dentro de un mismo campeonato, o actas que no se han podido leer (punto 5). Conviene revisarlo con el recuento interno del club.
4. **Desglose por movimientos**: en algunas actas en Excel los intentos nulos no llevan signo negativo. En 15 casos se completó el desglose con OpenPowerlifting comprobando que el total coincide; en 2 (Álvaro Manso, Tierras del Cid 2023; Lucía Morón, Absoluto 2026) solo se publica el total.
5. **Actas no legibles**: los PDF de la Copa Andaluza 2026 y del Campeonato de España Sub-junior 2026 son imágenes sin texto. Varias competiciones de 2026 (Copa de España en Poblete, Regional Noroeste 1, etc.) no muestran atletas del club en las actas consultadas.
6. **Nombres**: algunas actas escriben el mismo nombre de varias formas («Manso Rubi» y «Manso Rubin», «Santamaria Benezo» y «Santamaria Menezo», «Konstatin» y «Konstantin»). Se han unificado; las tildes se han añadido en los nombres y apellidos de uso común. Conviene que cada atleta revise cómo quiere aparecer.
7. **Fotografías**: no se ha usado ninguna. La web está preparada para añadir las que el club tenga autorizadas.
8. **Categorías de edad**: se calculan con el año de nacimiento del acta según el reglamento IPF; el año no se publica.
