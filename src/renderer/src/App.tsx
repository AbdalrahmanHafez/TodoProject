import TopBar from './components/TopBar'
import CoreApp from './CoreApp'

const electron = window.electron

function App(): JSX.Element {
  return (
    <div>
      <TopBar />
      <CoreApp />
    </div>
  )
}

export default App
