
import './App.css'
import { useEffect, useState } from 'react'

const initialVehicles = {
  cars: 520,
  buses: 85,
  bikes: 430,
  trucks: 210
}

function App() {
  const [backendStatus, setBackendStatus] = useState('Connecting...')
  const [backendTraffic, setBackendTraffic] = useState(null)
  const [signals, setSignals] = useState(['Green', 'Red', 'Yellow'])
  const [notifications, setNotifications] = useState(true)
  const [autoSignal, setAutoSignal] = useState(true)
  const [aiMonitoring, setAiMonitoring] = useState(true)
  const [testResults, setTestResults] = useState({
  vehicles: 'Not Tested',
  signals: 'Not Tested',
  emergency: 'Not Tested',
  backend: 'Not Tested'
})

const [testing, setTesting] = useState(false)
const [emergencyStatus, setEmergencyStatus] = useState({
  ambulance: false,
  fireEngine: false,
  police: false
})
  const [vehicles, setVehicles] = useState(initialVehicles)
  const [selectedImage, setSelectedImage] = useState(null)
const [detectionLoading, setDetectionLoading] = useState(false) 
const [detectionMessage, setDetectionMessage] = useState('')
const [detectedTotal, setDetectedTotal] = useState(null)

const handleImageUpload = async (event) => {
  const file = event.target.files[0]

  if (!file) return

  setSelectedImage(URL.createObjectURL(file))
  setDetectionLoading(true)
  setDetectionMessage('AI is detecting vehicles...')
  setDetectedTotal(null)

  const formData = new FormData()
  formData.append('image', file)

  try {
    const response = await fetch(
      'http://127.0.0.1:8000/api/detect-vehicles',
      {
        method: 'POST',
        body: formData
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Detection failed')
    }

    setVehicles(data.counts)
    setDetectedTotal(data.total_vehicles)
    setDetectionMessage('Vehicle detection completed successfully!')
  } catch (error) {
    setDetectionMessage(error.message)
  } finally {
    setDetectionLoading(false)
  }
}

const runSystemTest = async () => {
  setTesting(true)

  const results = {
    vehicles: Number.isFinite(totalVehicles) ? 'Passed' : 'Failed',
    signals: signals.length === 3 ? 'Passed' : 'Failed',
    emergency: Number.isFinite(activeEmergencies) ? 'Passed' : 'Failed',
    backend: 'Failed'
  }

  try {
    const response = await fetch('http://127.0.0.1:8000/api/status')

    if (!response.ok) {
      throw new Error('Backend connection failed')
    }

    results.backend = 'Passed'
  } catch (error) {
    results.backend = 'Failed'
  }

  setTestResults(results)
  setTesting(false)
}

  // Backend connection
  useEffect(() => {
    let active = true

    const loadBackendData = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/status')
        if (!response.ok) throw new Error('Backend unavailable')

        const data = await response.json()

        if (active) setBackendStatus(data.status || 'Online')
      } catch {
        if (active) setBackendStatus('Offline')
      }

      try {
        const response = await fetch('http://127.0.0.1:8000/api/traffic')
        if (!response.ok) throw new Error('Traffic API unavailable')

        const data = await response.json()

        if (active) setBackendTraffic(data)
      } catch {
        if (active) setBackendTraffic(null)
      }
    }

    loadBackendData()

    return () => {
      active = false
    }
  }, [])

  // Vehicle calculations
  const totalVehicles =
    vehicles.cars +
    vehicles.buses +
    vehicles.bikes +
    vehicles.trucks

  const trafficDensity = Math.min(
    100,
    Math.round((totalVehicles / 2000) * 100)
  )

  const congestion =
    trafficDensity >= 70
      ? 'High'
      : trafficDensity >= 40
        ? 'Medium'
        : 'Low'

  const activeEmergencies =
    Object.values(emergencyStatus).filter(Boolean).length

  // Add vehicle
  const addVehicle = (type) => {
    setVehicles(previous => ({
      ...previous,
      [type]: previous[type] + 1
    }))
  }

  const resetVehicles = () => {
    setVehicles(initialVehicles)
  }
  const downloadReport = () => {
  const report = [
    ['SMART TRAFFIC MANAGEMENT REPORT'],
    ['Date', new Date().toLocaleString()],
    ['Total Vehicles', totalVehicles],
    ['Cars', vehicles.cars],
    ['Bikes', vehicles.bikes],
    ['Buses', vehicles.buses],
    ['Trucks', vehicles.trucks],
    ['Traffic Density', `${trafficDensity}%`],
    ['Congestion Level', congestion],
    ['Junction 1 Signal', signals[0]],
    ['Junction 2 Signal', signals[1]],
    ['Junction 3 Signal', signals[2]],
    ['Active Emergencies', activeEmergencies]
  ]

  const csv = report.map(row => row.join(',')).join('\n')
  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'traffic-report.csv'
  link.click()

  URL.revokeObjectURL(url)
}

  // Automatic Traffic Signal Control
