document.addEventListener("DOMContentLoaded", () => {
  const scene3d = new TerminalScene3D("canvasContainer");

  const state = {
    isRunning: true,
    arrivalRate: 0.35,    // kapal/jam
    jettyPumpRate: 450,   // ton/jam
    distRate: 320,        // ton/jam
    cargoPerShip: 2500,   // ton
    tankCapacity: 20000,  // ton total (4 tangki x 5000 ton)
    tankVolume: 8000,     // ton awal (40%)
    tankLevelPct: 40.0,
    rho: 0,
    lq: 0,
    wq: 0,
    status: "ok"
  };

  // DOM elements
  const elArrival = document.getElementById("arrivalRate");
  const elJettyPump = document.getElementById("jettyPumpRate");
  const elDistRate = document.getElementById("distRate");
  const elCargo = document.getElementById("cargoPerShip");

  const valArrival = document.getElementById("valArrival");
  const valJettyPump = document.getElementById("valJettyPump");
  const valDistRate = document.getElementById("valDistRate");
  const valCargo = document.getElementById("valCargo");

  const kpiRho = document.getElementById("kpiRho");
  const kpiWq = document.getElementById("kpiWq");
  const kpiLq = document.getElementById("kpiLq");
  const kpiTankPct = document.getElementById("kpiTankPct");
  const banner = document.getElementById("bottleneckBanner");

  function syncInputs() {
    state.arrivalRate = parseFloat(elArrival.value);
    state.jettyPumpRate = parseFloat(elJettyPump.value);
    state.distRate = parseFloat(elDistRate.value);
    state.cargoPerShip = parseFloat(elCargo.value);

    valArrival.textContent = state.arrivalRate.toFixed(2);
    valJettyPump.textContent = state.jettyPumpRate;
    valDistRate.textContent = state.distRate;
    valCargo.textContent = state.cargoPerShip;
  }

  [elArrival, elJettyPump, elDistRate, elCargo].forEach((input) => {
    input.addEventListener("input", syncInputs);
  });

  document.getElementById("btnToggleSim").addEventListener("click", (e) => {
    state.isRunning = !state.isRunning;
    e.target.textContent = state.isRunning ? "Jeda Simulasi" : "Lanjut Simulasi";
  });

  document.getElementById("btnResetSim").addEventListener("click", () => {
    state.tankVolume = 8000;
    state.tankLevelPct = 40.0;
  });

  document.querySelectorAll(".cam-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cam-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      scene3d.setCameraPreset(btn.dataset.cam);
    });
  });

  function stepSimulation(dtSimHours) {
    // 1. Service rate mu (ships/hour) = jettyPumpRate / cargoPerShip
    const mu = state.jettyPumpRate / state.cargoPerShip;
    const rawRho = state.arrivalRate / mu;
    const effectiveRho = Math.min(rawRho, 0.98);

    state.rho = rawRho;
    state.lq = (effectiveRho * effectiveRho) / (1 - effectiveRho);
    state.wq = state.lq / state.arrivalRate;

    // 2. Mass balance dV/dt = Q_in_effective - Q_out
    const qInEffective = state.jettyPumpRate * Math.min(rawRho, 1.0);
    const netFlow = qInEffective - state.distRate;

    if (state.isRunning) {
      state.tankVolume = Math.max(
        0,
        Math.min(state.tankCapacity, state.tankVolume + netFlow * dtSimHours)
      );
    }
    state.tankLevelPct = (state.tankVolume / state.tankCapacity) * 100;

    // 3. Bottleneck & causal alert evaluation
    banner.className = "status-banner";
    if (rawRho >= 1.0) {
      state.status = "danger";
      banner.classList.add("status-danger");
      banner.textContent =
        "BOTTLENECK KRITIS (Dermaga): Laju kedatangan kapal melampaui kapasitas pompa dermaga (ρ ≥ 100%).";
    } else if (state.tankLevelPct >= 90) {
      state.status = "danger";
      banner.classList.add("status-danger");
      banner.textContent =
        "PERINGATAN OVERFLOW (Tangki Timbun ≥ 90%): Tingkatkan laju distribusi keluar (Q_out).";
    } else if (rawRho >= 0.8 || state.tankLevelPct >= 75) {
      state.status = "warn";
      banner.classList.add("status-warn");
      banner.textContent =
        "WASPADA UTILISASI TINGGI: Antrian kapal atau kapasitas tangki mendekati batas optimal.";
    } else {
      state.status = "ok";
      banner.classList.add("status-ok");
      banner.textContent =
        "Status Sistem: NORMAL — Aliran bongkar muat dermaga dan tangki timbun seimbang.";
    }

    // 4. Update KPI DOM
    kpiRho.textContent = `${(rawRho * 100).toFixed(1)}%`;
    kpiWq.textContent = rawRho >= 1.0 ? "∞ (Overload)" : `${state.wq.toFixed(2)} jam`;
    kpiLq.textContent = rawRho >= 1.0 ? "> 10 kapal" : `${state.lq.toFixed(2)} kapal`;
    kpiTankPct.textContent = `${state.tankLevelPct.toFixed(1)}%`;
  }

  syncInputs();

  let lastTime = performance.now();
  function animate(now) {
    const dtReal = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    // 1 second real time = 0.5 simulation hours
    stepSimulation(dtReal * 0.5);
    scene3d.updateVisuals(state, dtReal);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
});
