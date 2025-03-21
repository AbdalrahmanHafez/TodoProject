const electron = window.electron

const buttonClasses = 'hover:bg-slate-500 px-3'

export default function TopBar() {
  return (
    <div className="flex text-gray-200 w-full h-8 bg-stone-700 overflow-hidden">
      <div
        className="flex-1 flex items-center"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <h1 className="pl-2 text-nowrap">Todo App</h1>
      </div>

      <button
        className={buttonClasses}
        onClick={() => electron.ipcRenderer.send('win:invoke', 'min')}
      >
        &#x2014;
      </button>
      <button
        className={buttonClasses}
        onClick={() => electron.ipcRenderer.send('win:invoke', 'close')}
      >
        &#x2715;
      </button>
    </div>
  )
}