useEffect(() => {
  if (!autoSignal) return

  const total =
    vehicles.cars +
    vehicles.buses +
    vehicles.bikes +
    vehicles.trucks

  if (total >= 1000) {
    setSignals(['Green', 'Red', 'Red'])
  } else if (total >= 500) {
    setSignals(['Red', 'Green', 'Red'])
  } else {
    setSignals(['Red', 'Red', 'Green'])
  }
}, [autoSignal, vehicles])


  // Traffic signals
  const changeSignal = (index, color) => {
    setSignals(previous =>
      previous.map((signal, i) =>
        i === index ? color : signal
      )
    )
  }

  // Emergency system
 const activateEmergency = (type) => {
  const nextStatus = {
    ...emergencyStatus,
    [type]: !emergencyStatus[type]
  }

  setEmergencyStatus(nextStatus)

  // Emergency priority: Ambulance > Fire Engine > Police
  if (nextStatus.ambulance) {
    setSignals(['Green', 'Red', 'Red'])
  } else if (nextStatus.fireEngine) {
    setSignals(['Red', 'Green', 'Red'])
  } else if (nextStatus.police) {
    setSignals(['Red', 'Red', 'Green'])
  } else if (autoSignal) {
    const total =
      vehicles.cars + vehicles.buses +
      vehicles.bikes + vehicles.trucks

    if (total >= 1000) {
      setSignals(['Green', 'Red', 'Red'])
    } else if (total >= 500) {
      setSignals(['Red', 'Green', 'Red'])
    } else {
      setSignals(['Red', 'Red', 'Green'])
    }
  }
}

  // Vehicle information
  const vehicleRows = [
    {
      type: 'cars',
      name: 'Cars',
      emoji: '🚗',
      color: 'blue'
    },
    {
      type: 'buses',
      name: 'Buses',
      emoji: '🚌',
      color: 'cyan'
    },
    {
      type: 'bikes',
      name: 'Bikes',
      emoji: '🏍️',
      color: 'purple'
    },
    {
      type: 'trucks',
      name: 'Trucks',
      emoji: '🚚',
      color: 'orange'
    }
  ]

  // Line chart calculations
  const chartMax = Math.max(...Object.values(vehicles), 1)

  const chartPoints = vehicleRows.map((vehicle, index) => {
    const x = 50 + index * 110
    const y = 170 - (vehicles[vehicle.type] / chartMax) * 130
    return `${x},${y}`
  }).join(' ')

  const emergencyVehicles = [
    {
      type: 'ambulance',
      name: 'Ambulance',
      emoji: '🚑',
      priority: 'Priority 1',
      note: 'Medical emergency response'
    },
    {
      type: 'fireEngine',
      name: 'Fire Engine',
      emoji: '🚒',
      priority: 'Priority 1',
      note: 'Fire and rescue response'
    },
    {
      type: 'police',
      name: 'Police Vehicle',
      emoji: '🚓',
      priority: 'Priority 2',
      note: 'Public safety response'
    }
  ]

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">🚦</div>
          <div>
            <strong>SMART TRAFFIC</strong>
            <small>CONTROL CENTER</small>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav>
          <a className="active" href="#dashboard"><span>▦</span> Dashboard</a>
          <a href="#traffic"><span>⌁</span> Traffic Monitoring</a>
          <a href="#signals"><span>🚦</span> Traffic Signals</a>
          <a href="#analytics"><span>▥</span> Traffic Analytics</a>
          <a href="#detection"><span>◉</span> Vehicle Detection</a>
          <a href="#emergency"><span>🚑</span> Emergency System</a>
          <a href="#reports"><span>▤</span> Reports</a>
          <a href="#settings"><span>⚙</span> Settings</a>
          <a href="#testing"><span>✓</span> System Testing</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="operator-avatar">ST</div>
          <div>
            <strong>System Admin</strong>
            <small>Traffic Operator</small>
          </div>
          <span className="online-dot" />
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="dashboard">

        {/* HEADER */}
        <header className="topbar">
          <div>
            <div className="eyebrow">OVERVIEW / CONTROL PANEL</div>
            <h1>Smart Traffic Dashboard</h1>
            <p>AI-powered city traffic monitoring and management</p>
          </div>

          <div className="topbar-right">
            <span className="live-pill"><i /> LIVE MONITORING</span>
            <div className="date-chip">● System active</div>
          </div>
        </header>

        {/* BACKEND */}
        <section className="backend-panel">
          <div className="backend-icon">⌁</div>

          <div className="backend-copy">
            <strong>Backend Server Connection</strong>
            <span>FastAPI service status</span>
          </div>

          <span className={`status-pill ${
            backendStatus === 'Offline'
              ? 'status-offline'
              : backendStatus === 'Online'
                ? 'status-online'
                : ''
          }`}>
            <i /> {backendStatus}
          </span>

          {backendTraffic && (
            <span className="backend-sync">
              Traffic API connected
            </span>
          )}
        </section>

        {/* STATISTICS */}
        <section className="stats">

          <div className="stat-card stat-blue">
            <div className="stat-top">
              <span>Total Vehicles</span>
              <b>🚘</b>
            </div>
            <h2>{totalVehicles.toLocaleString()}</h2>
            <p><span className="trend-up">↗</span> Vehicles counted in demo</p>
          </div>

          <div className="stat-card stat-cyan">
            <div className="stat-top">
              <span>Traffic Density</span>
              <b>◉</b>
            </div>
            <h2>{trafficDensity}%</h2>
            <p>Current road density</p>
          </div>

          <div className="stat-card stat-green">
            <div className="stat-top">
              <span>Active Signals</span>
              <b>🚦</b>
            </div>
            <h2>03</h2>
            <p>Junctions being monitored</p>
          </div>

          <div className="stat-card stat-orange">
            <div className="stat-top">
              <span>Congestion Level</span>
              <b>⚠</b>
            </div>
            <h2>{congestion}</h2>
            <p>Based on vehicle count</p>
          </div>

        </section>

        {/* LIVE TRAFFIC MONITORING */}
        <section className="panel monitoring" id="traffic">

          <div className="section-heading">
            <div>
              <span className="eyebrow">ROAD NETWORK</span>
              <h2>Live Traffic Monitoring</h2>
              <p>Visual junction overview · Main Road - Junction 01</p>
            </div>
            <span className="live-pill"><i /> LIVE</span>
          </div>

          <div className="traffic-grid">

            <div className="road-scene">
              <div className="scene-label">
                <span className="scene-dot" />
                MAIN ROAD · JUNCTION 01
              </div>

              <div className="road-art">

                <div className="road-sidewalk sidewalk-top">
                  <span>🏢</span>
                  <span>🌳</span>
                  <span>🏙️</span>
                </div>

                <div className="road-surface">
                  <div className="road-lane-label">MAIN ROAD</div>

                  <div className="road-vehicles">
                    <div className="traffic-lane">
                      <span className="vehicle car-one">🚗</span>
                      <span className="vehicle car-two">🚙</span>
                      <span className="vehicle car-three">🚕</span>
                    </div>

                    <div className="road-center-line" />

                    <div className="traffic-lane reverse-lane">
                      <span className="vehicle car-four">🚘</span>
                      <span className="vehicle car-five">🚐</span>
                      <span className="vehicle car-six">🚑</span>
                    </div>
                  </div>
                </div>

                <div className="road-sidewalk sidewalk-bottom">
                  <span>🌳</span>
                  <span>🏢</span>
                  <span>🌴</span>
                </div>

              </div>
            </div>

            <div className="traffic-info">
              <h3>Junction Information</h3>

              <div className="info-row">
                <span>Vehicle Count</span>
                <strong>{totalVehicles.toLocaleString()}</strong>
              </div>

              <div className="info-row">
                <span>Traffic Density</span>
                <strong>{trafficDensity}%</strong>
              </div>

              <div className="info-row">
                <span>Congestion</span>
                <strong className={`text-${congestion.toLowerCase()}`}>
                  {congestion}
                </strong>
              </div>

              <div className="info-row">
                <span>Junction Status</span>
                <strong className="text-green">● Active</strong>
              </div>

              <div className="density-track">
                <span style={{ width: `${trafficDensity}%` }} />
              </div>

              <small>Density indicator</small>
            </div>

          </div>
        </section>

        {/* TRAFFIC SIGNALS */}
        <section className="panel signals" id="signals">

          <div className="section-heading">
            <div>
              <span className="eyebrow">INTERSECTION CONTROL</span>
              <h2>Traffic Signal Management</h2>
              <p>Choose a signal state for each junction</p>
            </div>
            <span className="small-tag">3 JUNCTIONS</span>
          </div>

          <div className="signal-grid">

            {[1, 2, 3].map((junction, index) => (
              <div className="signal-card" key={junction}>

                <div className="signal-card-head">
                  <h3>Junction 0{junction}</h3>
                  <span>● {signals[index]}</span>
                </div>

                <div className="signal-display">
                  <div className={`signal-light red-light ${
                    signals[index] === 'Red' ? 'lit' : ''
                  }`} />

                  <div className={`signal-light yellow-light ${
                    signals[index] === 'Yellow' ? 'lit' : ''
                  }`} />

                  <div className={`signal-light green-light ${
                    signals[index] === 'Green' ? 'lit' : ''
                  }`} />
                </div>

                <div className="signal-buttons">
                  <button className="btn-red" onClick={() => changeSignal(index, 'Red')}>Red</button>
                  <button className="btn-yellow" onClick={() => changeSignal(index, 'Yellow')}>Yellow</button>
                  <button className="btn-green" onClick={() => changeSignal(index, 'Green')}>Green</button>
                </div>

              </div>
            ))}

          </div>
        </section>

        {/* ANALYTICS */}
        <section className="panel analytics" id="analytics">

          <div className="section-heading">
            <div>
              <span className="eyebrow">TRAFFIC INSIGHTS</span>
              <h2>Traffic Analytics</h2>
              <p>Vehicle distribution and road density</p>
            </div>
          </div>

          <div className="analytics-grid">

            <div className="analytics-card">
              <h3>Vehicle Statistics - Line Chart</h3>

              <div className="line-chart-container">
                <svg viewBox="0 0 440 230" className="traffic-line-chart">

                  {[40, 80, 120, 160].map(y => (
                    <line
                      key={y}
                      x1="35"
                      y1={y}
                      x2="420"
                      y2={y}
                      stroke="#526078"
                      strokeDasharray="5 5"
                    />
                  ))}

                  <polyline
                    points={chartPoints}
                    fill="none"
                    stroke="#ff3b4a"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {vehicleRows.map((vehicle, index) => (
                    <circle
                      key={vehicle.type}
                      cx={50 + index * 110}
                      cy={170 - (vehicles[vehicle.type] / chartMax) * 130}
                      r="6"
                      fill="#ff3b4a"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  ))}

                  {vehicleRows.map((vehicle, index) => (
                    <text
                      key={vehicle.type}
                      x={50 + index * 110}
                      y="205"
                      fill="#ffffff"
                      fontSize="13"
                      textAnchor="middle"
                    >
                      {vehicle.name}
                    </text>
                  ))}

                </svg>
              </div>
            </div>

            <div className="analytics-card density-card">
              <h3>Traffic Density Overview</h3>

              <div className="density-ring" style={{
                '--density': `${trafficDensity}%`
              }}>
                <div>
                  <strong>{trafficDensity}%</strong>
                  <small>Density</small>
                </div>
              </div>

              <p>
                Current traffic condition:
                <strong className={`text-${congestion.toLowerCase()}`}>
                  {' '}{congestion}
                </strong>
              </p>
            </div>

          </div>
        </section>

        {/* AI VEHICLE DETECTION */}
        <section className="vehicle-detection"
         id="detection"
         style={{
  opacity: 1,
  filter: 'none'
}}

         >
          

          <p className="section-tag">AI MODULE</p>

          <h2>AI Vehicle Detection</h2>

          <p className="detection-subtitle">
            AI-based vehicle monitoring and detection
          </p>

          <div className="detection-layout">

            {/* LEFT SIDE IMAGE */}
       <div className="detection-image">
  <h3>AI Vehicle Detection Image</h3>

 <input
  type="file"
  accept="image/*"
  onChange={handleImageUpload}
  disabled={!aiMonitoring || detectionLoading}
