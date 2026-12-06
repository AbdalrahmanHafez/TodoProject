// import { useState } from "react";
// import reactLogo from "./assets/react.svg";
// import viteLogo from "/vite.svg";

import { Divider } from './components/Divider'
import { useEffect, useReducer, useRef, useState } from 'react'
import Button from './components/Button'
import Input from './components/Input'
import ReorderableList from './components/ReorderableList'
import TopBar from './components/TopBar'
import TimeInputModal from './components/TimeInputModal'
import { miliesToHMS, miliesToTimeHM } from './utils'

const electron = window.electron

const writeState = (state: State) => {
  return electron.ipcRenderer.invoke('writeState', state)
}

const readState = () => {
  return electron.ipcRenderer.invoke('readState', null)
}
const hm_formatter = ({ h, m }) => `${h == '00' ? '' : h + 'h'} ${m == '00' ? '' : m + 'm'}`

const settings = {
  pomo_unit_time: 30,
  break_time: 5,
  break_long_time: 10,
  break_long_pomodoros: 4
}

type Task = {
  text: string
  count: number
  totalCount: number
}

type TaskDone = Task & {
  doneAt: number
}

const Tasks: Task[] = [
  { text: 'study AI', count: 1, totalCount: 1 },
  { text: 'study React', count: 2, totalCount: 2 }
]

enum clock_status {
  counting = 'Counting',
  stopped = 'Stopped'
}

type State = {
  clock: {
    status: clock_status
    delayed_now: number
  }
  tasks: Task[]
  tasks_done: TaskDone[]
  break_timer: number // in minutes
  pomodoros_done: number // completed units of pomodoros
}

const state: State = {
  clock: { status: clock_status.stopped, delayed_now: Date.now() },
  tasks: Tasks,
  tasks_done: [],
  break_timer: 0,
  pomodoros_done: 0
}

type ReducerAction =
  | { type: 'init_state'; state: State }
  | { type: 'clock_tick' }
  | { type: 'clock_toggle_play_pause' }
  | { type: 'task_count_add'; idx: number }
  | { type: 'task_count_dec'; idx: number }
  | { type: 'task_add'; text: string }
  | { type: 'done_button_press' }
  | { type: 'reorder_tasks'; newTasksOrdered: Task[] }
  | { type: 'reset_current_task_time' }
  | { type: 'clear_all_tasks' }
  | { type: 'set_task_minutes'; idx: number; minutes: number }

