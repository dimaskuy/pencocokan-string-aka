import {
    countMatchesIterative,
    countMatchesRecursive,
    runBatchIterative,
    runBatchRecursive,
    generateDummyDataset
} from "./src/logic/algorithms.js";

import { formatNumber, renderChart } from "./src/chart.js";

let currentDataset = [];
let lastResults = [];

// BENCHMARKING & VISUALISASI

function buildInputSteps(maxN, stepCount) {
    const steps = [];
    if (maxN <= stepCount) {
        for (let i = 1; i <= maxN; i++) steps.push(i);
        return steps;
    }
    for (let s = 1; s <= stepCount; s++) {
        const val = Math.max(1, Math.round((maxN * s) / stepCount));
        if (steps[steps.length - 1] !== val) {
            steps.push(val);
        }
    }
    return steps;
}

function formatMs(val) {
    if (val === null || val === undefined) return "—";
    return val.toFixed(4) + " ms";
}

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function highlightPattern(text, pattern) {
    const safeText = escapeHtml(text);
    if (!pattern) return safeText;
    const safePattern = escapeHtml(pattern).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safePattern, "g");
    return safeText.replace(regex, (m) => `<mark>${m}</mark>`);
}

function renderSamplePreview(posts, keyword, scenario) {
    const sampleContainer = document.getElementById("sampleList");
    const badge = document.getElementById("scenarioBadge");
    const labelMap = {
        normal: "Normal (Simulasi Linimasa)",
        best: "Best Case O(n)",
        worst: "Worst Case O(n·m)"
    };
    badge.textContent = labelMap[scenario] || scenario;

    const slice = posts.slice(0, 5);
    sampleContainer.innerHTML = slice
        .map((post, idx) => {
            const matches = countMatchesIterative(post, keyword);
            return `
    <div class="sample-row">
        <div class="sample-id num">Post #${idx + 1}</div>
        <div class="sample-text">${highlightPattern(post, keyword)}</div>
        <div class="sample-match num">${matches} cocok</div>
    </div>
    `;
        })
        .join("");
}

function executeBenchmark(regenerate = false) {
    const keyword = document.getElementById("keywordInput").value;
    const scenario = document.getElementById("scenarioSelect").value;
    const method = document.getElementById("methodSelect").value;
    const maxN = parseInt(document.getElementById("sizeSlider").value, 10);
    const stepCount = parseInt(document.getElementById("stepCountSelect").value, 10);

    if (regenerate || currentDataset.length !== maxN || currentDataset._scenario !== scenario || currentDataset._keyword !== keyword) {
        currentDataset = generateDummyDataset(maxN, keyword, scenario);
        currentDataset._scenario = scenario;
        currentDataset._keyword = keyword;
    }

    const steps = buildInputSteps(maxN, stepCount);
    const results = [];

    // Warm-up ringan agar JIT compiler stabil sebelum pencatatan waktu
    if (currentDataset.length > 0 && keyword.length > 0) {
        countMatchesIterative(currentDataset[0], keyword);
        countMatchesRecursive(currentDataset[0], keyword, 0);
    }

    for (const n of steps) {
        const subset = currentDataset.slice(0, n);
        const totalChars = subset.reduce((acc, item) => acc + item.length, 0);

        let iterFreq = null;
        let iterTime = null;
        let recFreq = null;
        let recTime = null;

        if (method === "both" || method === "iterative") {
            const t0 = performance.now();
            iterFreq = runBatchIterative(subset, keyword);
            const t1 = performance.now();
            iterTime = t1 - t0;
        }

        if (method === "both" || method === "recursive") {
            const t0 = performance.now();
            recFreq = runBatchRecursive(subset, keyword);
            const t1 = performance.now();
            recTime = t1 - t0;
        }

        results.push({
            n,
            totalChars,
            iterFreq,
            recFreq,
            iterTime,
            recTime
        });
    }

    lastResults = results;

    // Update Ringkasan Metrik (N max)
    const last = results[results.length - 1];
    document.getElementById("activeSummaryMeta").textContent =
        `N = ${formatNumber(maxN)} | Pola m = ${keyword.length} karakter`;

    const displayFreq = last.iterFreq !== null ? last.iterFreq : last.recFreq;
    document.getElementById("metricFreq").textContent = `${formatNumber(displayFreq)} kali`;
    document.getElementById("metricIter").textContent = formatMs(last.iterTime);
    document.getElementById("metricRec").textContent = formatMs(last.recTime);

    if (last.iterTime !== null && last.recTime !== null && last.iterTime > 0) {
        const ratio = (last.recTime / last.iterTime).toFixed(2);
        document.getElementById("metricRatio").textContent = `${ratio}x`;
    } else {
        document.getElementById("metricRatio").textContent = "—";
    }

    // Render Tabel
    const tbody = document.getElementById("resultTableBody");
    tbody.innerHTML = results
        .map((r) => {
            const diff =
                r.iterTime !== null && r.recTime !== null
                    ? (r.recTime - r.iterTime >= 0 ? "+" : "") + (r.recTime - r.iterTime).toFixed(4) + " ms"
                    : "—";
            return `
    <tr>
        <td>${formatNumber(r.n)}</td>
        <td class="right">${formatNumber(r.totalChars)}</td>
        <td class="right">${r.iterFreq !== null ? formatNumber(r.iterFreq) : "—"}</td>
        <td class="right">${r.recFreq !== null ? formatNumber(r.recFreq) : "—"}</td>
        <td class="right">${formatMs(r.iterTime)}</td>
        <td class="right">${formatMs(r.recTime)}</td>
        <td class="right">${diff}</td>
    </tr>
    `;
        })
        .join("");

    renderChart(results, method);
    renderSamplePreview(currentDataset, keyword, scenario);
}

