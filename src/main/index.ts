import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { readState, writeState } from './utils'
import electronLocalshortcut from 'electron-localshortcut'

const WINDOW_MAIN_WIDTH = 540
const WINDOW_MAIN_HEIGT = 670
const WINDOW_OVRLY_WIDTH = 250
const WINDOW_OVRLY_HEIGT = 130

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: WINDOW_MAIN_WIDTH,
    height: WINDOW_MAIN_HEIGT,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    },

    // titleBarStyle: 'hidden'
    frame: false
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  if (is.dev) mainWindow.webContents.openDevTools()
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  optimizer.registerFramelessWindowIpc()

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)

    // Overlay mode
    let overlayMode = false
    electronLocalshortcut.register(window, 'Ctrl+T', () => {
      console.log('CTRL+T is pressed')

      overlayMode = !overlayMode
      window.webContents.send('overlay-change', overlayMode)

      window.setAlwaysOnTop(overlayMode, 'screen-saver', 1)

      // resize the window
      if (overlayMode) window.setBounds({ width: WINDOW_OVRLY_WIDTH, height: WINDOW_OVRLY_HEIGT })
      else window.setBounds({ width: WINDOW_MAIN_WIDTH, height: WINDOW_MAIN_HEIGT })

      window.setResizable(!overlayMode)

      // window.setWindowButtonVisibility(false) MACONLY
      // window.setMenuBarVisibility(false) the menu bar is not the window bar
      // window.setIgnoreMouseEvents(true, { forward: true })
    })
  })

  // IPC
  ipcMain.on('ping', () => console.log('pong'))
  ipcMain.handle('writeState', (_event, data) => writeState(data))
  ipcMain.handle('readState', () => readState())

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