const stateReducer = (state: State, action: ReducerAction) => {
  console.log('State reducer', action)

  let newState

  const isBreakMode = state.break_timer > 0

  switch (action.type) {
    case 'init_state': {
      return action.state
    }

    case 'clock_tick': {
      const new_state = {
        ...state,
        clock: { ...state.clock },
        tasks: state.tasks.map((t) => ({ ...t }))
      }

      const new_delayed_now = Date.now()
      // update  delayed now
      new_state.clock.delayed_now = new_delayed_now

      if (state.clock.status === clock_status.counting) {
        if (isBreakMode)
          new_state.break_timer -= (new_delayed_now - state.clock.delayed_now) / (1 * 60 * 1000)
        else if (state.tasks[0]) {
          // Update current task count
          new_state.tasks[0].count -=
            (new_delayed_now - state.clock.delayed_now) / (settings.pomo_unit_time * 60 * 1000)

          // Should break?
          const fullUnits = Math.ceil(state.tasks[0].count) - Math.ceil(new_state.tasks[0].count)
          if (fullUnits > 0) {
            new_state.pomodoros_done += fullUnits
            const isLongBreak = new_state.pomodoros_done % settings.break_long_pomodoros === 0

            new_state.break_timer = isLongBreak ? settings.break_long_time : settings.break_time
          }
        }
      }
      return new_state
    }

    case 'clock_toggle_play_pause': {
      if (state.clock.status === clock_status.stopped)
        newState = {
          ...state,
          clock: {
            ...state.clock,
            status: clock_status.counting
          }
        }
      else if (state.clock.status === clock_status.counting)
        newState = {
          ...state,
          clock: {
            ...state.clock,
            status: clock_status.stopped
          }
        }
      else throw new Error('Unhandled clock status')
      break
    }

    case 'task_count_add': {
      newState = {
        ...state,
        tasks: state.tasks.map((task, idx) =>
          action.idx === idx
            ? {
                ...task,
                count: task.count + 1,
                totalCount: task.totalCount + 1
              }
            : task
        )
      }

      break
    }

    case 'task_count_dec': {
      newState = { ...state, tasks: [...state.tasks] }
      newState.tasks[action.idx] = { ...state.tasks[action.idx] }

      newState.tasks[action.idx].count -= 1
      newState.tasks[action.idx].totalCount -= 1

      if (newState.tasks[action.idx].count <= 0) {
        // remove task
        newState.tasks.splice(action.idx, 1)

        // pause clock
        newState.clock = {
          ...state.clock,
          status: clock_status.stopped
        }
      }
      break
    }

    case 'task_add': {
      newState = {
        ...state,
        tasks: [...state.tasks, { text: action.text, count: 1, totalCount: 1 }]
      }
      break
    }

    case 'done_button_press': {
      newState = {
        ...state,
        tasks: [...state.tasks],
        tasks_done: [...state.tasks_done],
        break_timer: 0
      }

      if (!isBreakMode && state.tasks.length !== 0)
        newState.tasks_done.push({
          ...(newState.tasks.shift() as Task),
          doneAt: Date.now()
        })

      break
    }

    case 'reorder_tasks': {
      newState = {
        ...state,
        tasks: action.newTasksOrdered
      }
      break
    }

    case 'reset_current_task_time': {
      if (isBreakMode || state.tasks.length === 0) return state
      newState = {
        ...state,
        tasks: [
          { ...state.tasks[0], count: Math.ceil(state.tasks[0].count) },
          ...state.tasks.slice(1)
        ]
      }
      break
    }

    case 'clear_all_tasks': {
      newState = { ...state, tasks: [], tasks_done: [], break_timer: 0, pomodoros_done: 0 }
      break
    }

    case 'set_task_minutes': {
      newState = {
        ...state,
        tasks: state.tasks.map((task, idx) =>
          action.idx === idx
            ? {
                ...task,
                count: action.minutes / settings.pomo_unit_time
              }
            : task
        )
      }
      break
    }

    default:
      throw new Error('Unhandled action type ' + (action as ReducerAction).type)
      return state
  }

  if (
    [
      'clock_toggle_play_pause',
      'task_count_add',
      'task_count_dec',
      'task_add',
      'done_button_press',
      'reorder_tasks',
      'reset_current_task_time',
      'clear_all_tasks',
      'set_task_minutes'
    ].includes(action.type)
  ) {
    console.log('Writing state')
    writeState(newState)
  }

  return newState
}