// EVENT LISTENERS & EXPORT DATA

const sizeSlider = document.getElementById("sizeSlider");
const sizeDisplay = document.getElementById("sizeDisplay");

sizeSlider.addEventListener("input", () => {
    const val = parseInt(sizeSlider.value, 10);
    sizeDisplay.textContent = `${formatNumber(val)} postingan`;
});

sizeSlider.addEventListener("change", () => executeBenchmark(false));
document.getElementById("runBtn").addEventListener("click", () => executeBenchmark(false));
document.getElementById("regenerateBtn").addEventListener("click", () => executeBenchmark(true));
document.getElementById("scenarioSelect").addEventListener("change", () => executeBenchmark(true));
document.getElementById("methodSelect").addEventListener("change", () => executeBenchmark(false));
document.getElementById("stepCountSelect").addEventListener("change", () => executeBenchmark(false));

document.getElementById("exportCsvBtn").addEventListener("click", () => {
    if (!lastResults.length) return;
    const header = "Input_Size_N,Total_Karakter,Frekuensi_Iteratif,Frekuensi_Rekursif,Waktu_Iteratif_ms,Waktu_Rekursif_ms\n";
    const rows = lastResults
        .map((r) =>
            [
                r.n,
                r.totalChars,
                r.iterFreq ?? "",
                r.recFreq ?? "",
                r.iterTime !== null ? r.iterTime.toFixed(6) : "",
                r.recTime !== null ? r.recTime.toFixed(6) : ""
            ].join(",")
        )
        .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hasil_benchmark_aka_topik167.csv";
    a.click();
    URL.revokeObjectURL(url);
});

document.getElementById("exportJsonBtn").addEventListener("click", () => {
    if (!currentDataset.length) return;
    const payload = {
        topik: "Menghitung frekuensi penyebutan suatu topik pada kumpulan teks aktivitas pengguna",
        skenario: document.getElementById("scenarioSelect").value,
        kata_kunci: document.getElementById("keywordInput").value,
        jumlah_postingan: currentDataset.length,
        data: currentDataset.map((text, index) => ({ id: index + 1, text }))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dataset_dummy_sosmed.json";
    a.click();
    URL.revokeObjectURL(url);
});

// init
window.addEventListener("DOMContentLoaded", () => {
    executeBenchmark(true);
});