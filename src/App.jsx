import { useState } from 'react'

import Data from './Data'
import { ScanProvider } from '../context/scanContext'
function App() {


  return (
    <>
      <ScanProvider>
        <Data />
      </ScanProvider>
    </>
  )
}

export default App
