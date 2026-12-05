# KIRIW · показ на выставке

Два авторских сайта с отдельными адресами и общей панелью показа.

- [Панель показа](https://perihk.github.io/kiriw-landscape/) открывает сайты и даёт прямую ссылку или QR для каждого.
- [Кромка](https://perihk.github.io/kiriw-landscape/studio/) показывает точки проекта, сравнение сезонов и черновик брифа.
- [Партия](https://perihk.github.io/kiriw-landscape/nursery/) показывает наличие на дату. Для четырёх недостающих гортензий можно применить вариант в другом контейнере и собрать черновик запроса.

## Локальный запуск

```sh
python3 -m http.server 8153 --bind 127.0.0.1 --directory dist
```

[Открыть панель](http://127.0.0.1:8153/). Сборка не требуется. Данные и черновики обрабатываются прямо в браузере.

GitHub Pages раздаёт `dist/` из корня ветки `codex/github-pages`. После обновления исходной ветки:

```sh
git subtree push --prefix=dist origin codex/github-pages
```

[Кадры и промпты ImageGen](IMAGE-PROMPTS.md)