function App(): JSX.Element {
  console.log('RENDER')

  const [stateData, dispatch] = useReducer(stateReducer, state)
  const [isLoading, setIsLoading] = useState(true)
  const [overlayMode, setOverlayMode] = useState(false)
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false)
  const [TimeModalSelectedTaskIndex, setTimeModalSelectedTaskIndex] = useState<number | null>(null)

  // UI
  const taskAddInput = useRef<HTMLInputElement>(null)

  // Load saved state
  useEffect(() => {
    const loadSavedState = async () => {
      try {
        const savedState = await readState()
        console.log('Read state', savedState)

        if (savedState) dispatch({ type: 'init_state', state: savedState })
      } catch (error) {
        console.error('Failed to load state:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSavedState()
  }, [])

  // Toggle overlaymode
  useEffect(() => {
    const onverlayListener = 'overlay-change'
    electron.ipcRenderer.on(onverlayListener, (_event, data) => {
      setOverlayMode(data)
    })

    return () => {
      electron.ipcRenderer.removeAllListeners(onverlayListener)
    }
  }, [])

  const taskCountAdd = (idx: number) => {
    dispatch({ type: 'task_count_add', idx })
  }

  const taskCountDec = (idx: number) => {
    dispatch({ type: 'task_count_dec', idx })
  }

  const taskAdd = () => {
    if (!taskAddInput.current || !taskAddInput.current?.value) return

    dispatch({ type: 'task_add', text: taskAddInput.current.value })
  }

  useEffect(() => {
    // Delayed Now
    console.log('UseEffect Setting delayed now interval')
    const interval = setInterval(() => {
      dispatch({ type: 'clock_tick' })
    }, 900)

    return () => clearInterval(interval)
  }, [])

  const btnClockStartPause = () => {
    dispatch({ type: 'clock_toggle_play_pause' })
  }

  const btnDoneClick = () => {
    dispatch({ type: 'done_button_press' })
  }

  const tasksFinishTime = (() => {
    const finishTimes: number[] = []
    let sum_milisec = 0
    let startTime = Date.now()
    let longBreakCounter = 0
    // we're overtime
    if (stateData.tasks[0] && stateData.tasks[0].count < 0) {
      startTime += -1 * stateData.tasks[0].count * settings.pomo_unit_time * 60 * 1000
    }

    stateData.tasks.forEach((t) => {
      // time of task itself
      sum_milisec += t.count * settings.pomo_unit_time * 60 * 1000

      // time of breaks
      const breaks = Math.ceil(t.count)
      for (let i = 0; i < breaks - 1; i++) {
        longBreakCounter += 1
        if (longBreakCounter % settings.break_long_pomodoros === 0) {
          sum_milisec += settings.break_long_time * 60 * 1000
          longBreakCounter = 0
        } else sum_milisec += settings.break_time * 60 * 1000
      }

      // const breaks = Math.ceil(t.count)
      // const longBreaks = Math.floor(breaks / settings.break_long_pomodoros)
      // const shortBreaks = breaks - longBreaks
      // sum_milisec += longBreaks * settings.break_long_time * 60 * 1000
      // sum_milisec += shortBreaks * settings.break_time * 60 * 1000

      finishTimes.push(sum_milisec)

      longBreakCounter += 1
      if (longBreakCounter % settings.break_long_pomodoros === 0) {
        sum_milisec += settings.break_long_time * 60 * 1000
        longBreakCounter = 0
      } else sum_milisec += settings.break_time * 60 * 1000
    })

    return finishTimes.map((t) => startTime + t)
  })()

  const tasksDoneFinishTime = stateData.tasks_done.map((t) => miliesToTimeHM(t.doneAt))

  const tasksDoneDeltaExpected = stateData.tasks_done.map((t) => {
    const delta = t.count * settings.pomo_unit_time
    return `${delta > 0 ? '+' : ''}${delta.toFixed(0)}`
  })

  const isBreak = stateData.break_timer > 0

  const currentRemainingTime = (() => {
    if (isBreak) return new Date(stateData.break_timer * 60 * 1000).toISOString().substr(14, 5)

    const t = stateData.tasks[0]
    if (!t) return '00:00'

    let a = t.count % 1
    if (a < 0) a = Math.abs(t.count)
    if (t.count % 1 === 0) a = 1

    return new Date(a * settings.pomo_unit_time * 60 * 1000).toISOString().substr(14, 5)
  })()

  if (isLoading) return <p>Loading...</p>

  const isClockRunning = stateData.clock.status === clock_status.counting

  const totalRemainingTime = miliesToHMS(
    tasksFinishTime.length > 0 ? tasksFinishTime[tasksFinishTime.length - 1] - Date.now() : 0
  )

  const btnSetTaskMinutes = (index: number) => {
    setTimeModalSelectedTaskIndex(index)
    setIsTimeModalOpen(true)
  }

  // Replace getTimerBackgroundColor function with getTimerClass
  const getTimerBackgroundClass = () => {
    if (isBreak) return 'bg-(--timer-break)'
    if (!stateData.tasks[0]) return 'bg-(--timer-paused)'
    if (stateData.tasks[0].count < 0) return 'bg-(--timer-overtime)'
    if (isClockRunning) return 'bg-(--timer-counting)'
    return 'bg-(--timer-paused)'
  }

  const totalDoneDuration = hm_formatter(
    miliesToHMS(
      stateData.tasks_done.reduce(
        (p, t) => p + (t.totalCount - t.count) * settings.pomo_unit_time * 60 * 1000,
        0
      )
    )
  )

  const tasksDuration = stateData.tasks.map((t) => {
    return hm_formatter(miliesToHMS(t.count * settings.pomo_unit_time * 60 * 1000))
  })

  const tasksDoneDuration = stateData.tasks_done.map((t) => {
    return hm_formatter(miliesToHMS((t.totalCount - t.count) * settings.pomo_unit_time * 60 * 1000))
  })

  // RENDER

  // Overlay mode
  if (overlayMode) {
    return (
      <div
        className={`h-screen flex flex-col items-center justify-center flex-1 ${getTimerBackgroundClass()}`}
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="ml-2 self-start text-slate-100">{stateData.tasks[0]?.text}</div>
        <div className="text-white text-7xl font-light mb-1 tracking-wider font-mono">
          {currentRemainingTime}
        </div>
        <div
          className="flex w-full mt-auto"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <button
            onClick={btnClockStartPause}
            className="cursor-pointer text-white flex-1 px-8 py-1 hover:bg-[#66666656] transition-colors"
          >
            {isClockRunning ? 'PAUSE' : 'RESUME'}
          </button>
          <button
            onClick={btnDoneClick}
            className="cursor-pointer text-white flex-1 px-8 py-1 hover:bg-[#66666656] transition-colors"
          >
            DONE
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <TopBar />
      <div
        className={`flex flex-col gap-2 p-2 text-center relative ${getTimerBackgroundClass()} shrink-0`}
      >
        <button
          className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center text-white/20 hover:bg-white/10 rounded-full transition-colors"
          onClick={() => {
            dispatch({ type: 'reset_current_task_time' })
          }}
        >
          ↺
        </button>
        <div className="flex items-center justify-center text-white text-7xl font-normal tracking-wider">
          <h1>{currentRemainingTime}</h1>
        </div>

        <div className="text-slate-100">{stateData.tasks[0]?.text}</div>

        <Button onClick={btnClockStartPause}>{isClockRunning ? 'Pause' : 'Resume'}</Button>
        <Button onClick={btnDoneClick}>Done</Button>
      </div>

      <div
        className="overflow-y-auto scrollbar-hide"
        style={
          {
            scrollbarWidth: 'none'
          } as React.CSSProperties
        }
      >
        <div className="flex flex-col gap-2">
          <Divider
            text={`TODO ${stateData.tasks.reduce((p, c) => p + c.count, 0).toFixed(1)} / ${hm_formatter(totalRemainingTime)}`}
          />

          <div className="flex gap-2 px-3">
            <Input ref={taskAddInput} className="w-full" placeholder="Do something cool"></Input>
            <Button onClick={taskAdd}>Add</Button>
          </div>
          <ReorderableList
            items={stateData.tasks}
            onReorder={(newOrder: Task[]) => {
              console.log('New order', newOrder)
              dispatch({ type: 'reorder_tasks', newTasksOrdered: newOrder })
            }}
            renderItem={(task, index, { onMouseDown }) => (
              <div
                className="flex items-center p-2 pl-10 border border-gray-100 my-1 cursor-move"
                onMouseDown={onMouseDown}
                style={{
                  userSelect: 'none'
                }}
              >
                <p className="text-lg font-medium">{task.text}</p>
                <div className="flex ml-auto gap-2 items-center">
                  <p>{miliesToTimeHM(tasksFinishTime[index])}</p>
                  <p>{tasksDuration[index]}</p>
                  <p>{task.count.toFixed(1)}</p>

                  <button
                    onClick={() => btnSetTaskMinutes(index)}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    🕒
                  </button>
                  <Button onClick={() => taskCountAdd(index)}>+</Button>
                  <Button onClick={() => taskCountDec(index)}>-</Button>
                </div>
              </div>
            )}
          />

          <div className="flex flex-col gap-2">
            <Divider text={`DONE ${stateData.pomodoros_done} / ${totalDoneDuration}`} />
            {stateData.tasks_done.map((task, idx) => (
              <div key={idx} className="px-5 flex">
                <p>{task.text}</p>
                <div className="ml-auto flex gap-1">
                  <p>{tasksDoneDuration[idx]}</p>
                  <p>{tasksDoneFinishTime[idx]}</p>
                  <p>{tasksDoneDeltaExpected[idx]}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end p-2">
            <Button onClick={() => dispatch({ type: 'clear_all_tasks' })}>Clear all</Button>
          </div>
        </div>
      </div>

      <TimeInputModal
        isOpen={isTimeModalOpen}
        onClose={() => {
          setIsTimeModalOpen(false)
          setTimeModalSelectedTaskIndex(null)
        }}
        onSubmit={(minutes) => {
          if (TimeModalSelectedTaskIndex !== null) {
            dispatch({
              type: 'set_task_minutes',
              idx: TimeModalSelectedTaskIndex,
              minutes
            })
          }
        }}
      />
    </div>
  )
}

export default App
