import { useEffect, useLayoutEffect, useRef, useState } from 'react'

let nextDomId = 1
const domIds = new WeakMap()
const lifecycleStats = new Map()

function getDomId(node) {
  if (!domIds.has(node)) {
    domIds.set(node, `dom-${nextDomId}`)
    nextDomId += 1
  }

  return domIds.get(node)
}

function getStats(scope) {
  if (!lifecycleStats.has(scope)) {
    lifecycleStats.set(scope, {
      currentDomId: 'not mounted',
      lastRemovedDomId: '-',
      mounts: 0,
      unmounts: 0,
    })
  }

  return lifecycleStats.get(scope)
}

function useRenderCount() {
  return ++useRef(0).current
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function MeasuredDomBox({ scope, title, tone }) {
  const boxRef = useRef(null)
  const renderCount = useRenderCount()
  const stats = getStats(scope)
  const [domId, setDomId] = useState(stats.currentDomId)

  useLayoutEffect(() => {
    const id = getDomId(boxRef.current)
    const nextStats = getStats(scope)

    nextStats.currentDomId = id
    nextStats.mounts += 1
    setDomId(id)
    console.log(`${title}: смонтирован ${id}`)

    return () => {
      nextStats.currentDomId = 'not mounted'
      nextStats.lastRemovedDomId = id
      nextStats.unmounts += 1
      console.log(`${title}: размонтирован ${id}`)
    }
  }, [])

  return (
    <div ref={boxRef} className={`dom-box ${tone}`} data-dom-id={domId}>
      <h3>{title}</h3>
      <Metric label="Текущий DOM-узел" value={domId} />
      <Metric label="Рендеров компонента" value={renderCount} />
      <Metric label="Монтирований в этом слоте" value={stats.mounts} />
      <Metric label="Размонтирований в этом слоте" value={stats.unmounts} />
      <Metric label="Последний удаленный DOM-узел" value={stats.lastRemovedDomId} />
    </div>
  )
}

function FirstComponent(props) {
  return <MeasuredDomBox {...props} title="Первый компонент" tone="first" />
}

function SecondComponent(props) {
  return <MeasuredDomBox {...props} title="Второй компонент" tone="second" />
}

function ControllerWithComponentProp({
  title,
  description,
  state,
  someOtherComp,
  someOtherComp2,
  scopePrefix,
}) {
  const controllerRenderCount = useRenderCount()
  const SelectedComponent = state === 1 ? someOtherComp : someOtherComp2

  return (
    <section className="case-panel">
      <header>
        <h2>{title}</h2>
        <p>{description}</p>
      </header>
      <Metric label="Рендеров Controller" value={controllerRenderCount} />
      <Metric label="Активный state" value={state} />
      <SelectedComponent
        scope={`${scopePrefix}-state-${state}`}
      />
    </section>
  )
}

function ControllerWithRenderFunction({
  title,
  description,
  state,
  someOtherComp,
  someOtherComp2,
}) {
  const controllerRenderCount = useRenderCount()
  const renderFunctionCallCount = useRef(0)
  const renderSelected = state === 1 ? someOtherComp : someOtherComp2

  renderFunctionCallCount.current += 1

  return (
    <section className="case-panel">
      <header>
        <h2>{title}</h2>
        <p>{description}</p>
      </header>
      <Metric label="Рендеров Controller" value={controllerRenderCount} />
      <Metric label="Вызовов render-функции" value={renderFunctionCallCount.current} />
      <Metric label="Активный state" value={state} />
      {renderSelected()}
    </section>
  )
}

function App() {
  const [parentTick, setParentTick] = useState(0)
  const [state, setState] = useState(1)
  const [time, setTime] = useState(new Date())
  const parentRenderCount = useRenderCount()

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTime(new Date())
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [])

  return (
    <main>
      <section className="toolbar">
        <div>
          <h1>Демо пересоздания DOM в React</h1>
          <p>
            Рендеров App: <strong>{parentRenderCount}</strong>
          </p>
          <p>
            State со временем: <strong>{time.toLocaleTimeString()}</strong>
          </p>
        </div>
        <div className="actions">
          <button onClick={() => setParentTick((tick) => tick + 1)}>
            Ререндер App: {parentTick}
          </button>
          <button
            className={state === 1 ? 'active' : ''}
            onClick={() => setState(1)}
          >
            state = 1
          </button>
          <button
            className={state === 2 ? 'active' : ''}
            onClick={() => setState(2)}
          >
            state = 2
          </button>
        </div>
      </section>

      <section className="summary">
        <p>
          Нажми <strong>Ререндер App</strong> или просто подожди обновления
          времени, не меняя <strong>state = 1/2</strong>. Если id DOM-узла
          изменился, React удалил старый DOM-элемент и смонтировал новый. Если id
          остался тем же, React только перерендерил компонент и обновил уже
          существующий DOM.
        </p>
      </section>

      <section className="grid">
        <ControllerWithComponentProp
          title="1. Component prop, стабильный тип компонента"
          description="Controller получает FirstComponent/SecondComponent как типы компонентов."
          state={state}
          someOtherComp={FirstComponent}
          someOtherComp2={SecondComponent}
          scopePrefix="stable-component-prop"
        />

        <ControllerWithComponentProp
          title="2. Component prop, inline-функция как тип компонента"
          description="Controller рендерит функцию как <SelectedComponent />. Новая функция означает новый тип компонента."
          state={state}
          someOtherComp={(props) => <FirstComponent {...props} />}
          someOtherComp2={(props) => <SecondComponent {...props} />}
          scopePrefix="inline-component-prop"
        />

        <ControllerWithRenderFunction
          title="3. Render function prop, inline-стрелка"
          description="Controller вызывает функцию. Функция новая на каждом рендере, но пока state не меняется, она возвращает тот же тип компонента."
          state={state}
          someOtherComp={() => (
            <FirstComponent
              scope="inline-render-function-state-1"
            />
          )}
          someOtherComp2={() => (
            <SecondComponent
              scope="inline-render-function-state-2"
            />
          )}
        />
      </section>

      <section className="notes">
        <h2>На что смотреть</h2>
        <p>
          Кейс 2 пересоздает DOM-узел на каждом ререндере App, потому что
          inline-стрелка используется как React component type.
        </p>
        <p>
          Кейс 3 не пересоздает DOM-узел при ререндере App, пока state остается
          тем же. Стрелочная функция создается заново, но React согласует
          возвращенный <code>FirstComponent</code> или <code>SecondComponent</code>.
        </p>
        <p>
          Переключение state между 1 и 2 пересоздает DOM во всех кейсах, потому
          что выбранный тип компонента меняется между <code>FirstComponent</code>
          и <code>SecondComponent</code>.
        </p>
      </section>
    </main>
  )
}

export default App
