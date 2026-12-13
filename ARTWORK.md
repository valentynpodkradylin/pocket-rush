# Pocket Rush

## Материалы и освещение

Сборка включает следующие исходные файлы из библиотеки [Poly Haven](https://polyhaven.com/). Все перечисленные ниже материалы доступны по [CC0](https://polyhaven.com/license). При запуске игры загрузки с внешних сайтов не требуются.

| Источник | Встроенные файлы | Применение |
| --- | --- | --- |
| [Worn Asphalt](https://polyhaven.com/a/worn_asphalt) | worn_asphalt_diff_1k.jpg и worn_asphalt_nor_gl_1k.jpg | Цвет и рельеф дорожного покрытия |
| [Sparse Grass](https://polyhaven.com/a/sparse_grass) | sparse_grass_diff_1k.jpg | Газон под трёхмерными травинками |
| [Wooden Floor 02](https://polyhaven.com/a/wooden_floor_02) | wooden_floor_02_diff_1k.jpg и wooden_floor_02_nor_gl_1k.jpg | Настилы и ограждения |
| [Brick Wall 09](https://polyhaven.com/a/brick_wall_09) | brick_wall_09_diff_1k.jpg и brick_wall_09_nor_gl_1k.jpg | Кирпичные фасады |
| [Kloppenheim 05](https://polyhaven.com/a/kloppenheim_05_puresky) | kloppenheim_05_puresky_2k.hdr | Дневное небо и освещение |
| [Rosendal Park Sunset](https://polyhaven.com/a/rosendal_park_sunset_puresky) | rosendal_park_sunset_puresky_1k.hdr | Закат и отражения |

Файлы sunset.jpg и storm.jpg сняты в фоторежиме игры на трассах «Летний проезд» и «Ночной квартал».

## Иллюстрации

Оба рисунка созданы встроенным инструментом ImageGen для этой игры. Они хранятся в исходниках и встроены в автономный HTML. Интерфейс, логотип и трёхмерные модели сделаны кодом.

Изображения `tracks.jpg`, `playgrounds.jpg`, `garage.jpg` и `postcards.jpg` собраны из кадров самой игры. Первые три показывают маршруты и гараж в README, последнее используется в меню выбора трасс.

## cover.png

Фон главного меню

Use case: stylized-concept. Create a finished 16:9 landscape widescreen KEY ART BACKGROUND for the main menu of an ORIGINAL classic late-90s PC arcade RC racing game reimagined as a gorgeous modern console remaster. Render ONLY the richly detailed edge-to-edge illustration. NO title or letters or UI.
Setting: INSIDE a huge toy store, down on the reflective polished cyan and ivory tiled vinyl floor between towering store shelves full of bright toy packaging, with overhead fluorescent strip lights, strings of colorful triangular pennants crossing overhead, distant colorful balloons, a few very oversized toy building bricks. Motion perspective. Strong sense of the miniature scale of the racing cars.
Composition critical: the left 40 percent of the frame is quiet, out-of-focus cool deep BLUE store shelving and streaking reflective blue floor, reserved for UI to be added later (keep painting the entire scene naturally, absolutely no graphics). Hero is ENTIRELY ON RIGHT 60 PERCENT. On the right a striking detailed fire engine red and vermilion-orange RC off-road racing buggy with angular yellow and white lightning racing stripes, white racing number 07 on side, dark tinted windscreen, wide big BLACK rear airfoil with red accents, thin flexible whip radio antenna with tiny orange tip, exposed chrome coil spring shocks on red suspension, chunky caricature oversized black knobby rubber tires with glossy black deep rims and chrome and yellow ring accents, bright headlamps. Original design, tough, powerful, energetic. The very large hero buggy is in a drift, front three-quarter view facing toward the viewer and slightly left, centered at x=70%, y=57%, occupies from x=42% to x=97%, all four tires in frame, lower edge of tire at y=81%, ample floor margin under it with reflection. Camera at tire height, slight dutch angle. A much smaller rival blue RC car in the middle distance around x=44% y=49%. A few tiny orange sparks flying from under rear tire and a little tire smoke right edge.
Style: beautifully art-directed, premium vibrant stylized 3D CG game box art, high-end toy photography, sharp detailed hero, soft background with dynamic directional speed blur, deep cobalt blue shadows, crisp bright sun-warm reflections from store windows high in background right, dramatic contrast, vivid rich saturated color. No humans, no anthropomorphic features, no brands, no readable writing anywhere except 07, no logos, NO typography, no watermark, no border, no interface. Size 2048x1152.

## boxes.png

Текстуры упаковок игрушек

Use case: stylized-concept. A print-ready texture atlas of 16 distinct illustrated toy package FRONT COVER DESIGNS. Square image, organized as EXACTLY 4 columns and 4 rows edge to edge, each cover is an equal SQUARE 25 percent of width and height, no margins, no spaces, no separators, no cropping, perfectly aligned straight orthographic flat print mechanical grid. Each square is the complete colorful front face ART of a different classic 1990s toy box. Authentic polished retro painted colorful mini illustrations and short quirky punchy toy wordmarks at top-left, visual action, thick juicy designs readable at a distance and a single very large hero toy on each cover with a highly saturated boldly colored background and graphic swooshes/beams/stars; varied primary colors. Row one: red vintage racing car on blue, happy gold teddy bear on pink, blue rocket on yellow, cute toy steam train on red. Row two: friendly green dinosaur on yellow, a metal toy robot on blue, colorful building bricks on red, a yellow toy construction truck on green. Row three: biplane on turquoise, red off-road RC buggy on orange, a white bunny on purple, yellow submarine on blue. Row four: a castle play set on pink, a cartoon astronaut on purple, a racing motorbike on red, a soccer ball on grass green. Original designs only, no real brands, no copyrighted characters, no watermark. Flat square front artwork only. The designs meet edge to edge with no white space. NOT physical 3D boxes, NOT a shelf, no perspective.
## Визуальные ориентиры для машин

Машины построены в bodywork.js. Геометрия, рисунки кузовов и колёс создаются в игре программно. Для пропорций и деталей использованы три предоставленных кадра и следующие ориентиры.

- Расположение машин и ощущение масштаба — [кадры классической игры в GameStar](https://www.gamestar.de/galerien/re_volt%2C136322.html).
- Открытая подвеска багги — [Team Associated RC10](https://hobbystation.co.nz/team-associated-rc10-40th-anniversary-1-10-electric-2wd-buggy-kit-green-limited-edition/).
- Геометрия внедорожных колёс и оклейка кузова — [HPI Jumpshot](https://motionrc.com/products/hpi-racing-jumpshot-v2-toyo-tires-edition-1-10-scale-2wd-short-course-truck-rtr-hpi160267).
- Арки, гоночные номера и антикрыло — [раллийная модель Tamiya](https://www.ricardo.ch/de/a/tamiya-xv-02-pro-lancia-delta-hf-integrale-martini-1241507256/).

Внешние иллюстрации и готовые модели из этих источников в сборку не включены.
