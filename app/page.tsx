'use client'

import dynamic from 'next/dynamic'
import { Suspense } from 'react'

const Battlefield = dynamic(() => import('../components/Battlefield'), {
  ssr: false,
  loading: () => <div className="loading">Loading Epic Battlefield...</div>
})

export default function Home() {
  return (
    <main style={{ width: '100vw', height: '100vh' }}>
      <Suspense fallback={<div className="loading">Loading Epic Battlefield...</div>}>
        <Battlefield />
      </Suspense>
      <div className="overlay">
        <h1 className="title">THE GREAT BATTLE</h1>
        <div className="controls">
          <p>🎬 Cinematic camera movement active</p>
          <p>Drag to rotate • Scroll to zoom</p>
        </div>
      </div>
    </main>
  )
}
