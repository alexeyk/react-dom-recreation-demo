# Демо пересоздания DOM в React

Демо показывает, когда React переиспользует реальный DOM-узел, а когда удаляет
старый DOM-узел и создает новый.

- Кейс 1 передает стабильные типы компонентов:
  `someOtherComp={FirstComponent}`.
- Кейс 2 передает inline-функции, а Controller рендерит их как component type:
  `someOtherComp={(props) => <FirstComponent {...props} />}`.
- Кейс 3 передает inline render-функции, а Controller вызывает их:
  `someOtherComp={() => <FirstComponent />}`.

Нажми `Ререндер App`, не меняя `state`. Если `Текущий DOM-узел` изменился,
React пересоздал DOM-элемент. Если id остался тем же, React только перерендерил
компонент и обновил существующий DOM.

`App` также каждую секунду обновляет `State со временем` через `setState`, не
меняя `state = 1/2`, поэтому то же поведение видно без нажатия кнопок.

## Локальный запуск

Нужен Node.js и npm.

```bash
npm install
npm run dev
```

После запуска открой:

```txt
http://127.0.0.1:5173/
```

Проверка production-сборки:

```bash
npm run build
```
