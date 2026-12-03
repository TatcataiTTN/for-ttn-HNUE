// Client-side calculators for Module 02 (Telescopes & Optics).
// Formulas verified against the lecture slide examples and textbook citations;
// see data/verify/verify_optics_formulas.py for the cross-check.
const ARCSEC_PER_RAD = 206265.0;

function rayleighArcsec(wavelengthNm, diameterM) {
  const lambdaM = wavelengthNm * 1e-9;
  const thetaRad = (1.22 * lambdaM) / diameterM;
  return thetaRad * ARCSEC_PER_RAD;
}

function initRayleighCalc() {
  const form = document.getElementById("calc-rayleigh");
  if (!form) return;
  form.querySelector("button").addEventListener("click", () => {
    const lambdaNm = parseFloat(document.getElementById("rl-lambda").value);
    const dM = parseFloat(document.getElementById("rl-diameter").value);
    const out = document.getElementById("rl-result");
    if (!lambdaNm || !dM || dM <= 0) {
      out.textContent = "Nhập bước sóng (nm) và đường kính (m) hợp lệ.";
      out.className = "result show";
      out.style.background = "#fdeeee";
      out.style.color = "#d14343";
      return;
    }
    const theta = rayleighArcsec(lambdaNm, dM);
    out.innerHTML = `θ = 1.22 × λ/D = <b>${theta.toFixed(4)}"</b> (arcsec) &nbsp; — so với seeing khí quyển mặt đất (~0.4–0.5"), ${theta < 0.4 ? "kính này bị giới hạn bởi khí quyển (seeing-limited), trừ khi có quang học thích nghi." : "giá trị cùng bậc với seeing thông thường."}`;
    out.className = "result show";
    out.style.background = "#eefaf1";
    out.style.color = "#1f9d55";
  });
}

function initPlateScaleCalc() {
  const form = document.getElementById("calc-platescale");
  if (!form) return;
  form.querySelector("button").addEventListener("click", () => {
    const fMm = parseFloat(document.getElementById("ps-focal").value);
    const out = document.getElementById("ps-result");
    if (!fMm || fMm <= 0) {
      out.textContent = "Nhập tiêu cự F (mm) hợp lệ.";
      out.className = "result show";
      out.style.background = "#fdeeee";
      out.style.color = "#d14343";
      return;
    }
    const scale = ARCSEC_PER_RAD / fMm;
    out.innerHTML = `S = 206265 / F = <b>${scale.toFixed(3)} arcsec/mm</b>`;
    out.className = "result show";
    out.style.background = "#eefaf1";
    out.style.color = "#1f9d55";
  });
}

function initLightGatheringCalc() {
  const form = document.getElementById("calc-lgp");
  if (!form) return;
  form.querySelector("button").addEventListener("click", () => {
    const d1 = parseFloat(document.getElementById("lgp-d1").value);
    const d2 = parseFloat(document.getElementById("lgp-d2").value);
    const out = document.getElementById("lgp-result");
    if (!d1 || !d2 || d1 <= 0 || d2 <= 0) {
      out.textContent = "Nhập hai đường kính hợp lệ (cùng đơn vị).";
      out.className = "result show";
      out.style.background = "#fdeeee";
      out.style.color = "#d14343";
      return;
    }
    const ratio = Math.pow(d1 / d2, 2);
    out.innerHTML = `Công suất gom ánh sáng ∝ D² → kính 1 thu được gấp <b>${ratio.toFixed(2)}×</b> ánh sáng so với kính 2.`;
    out.className = "result show";
    out.style.background = "#eefaf1";
    out.style.color = "#1f9d55";
  });
}

// --- Photometry (Module 05) ---
// Pogson's equation: m2 - m1 = -2.5 log10(F2/F1)  (verified in data/verify/verify_photometry_formulas.py)
function initPogsonCalc() {
  const form = document.getElementById("calc-pogson");
  if (!form) return;
  form.querySelector("button").addEventListener("click", () => {
    const f1 = parseFloat(document.getElementById("pg-f1").value);
    const f2 = parseFloat(document.getElementById("pg-f2").value);
    const out = document.getElementById("pg-result");
    if (!f1 || !f2 || f1 <= 0 || f2 <= 0) {
      out.textContent = "Nhập hai giá trị flux dương hợp lệ.";
      out.className = "result show";
      out.style.background = "#fdeeee";
      out.style.color = "#d14343";
      return;
    }
    const deltaM = -2.5 * Math.log10(f2 / f1);
    out.innerHTML = `m₂ − m₁ = −2.5 log₁₀(F₂/F₁) = <b>${deltaM.toFixed(3)}</b> mag ${deltaM < 0 ? "(sao 2 sáng hơn sao 1)" : deltaM > 0 ? "(sao 2 mờ hơn sao 1)" : "(hai sao sáng bằng nhau)"}`;
    out.className = "result show";
    out.style.background = "#eefaf1";
    out.style.color = "#1f9d55";
  });
}

// Distance modulus: m - M = 5 log10(r/10pc)  =>  r = 10^((m-M)/5 + 1) pc
function initDistanceModulusCalc() {
  const form = document.getElementById("calc-distmod");
  if (!form) return;
  form.querySelector("button").addEventListener("click", () => {
    const m = parseFloat(document.getElementById("dm-m").value);
    const M = parseFloat(document.getElementById("dm-M").value);
    const out = document.getElementById("dm-result");
    if (isNaN(m) || isNaN(M)) {
      out.textContent = "Nhập cả cấp sao biểu kiến m và cấp sao tuyệt đối M.";
      out.className = "result show";
      out.style.background = "#fdeeee";
      out.style.color = "#d14343";
      return;
    }
    const mu = m - M;
    const r_pc = Math.pow(10, mu / 5 + 1);
    out.innerHTML = `Mô đun khoảng cách μ = m − M = <b>${mu.toFixed(2)}</b> mag &nbsp;→&nbsp; r = 10^((m−M)/5+1) = <b>${r_pc.toLocaleString(undefined, { maximumFractionDigits: 1 })} pc</b>`;
    out.className = "result show";
    out.style.background = "#eefaf1";
    out.style.color = "#1f9d55";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initRayleighCalc();
  initPlateScaleCalc();
  initLightGatheringCalc();
  initPogsonCalc();
  initDistanceModulusCalc();
});
