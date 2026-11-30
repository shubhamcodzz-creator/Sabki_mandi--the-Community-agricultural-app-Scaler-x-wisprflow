import { HashRouter, Routes, Route } from 'react-router-dom'
import { VoiceProvider } from './voice/VoiceProvider'
import { MicFab } from './voice/MicFab'
import { BottomNav } from './components/BottomNav'
import { HomeScreen } from './screens/Home/HomeScreen'
import { ClustersScreen } from './screens/Clusters/ClustersScreen'
import { DealRoomScreen } from './screens/DealRoom/DealRoomScreen'
import { MeScreen } from './screens/Me/MeScreen'
import { KitScreen } from './screens/Kit/KitScreen'
import { QuickPostModal } from './screens/QuickPostModal/QuickPostModal'

export function App() {
  return (
    <HashRouter>
      <VoiceProvider>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/clusters" element={<ClustersScreen />} />
          <Route path="/deals" element={<DealRoomScreen />} />
          <Route path="/me" element={<MeScreen />} />
          <Route path="/kit" element={<KitScreen />} />
        </Routes>
        <MicFab />
        <BottomNav />
        <QuickPostModal />
      </VoiceProvider>
    </HashRouter>
  )
}

export default App
