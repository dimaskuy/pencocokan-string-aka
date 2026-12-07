let chartInstance = null;

export function formatNumber(num) {
    return new Intl.NumberFormat("id-ID").format(num);
}

const chartAreaBgPlugin = {
    id: "chartAreaBgPlugin",
    beforeDraw: (chart) => {
        const { ctx, width, height } = chart;
        ctx.save();
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#fefeff";
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }
};

export function renderChart(results, method) {
    const ctx = document.getElementById("runtimeChart").getContext("2d");
    const labels = results.map((r) => formatNumber(r.n));
    const iterData = results.map((r) => r.iterTime);
    const recData = results.map((r) => r.recTime);

    const datasets = [];
    if (method === "both" || method === "iterative") {
        datasets.push({
            label: "Iteratif",
            data: iterData,
            borderColor: "#1e293b",
            backgroundColor: "rgba(30, 41, 59, 0.08)",
            fill: true,
            borderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: "#1e293b",
            pointBorderColor: "#ffffff",
            pointBorderWidth: 2,
            tension: 0.15
        });
    }
    if (method === "both" || method === "recursive") {
        datasets.push({
            label: "Rekursif",
            data: recData,
            borderColor: "#dc2626",
            backgroundColor: "rgba(220, 38, 38, 0.08)",
            fill: true,
            borderWidth: 2.5,
            borderDash: [5, 5],
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: "#dc2626",
            pointBorderColor: "#ffffff",
            pointBorderWidth: 2,
            tension: 0.15
        });
    }

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: "line",
        data: { labels, datasets },
        plugins: [chartAreaBgPlugin],
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            layout: {
                padding: { top: 12, right: 16, bottom: 8, left: 8 }
            },
            interaction: {
                mode: "index",
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#0f172a",
                    titleColor: "#f8fafc",
                    bodyColor: "#e2e8f0",
                    borderColor: "#334155",
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 6,
                    titleFont: { family: "ui-monospace, monospace", size: 12, weight: "bold" },
                    bodyFont: { family: "ui-monospace, monospace", size: 12 },
                    callbacks: {
                        title: (items) => `Input Size N = ${items[0].label} postingan`,
                        label: (item) => ` ${item.dataset.label}: ${Number(item.raw).toFixed(4)} ms`
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Ukuran Masukan — Jumlah Postingan (N)",
                        color: "#475569",
                        padding: { top: 8 },
                        font: { size: 12, weight: "600" }
                    },
                    grid: {
                        display: false
                    },
                    border: {
                        color: "#cbd5e1"
                    },
                    ticks: {
                        color: "#334155",
                        padding: 6,
                        font: { family: "ui-monospace, monospace", size: 11 }
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Running Time (milidetik)",
                        color: "#475569",
                        padding: { bottom: 8 },
                        font: { size: 12, weight: "600" }
                    },
                    grid: {
                        color: "#e2e8f0",
                        borderDash: [4, 4] 
                    },
                    border: {
                        display: false
                    },
                    ticks: {
                        color: "#334155",
                        padding: 8,
                        font: { family: "ui-monospace, monospace", size: 11 },
                        callback: (value) => `${value} ms`
                    }
                }
            }
        }
    });
}


// OLD
// function renderChart(results, method) {
//       const ctx = document.getElementById("runtimeChart").getContext("2d");
//       const labels = results.map((r) => formatNumber(r.n));
//       const iterData = results.map((r) => r.iterTime);
//       const recData = results.map((r) => r.recTime);

//       const datasets = [];
//       if (method === "both" || method === "iterative") {
//         datasets.push({
//           label: "Iteratif (ms)",
//           data: iterData,
//           borderColor: "#111111",
//           backgroundColor: "#111111",
//           borderWidth: 2,
//           pointRadius: 3,
//           pointHoverRadius: 5,
//           tension: 0
//         });
//       }
//       if (method === "both" || method === "recursive") {
//         datasets.push({
//           label: "Rekursif (ms)",
//           data: recData,
//           borderColor: "#b91c1c",
//           backgroundColor: "#b91c1c",
//           borderWidth: 2,
//           borderDash: [4, 3],
//           pointRadius: 3,
//           pointHoverRadius: 5,
//           tension: 0
//         });
//       }

//       if (chartInstance) {
//         chartInstance.destroy();
//       }

//       chartInstance = new Chart(ctx, {
//         type: "line",
//         data: { labels, datasets },
//         options: {
//           responsive: true,
//           maintainAspectRatio: false,
//           animation: false,
//           interaction: {
//             mode: "index",
//             intersect: false
//           },
//           plugins: {
//             legend: { display: false },
//             tooltip: {
//               backgroundColor: "#111111",
//               titleFont: { family: "ui-monospace, monospace", size: 12 },
//               bodyFont: { family: "ui-monospace, monospace", size: 12 },
//               cornerRadius: 0,
//               callbacks: {
//                 title: (items) => `Input Size N = ${items[0].label} postingan`,
//                 label: (item) => `${item.dataset.label}: ${Number(item.raw).toFixed(4)} ms`
//               }
//             }
//           },
//           scales: {
//             x: {
//               title: {
//                 display: true,
//                 text: "Ukuran Masukan — Jumlah Postingan (N)",
//                 color: "#555555",
//                 font: { size: 12, weight: "600" }
//               },
//               grid: { color: "#eeeeee" },
//               ticks: {
//                 color: "#111111",
//                 font: { family: "ui-monospace, monospace", size: 11 }
//               }
//             },
//             y: {
//               beginAtZero: true,
//               title: {
//                 display: true,
//                 text: "Running Time (milidetik)",
//                 color: "#555555",
//                 font: { size: 12, weight: "600" }
//               },
//               grid: { color: "#eeeeee" },
//               ticks: {
//                 color: "#111111",
//                 font: { family: "ui-monospace, monospace", size: 11 }
//               }
//             }
//           }
//         }
//       });
//     }