/>
  {selectedImage && (
    <img
      src={selectedImage}
      alt="Selected Traffic"
    />
  )}

  {!selectedImage && (
    <p>Upload a traffic image to detect vehicles</p>
  )}

  {detectionLoading && (
    <p>AI is detecting vehicles...</p>
  )}

  {detectionMessage && (
    <p>{detectionMessage}</p>
  )}
</div>

            {/* RIGHT SIDE VEHICLE COUNTS */}
           {detectedTotal !== null && (
  <div className="ai-result">
    <h3>🤖 AI Detection Result</h3>

    <h2>Total Vehicles: {detectedTotal}</h2>

    <p>🚗 Cars: {vehicles.cars}</p>
    <p>🏍️ Bikes: {vehicles.bikes}</p>
    <p>🚌 Buses: {vehicles.buses}</p>
    <p>🚚 Trucks: {vehicles.trucks}</p>
  </div>
)} 
            <div className="detection-counts">

              <div className="vehicle-card">
                <h3>🚗 Cars</h3>
                <h2>{vehicles.cars}</h2>
                <button onClick={() => addVehicle('cars')}>
                  + Add Car
                </button>
              </div>

              <div className="vehicle-card">
                <h3>🚌 Buses</h3>
                <h2>{vehicles.buses}</h2>
                <button onClick={() => addVehicle('buses')}>
                  + Add Bus
                </button>
              </div>

              <div className="vehicle-card">
                <h3>🏍️ Bikes</h3>
                <h2>{vehicles.bikes}</h2>
                <button onClick={() => addVehicle('bikes')}>
                  + Add Bike
                </button>
              </div>

              <div className="vehicle-card">
                <h3>🚚 Trucks</h3>
                <h2>{vehicles.trucks}</h2>
                <button onClick={() => addVehicle('trucks')}>
                  + Add Truck
                </button>
              </div>

              <button
                className="reset-vehicles"
                onClick={resetVehicles}
              >
                ↻ Reset Vehicle Counts
              </button>

            </div>

          </div>
        </section>

        {/* EMERGENCY SYSTEM */}
        <section className="panel emergency-section" id="emergency">

          <div className="section-heading">
            <div>
              <span className="eyebrow">PRIORITY RESPONSE</span>
              <h2>Emergency Vehicle System</h2>
              <p>Activate a demo emergency response and give the junction priority</p>
            </div>

            <span className="emergency-count">
              {activeEmergencies} ACTIVE
            </span>
          </div>

          <div className="emergency-grid">

            {emergencyVehicles.map(vehicle => (
              <div
                className={`emergency-card ${
                  emergencyStatus[vehicle.type] ? 'emergency-on' : ''
                }`}
                key={vehicle.type}
              >

                <div className="emergency-visual">
                  {vehicle.emoji}
                </div>

                <div className="emergency-details">
                  <h3>{vehicle.name}</h3>
                  <p>{vehicle.note}</p>
                  <span>{vehicle.priority}</span>
                </div>

                <div className={`emergency-state ${
                  emergencyStatus[vehicle.type] ? 'state-active' : ''
                }`}>
                  {emergencyStatus[vehicle.type]
                    ? '● Emergency Active'
                    : '● Monitoring'}
                </div>

                <button onClick={() => activateEmergency(vehicle.type)}>
                  {emergencyStatus[vehicle.type]
                    ? 'Deactivate'
                    : 'Activate Emergency'}
                </button>

              </div>
            ))}

          </div>

          {activeEmergencies > 0 && (
            <div className="emergency-alert">
              🚨 Emergency response active. Demo priority signal has been applied where configured.
            </div>
          )}

        </section>

        {/* REPORTS */}
        <section className="panel reports-section" id="reports">

          <div className="section-heading">
            <div>
              <span className="eyebrow">SUMMARY</span>
              <h2>Traffic Reports</h2>
              <p>Current demo performance overview</p>
            </div>
          </div>

          <div className="reports-grid">

            <div className="report-card">
              <span>🚘</span>
              <div>
                <small>TODAY'S VEHICLES</small>
                <h2>{totalVehicles.toLocaleString()}</h2>
                <p>Total demo vehicle count</p>
              </div>
            </div>

            <div className="report-card">
              <span>🚦</span>
              <div>
                <small>SIGNAL JUNCTIONS</small>
                <h2>03</h2>
                <p>Signal controls available</p>
              </div>
            </div>

            <div className="report-card">
              <span>🚨</span>
              <div>
                <small>ACTIVE EMERGENCIES</small>
                <h2>{String(activeEmergencies).padStart(2, '0')}</h2>
                <p>Current emergency activations</p>
              </div>
            </div>
            <button className="reset-vehicles" onClick={downloadReport}>
  📥 Download Traffic Report
