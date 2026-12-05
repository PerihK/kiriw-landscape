---
name: "KIRIW · показ на выставке"
description: "Кромка, Партия и панель для показа."
colors:
  studio-forest: "#1b2c25"
  studio-night: "#181f1b"
  studio-accent: "#e4edaa"
  studio-on-dark: "#e6ebdf"
  studio-ink: "#1d2b24"
  studio-muted: "#475a4d"
  studio-rule: "#9caa9e"
  studio-paper: "#eeece2"
  studio-ivory: "#fffaf0"
  studio-button: "#f1e7c9"
  studio-gold: "#d7bc83"
  studio-dark-footer: "#1f3025"
  nursery-paper: "#f7f5ea"
  nursery-light: "#fffdf4"
  nursery-ink: "#271d19"
  nursery-muted: "#57463d"
  nursery-rule: "#a79e84"
  nursery-field: "#e6ed9e"
  nursery-dark-field: "#343529"
  nursery-action: "#5a2920"
  nursery-shortage: "#912d1d"
  nursery-flow: "#e9e6d3"
  panel-paper: "#191a1d"
  panel-ink: "#fbfaf6"
  panel-muted: "#cccbd1"
  panel-rule: "#616167"
  panel-action: "#f0eeff"
typography:
  body:
    fontFamily: "Golos, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.53
  studio-display:
    fontFamily: "Prata, Georgia, serif"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-.04em"
  nursery-display:
    fontFamily: "Golos, system-ui, sans-serif"
    fontWeight: 790
    lineHeight: 0.96
    letterSpacing: "-.036em"
rounded:
  square: "0"
spacing:
  page-inset: "clamp(17px, 4vw, 68px)"
  section: "clamp(58px, 8.3vw, 126px)"
components:
  studio-button:
    backgroundColor: "{colors.studio-accent}"
    textColor: "#17231d"
    height: "48px"
  nursery-button:
    backgroundColor: "{colors.nursery-action}"
    textColor: "#fff9ee"
    height: "48px"
  panel-button:
    backgroundColor: "{colors.panel-action}"
    textColor: "#1b1930"
    height: "48px"
---

# Дизайн KIRIW

## Overview

«Кромка» показывает три авторских проекта через отдельные разборы и прокручиваемую прогулку по лесному саду. «Партия» начинается с растений и ведёт в рабочую ведомость. Общая панель нужна для выбора адреса и обмена ссылкой на выставке.

## Colors

У «Кромки» тёмный лесной фон, тёплая бумага и золото для активных точек. «Партия» использует зеленовато-жёлтый первый экран, коричневое действие и красноватый сигнал нехватки. Панель использует тёмные нейтральные поверхности.

## Typography

Golos — основной текст и управление во всех трёх интерфейсах. Вывеска, подписи прогулки и новые редакционные блоки на главной «Кромки» используют Unbounded. Prata применяется в карточках садов и на внутренних страницах «Кромки». Тяжёлый Golos задаёт заголовки «Партии».

## Layout

Главную «Кромки» открывает архитектурный разворот с вертикальным корешком, фотографией и короткой подписью внизу. У портретных экранов отдельная обрезка обложки. В портфолио первый проект крупнее двух других. Один жест прокрутки переключает один кадр прогулки целиком. После неё посетитель может изучить макет сада и перейти к брифу. Страницы проектов используют цвет отдельного материала и интерактив по теме участка. На странице питомника за обложкой следует ведомость и объяснение, какие параметры получает менеджер.

## Components

Граница сезона управляется касанием и клавиатурой. Остатки обновляются сразу при выборе даты, количества и варианта замены. Черновики можно редактировать и копировать. QR в панели ведёт по адресу выбранной демонстрации.
