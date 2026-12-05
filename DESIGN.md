---
name: "KIRIW · Сад в разрезе"
description: "Выставочное портфолио с садом в разрезе на ультрамарине."
colors:
  blue: "#1829d4"
  blue-hover: "#1322ad"
  blue-soft: "#dce1ff"
  blue-outline: "#b7c0ff"
  blue-ink-soft: "#edf0ff"
  outline-hover: "#e8ebfb"
  paper: "#efede5"
  white: "#faf8f1"
  ink: "#161712"
  muted: "#4a4b41"
  rule: "#a4a296"
  shortage: "#933111"
  shortage-track: "#e3c3b4"
  disabled-paper: "#d0cfc4"
  disabled-ink: "#454639"
typography:
  display:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: "clamp(3.55rem, 6.3vw, 6rem)"
    fontWeight: 860
    lineHeight: 0.91
    letterSpacing: "-.031em"
  headline:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 5.8vw, 6rem)"
    fontWeight: 780
    lineHeight: 0.97
    letterSpacing: "-.032em"
  title:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: "clamp(1.28rem, 2.2vw, 1.88rem)"
    fontWeight: 780
    lineHeight: 1.1
    letterSpacing: "-.032em"
  body:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.53
  label:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: ".875rem"
    fontWeight: 400
  action:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: ".93rem"
    fontWeight: 650
    lineHeight: 1.24
rounded:
  square: "0"
spacing:
  gutter: "clamp(16px, 3vw, 52px)"
  pace: "clamp(64px, 8.6vw, 144px)"
  action-gap: "8px"
  content-max: "1580px"
components:
  button-blue:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    padding: ".66rem 1.12rem"
  button-blue-hover:
    backgroundColor: "{colors.blue-hover}"
  button-border:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    padding: ".66rem 1.12rem"
  button-border-hover:
    backgroundColor: "{colors.outline-hover}"
    textColor: "{colors.blue}"
  button-paper:
    backgroundColor: "{colors.white}"
    textColor: "{colors.blue}"
    typography: "{typography.action}"
    padding: ".66rem 1.12rem"
  button-paper-hover:
    backgroundColor: "{colors.blue-soft}"
  button-light-outline:
    backgroundColor: "transparent"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    padding: ".66rem 1.12rem"
  button-light-outline-hover:
    backgroundColor: "{colors.blue-hover}"
  button-disabled:
    backgroundColor: "{colors.disabled-paper}"
    textColor: "{colors.disabled-ink}"
  season-choice:
    backgroundColor: "transparent"
    padding: ".34rem .65rem"
  season-choice-pressed:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
  date-choice:
    padding: ".42rem .9rem"
  date-choice-checked:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
  quantity-button:
    backgroundColor: "transparent"
    width: "44px"
    height: "44px"
    padding: "0"
  quantity-button-hover:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
  draft-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: ".8rem"
    width: "100%"
  project-row:
    padding: "21px 0"
---

# Design System · KIRIW

## Overview

**Визуальный ориентир — «Разрез сада на ультрамарине»**

Сад показан как выставочный образец. Фотография раскрывает грунт и корни, а крупный кириллический гротеск, бумажный фон и тонкие линии собирают работы и интерактивные примеры в одну экспозицию.

- Крупные плотные заголовки и короткие подписи.
- Тёплая бумага, чернильный текст и насыщенный ультрамарин.
- Фотографии крупным планом, прямоугольные поля, ровные горизонтали.

## Colors

### Primary

Ультрамарин `blue` связывает поле фотографии на обложке, ссылки, выбранные состояния и контактный раздел. `blue-hover` затемняет заливку при наведении. `blue-soft`, `blue-outline` и `blue-ink-soft` поддерживают действия и подписи на синем фоне.

### Secondary

`shortage` выделяет текст о дефиците в ведомости. `shortage-track` показывает недостающую долю шкалы, а ультрамарин — доступную.

### Neutral

`paper` задаёт тёплый фон, `white` осветляет ведомость и диалог. `ink` держит заголовки и главные линии, `muted` — второстепенный текст, `rule` — границы строк и полей. `disabled-paper` и `disabled-ink` приглушают недоступные действия.

## Typography

Локальный вариативный Golos Text объявлен как `Golos` с весами 400–900. Заголовок обложки плотнее и тяжелее секционных. Названия ведомости и проектов используют вес 780. Основной текст набран обычным весом с интерлиньяжем 1,53. Подписи мельче и обычно приглушены. Управление использует вес 650, значения количества — табличные цифры.

## Layout

Общий контейнер ограничен 1580 px. Боковое поле растёт от 16 до 52 px, обычный шаг между разделами — от 64 до 144 px. На широком экране обложка делится примерно в пропорции 36:64. Ведомость и клиентские работы используют двухколоночную сетку с более широкой правой частью.

При ширине до 1040 px обложка уплотняется. До 800 px ведомость и клиентские работы складываются в одну колонку. До 760 px обложка идёт сверху вниз в порядке заголовок, вводный текст, отдельный мобильный кадр, две кнопки. До 370 px шапка оставляет знак и ссылку контакта, элементы ведомости и сезонные кнопки уплотняются.

## Elevation & Depth

Глубину создают свет и тени внутри фотографий, смена бумажных фонов и прямоугольные границы. Диалог с QR лежит поверх полупрозрачной тёмно-синей подложки. Появление обложки открывает кадр через обрезку за 0,95 с. При запросе уменьшенного движения переходы, анимация и плавная прокрутка отключаются.

## Shapes

Фотографии, кнопки, поля и рамки прямоугольные. Линии толщиной 1 px очерчивают разделы, разделяют строки и обозначают границы элементов. Верхняя кромка ведомости выделена синей полосой толщиной 5 px.

## Components

- **Действия.** Основная кнопка залита синим, соседняя имеет чернильную рамку. На синем фоне используются светлая плашка и прозрачная кнопка со светлой рамкой. Минимальная высота обычно 49 px, на мобильной обложке 45 px. Фокус выделяется обводкой 2 px, синей на бумаге и светлой на синем.
- **Шапка и клиентские работы.** Знак с синей точкой стоит на общей линии с текстовыми ссылками. Проекты представлены строками с подзаголовком, описанием и подчёркнутой синей ссылкой.
- **Сравнение сезонов.** Снимки совпадают по ракурсу. Нативный ползунок двигает белую линию в 2 px с синей прямоугольной рукояткой. Тёмные подписи обозначают сезоны. Кнопки переключают правый кадр, выбранное состояние залито синим.
- **Ведомость.** Даты оформлены как радиоэлементы со сплошной заливкой в выбранном состоянии. Количество меняется кнопками 44 × 44 px. Черновик остаётся редактируемым в бумажном поле с тонкой рамкой.

## Do's and Don'ts

- Сохранять общую кромку фотографий, набора и горизонтальных линий.
- Повторять числовое значение дефицита текстом рядом со шкалой.
- Сохранять одинаковый ракурс в обоих кадрах сезонного сравнения.