</button>

          </div>
        </section>

        {/* SETTINGS */}
        <section className="panel settings-section" id="settings">

          <div className="section-heading">
            <div>
              <span className="eyebrow">PREFERENCES</span>
              <h2>System Settings</h2>
              <p>Manage dashboard demo options</p>
            </div>
          </div>

          <div className="settings-grid">

            <div className="setting-card">
              <div>
                <h3>🔔 Notifications</h3>
                <p>Show traffic and emergency alerts</p>
              </div>

              <button
                className={`setting-toggle ${notifications ? 'on' : 'off'}`}
                onClick={() => setNotifications(!notifications)}
              >
                {notifications ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="setting-card">
              <div>
                <h3>🚦 Automatic Signal Control</h3>
                <p>Demo automatic signal mode</p>
              </div>

              <button
                className={`setting-toggle ${autoSignal ? 'on' : 'off'}`}
                onClick={() => setAutoSignal(!autoSignal)}
              >
                {autoSignal ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="setting-card">
              <div>
                <h3>🤖 AI Monitoring</h3>
                <p>Enable the detection demo panel</p>
              </div>

              <button
                className={`setting-toggle ${aiMonitoring ? 'on' : 'off'}`}
                onClick={() => setAiMonitoring(!aiMonitoring)}
              >
                {aiMonitoring ? 'ON' : 'OFF'}
              </button>
            </div>

          </div>
          </section>
<section className="panel testing-section" id="testing">

  <div className="section-heading">
    <div>
      <span className="eyebrow">HEALTH CHECK</span>
      <h2>System Testing</h2>
      <p>Check the working status of project features</p>
    </div>
  </div>

  <div className="testing-grid">

    <div className="testing-card">
      <h3>🚗 Vehicle Counters</h3>
      <p>{totalVehicles.toLocaleString()} demo vehicles</p>
      <span className={
        testResults.vehicles === 'Passed' ? 'test-ok' :
        testResults.vehicles === 'Failed' ? 'test-warn' : ''
      }>
        ● {testResults.vehicles}
      </span>
    </div>

    <div className="testing-card">
      <h3>🚦 Traffic Signals</h3>
      <p>3 junction controls</p>
      <span className={
        testResults.signals === 'Passed' ? 'test-ok' :
        testResults.signals === 'Failed' ? 'test-warn' : ''
      }>
        ● {testResults.signals}
      </span>
    </div>

    <div className="testing-card">
      <h3>🚑 Emergency System</h3>
      <p>{activeEmergencies} active demo alerts</p>
      <span className={
        testResults.emergency === 'Passed' ? 'test-ok' :
        testResults.emergency === 'Failed' ? 'test-warn' : ''
      }>
        ● {testResults.emergency}
      </span>
    </div>

    <div className="testing-card">
      <h3>🖥️ Backend API</h3>
      <p>{backendStatus}</p>
      <span className={
        testResults.backend === 'Passed' ? 'test-ok' :
        testResults.backend === 'Failed' ? 'test-warn' : ''
      }>
        ● {testResults.backend}
      </span>
    </div>

  </div>

  <button
    className="reset-vehicles"
    onClick={runSystemTest}
    disabled={testing}
  >
    {testing ? 'Testing...' : '🧪 Run System Test'}
  </button>

</section>

        {/* FOOTER */}
        <footer className="project-footer">
          <strong>🚦 SMART TRAFFIC MANAGEMENT SYSTEM</strong>
          <span>AI-Based Traffic Monitoring Dashboard · Project Demo 2026</span>
        </footer>

      </main>
    </div>
  )
}

export default App
