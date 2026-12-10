// ==========================================================
// SELADADAR - SMART FARMING SELADA
// SCRIPT.JS (FIREBASE REALTIME + RIWAYAT PER 10 MENIT)
// ==========================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
    getDatabase,
    ref,
    onValue,
    set,
    update,
    push,
    query,
    limitToLast
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";


// ==========================================================
// 0. KONFIGURASI & KONEKSI FIREBASE
// ==========================================================

const firebaseConfig = {
    apiKey: "ISI_API_KEY_DARI_FIREBASE_CONSOLE",
    authDomain: "fir-mikrokontroler.firebaseapp.com",
    databaseURL: "https://fir-mikrokontroler-default-rtdb.asia-southeast1.firebasedatabase.app/",
    projectId: "fir-mikrokontroler",
    storageBucket: "fir-mikrokontroler.firebasestorage.app",
    messagingSenderId: "ISI_MESSAGING_SENDER_ID",
    appId: "ISI_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
let firebaseTerhubung = false;

function perbaruiStatusBadgeFirebase(terhubung, pesanKustom = null) {
    firebaseTerhubung = terhubung;
    const statusBadge = document.getElementById("statusFirebase");
    if (!statusBadge) return;

    statusBadge.classList.remove("firebase-connected", "firebase-error", "firebase-loading");

    if (pesanKustom) {
        statusBadge.textContent = pesanKustom;
        statusBadge.classList.add("firebase-error");
        return;
    }

    if (terhubung) {
        statusBadge.textContent = "🟢 Terhubung Firebase";
        statusBadge.classList.add("firebase-connected");
    } else {
        statusBadge.textContent = "🔴 Terputus dari Firebase";
        statusBadge.classList.add("firebase-error");
    }
}

// Pantau status koneksi internet/server ke Firebase secara real-time
const connectedRef = ref(db, ".info/connected");
onValue(connectedRef, (snapshot) => {
    const isConnected = snapshot.val() === true;
    perbaruiStatusBadgeFirebase(isConnected);
});


// ==========================================================
// 1. NAVIGASI
// ==========================================================

const menuLinks = document.querySelectorAll(".menu");
const pages = document.querySelectorAll(".page");
const judulHalaman = document.getElementById("judulHalaman");


menuLinks.forEach(menu => {

    menu.addEventListener("click", function (e) {

        e.preventDefault();

        const target =
            this.getAttribute("href").substring(1);

        pages.forEach(page => {
            page.classList.remove("active");
        });

        menuLinks.forEach(link => {
            link.classList.remove("active");
        });

        const halamanTujuan =
            document.getElementById(target);

        if (halamanTujuan) {

            halamanTujuan.classList.add("active");

            this.classList.add("active");

            if (judulHalaman) {
                judulHalaman.textContent =
                    this.textContent.trim();
            }

            window.location.hash = target;
        }

    });

});


// ==========================================================
// 2. BUKA HALAMAN BERDASARKAN HASH
// ==========================================================

function bukaHalamanAwal() {

    const target =
        window.location.hash.substring(1);

    if (!target) return;

    const halaman =
        document.getElementById(target);

    if (
        halaman &&
        halaman.classList.contains("page")
    ) {

        pages.forEach(page => {
            page.classList.remove("active");
        });

        menuLinks.forEach(link => {
            link.classList.remove("active");
        });

        halaman.classList.add("active");

        const menu =
            document.querySelector(
                `.menu[href="#${target}"]`
            );

        if (menu) {

            menu.classList.add("active");

            if (judulHalaman) {
                judulHalaman.textContent =
                    menu.textContent.trim();
            }

        }

    }

}

bukaHalamanAwal();


// ==========================================================
// 3. JAM DIGITAL
// ==========================================================

function tampilkanJam() {

    const sekarang =
        new Date();

    const jam =
        sekarang.toLocaleTimeString(
            "id-ID",
            {
                hour12: false
            }
        );

    const jamDigital =
        document.getElementById(
            "jamDigital"
        );

    if (jamDigital) {
        jamDigital.textContent = jam;
    }

}

tampilkanJam();

setInterval(
    tampilkanJam,
    1000
);


// ==========================================================
// 4. UMUR TANAMAN
// ==========================================================

const tanggalTanam =
    document.getElementById(
        "tanggalTanam"
    );


function hitungUmurTanaman() {

    if (!tanggalTanam) return;

    if (!tanggalTanam.value) {

        const umur =
            document.getElementById(
                "umurTanaman"
            );

        if (umur) {
            umur.textContent =
                "Hari ke-1";
        }

        return;
    }


    const tanggal =
        new Date(
            tanggalTanam.value +
            "T00:00:00"
        );

    const sekarang =
        new Date();

    sekarang.setHours(
        0,
        0,
        0,
        0
    );


    if (isNaN(tanggal.getTime())) {
        return;
    }


    if (tanggal > sekarang) {

        alert(
            "Tanggal tanam tidak boleh melebihi hari ini!"
        );

        return;
    }


    const selisih =
        Math.floor(
            (
                sekarang - tanggal
            ) /
            (
                1000 *
                60 *
                60 *
                24
            )
        ) + 1;


    const umur =
        selisih;


    const umurTanaman =
        document.getElementById(
            "umurTanaman"
        );

    const prediksiUmur =
        document.getElementById(
            "prediksiUmur"
        );

    const tanggalTanamText =
        document.getElementById(
            "tanggalTanamText"
        );


    if (umurTanaman) {

        umurTanaman.textContent =
            "Hari ke-" + umur;

    }


    if (prediksiUmur) {

        prediksiUmur.textContent =
            umur + " HST";

    }


    if (tanggalTanamText) {

        tanggalTanamText.textContent =
            tanggal.toLocaleDateString(
                "id-ID",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );

    }

}


if (tanggalTanam) {

    tanggalTanam.addEventListener(
        "change",
        function () {
            hitungUmurTanaman();
            if (firebaseTerhubung && this.value) {
                set(ref(db, "pengaturan/tanggalTanam"), this.value)
                    .catch(err => console.error("Gagal menyimpan tanggal tanam:", err));
            }
        }
    );

    hitungUmurTanaman();

}


// ==========================================================
// 5. FUNGSI GRAFIK
// ==========================================================

function buatGrafik(
    id,
    label,
    warna = "#91d66b"
) {

    const canvas =
        document.getElementById(id);

    if (!canvas) {
        return null;
    }


    return new Chart(
        canvas,
        {

            type: "line",

            data: {

                labels: [],

                datasets: [
                    {

                        label: label,

                        data: [],

                        borderColor: warna,

                        backgroundColor:
                            "rgba(145,214,107,0.10)",

                        fill: true,

                        tension: 0.4,

                        borderWidth: 2,

                        pointRadius: 0

                    }
                ]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    }

                },

                scales: {

                    x: {
                        display: false
                    },

                    y: {
                        display: false
                    }

                }

            }

        }
    );

}


// ==========================================================
// 6. GRAFIK DASHBOARD & PENGATURAN RIWAYAT 10 MENIT
// ==========================================================

const grafikDashboard = {

    suhu:
        buatGrafik(
            "grafikSuhu",
            "Suhu Udara",
            "#70a7ff"
        ),

    udara:
        buatGrafik(
            "grafikKelembapanUdara",
            "Kelembapan Udara",
            "#70d7ff"
        ),

    tanah:
        buatGrafik(
            "grafikKelembapan",
            "Kelembapan Tanah",
            "#91d66b"
        )

};

const REALTIME_HISTORY_LIMIT = 15;
const REALTIME_CHART_HISTORY_LIMIT = 60;
const PERSISTED_SENSOR_HISTORY_LIMIT = 500;
const PERSISTED_CNN_HISTORY_LIMIT = 250;
const SENSOR_HISTORY_STORAGE_KEY = "seladadar-sensor-history";
const CNN_HISTORY_STORAGE_KEY = "seladadar-cnn-history";

// Interval pencatatan riwayat: 10 menit (600.000 milidetik)
const HISTORY_LOG_INTERVAL_MS = 10 * 60 * 1000;

const realtimeHistory = [];
const realtimeChartHistory = [];
let sensorHistory = bacaRiwayatTersimpan(SENSOR_HISTORY_STORAGE_KEY);
let cnnHistory = bacaRiwayatTersimpan(CNN_HISTORY_STORAGE_KEY);
let activeHistoryType = "sensor";

// Ambil timestamp terakhir dari riwayat yang sudah tersimpan agar tidak dobel saat reload
let waktuTerakhirCatatHistory = sensorHistory.length > 0
    ? new Date(sensorHistory[sensorHistory.length - 1].timestamp).getTime()
    : 0;

function bacaRiwayatTersimpan(key) {
    try {
        const stored = localStorage.getItem(key);
        if (!stored) return [];
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) throw new TypeError("Format riwayat harus berupa array.");
        return parsed;
    } catch (error) {
        console.error(`Riwayat ${key} tidak dapat dibaca:`, error);
        const message = document.getElementById("historyMessage");
        if (message) {
            message.textContent = "Riwayat tersimpan tidak dapat dibaca. Catatan baru tetap dapat dibuat.";
            message.hidden = false;
        }
        return [];
    }
}

function simpanRiwayat(key, entries) {
    try {
        localStorage.setItem(key, JSON.stringify(entries));
        return true;
    } catch (error) {
        console.error(`Riwayat ${key} tidak dapat disimpan:`, error);
        const message = document.getElementById("historyMessage");
        if (message) {
            message.textContent = "Riwayat gagal disimpan di browser. Periksa ruang penyimpanan yang tersedia.";
            message.hidden = false;
        }
        return false;
    }
}

function buatGrafikRealTime(id, label, warna) {
    const canvas = document.getElementById(id);
    if (!canvas || typeof Chart === "undefined") return null;

    return new Chart(canvas, {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label,
                data: [],
                borderColor: warna,
                backgroundColor: `${warna}22`,
                fill: true,
                tension: 0.35,
                borderWidth: 2,
                pointRadius: 0,
                spanGaps: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue("--muted").trim(),
                        maxTicksLimit: 7,
                        maxRotation: 0
                    },
                    grid: { color: "rgba(130, 150, 140, 0.10)" }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue("--muted").trim()
                    },
                    grid: { color: "rgba(130, 150, 140, 0.14)" }
                }
            }
        }
    });
}

const grafikRealTime = {
    tanah: buatGrafikRealTime("grafikRealTimeTanah", "Soil Moisture (%)", "#91d66b"),
    suhu: buatGrafikRealTime("grafikRealTimeSuhu", "Suhu (°C)", "#70a7ff"),
    udara: buatGrafikRealTime("grafikRealTimeUdara", "Kelembapan Udara (%)", "#70d7cf")
};

function nilaiSensorTeks(value, digits = 1) {
    return value === null || value === undefined || !Number.isFinite(Number(value))
        ? "--"
        : Number(value).toFixed(digits);
}

function statusPembacaanSensor() {
    const soil = sensorData.kelembapanTanah;
    const suhu = sensorData.suhu;
    const udara = sensorData.kelembapanUdara;
    const warning = (soil !== null && (soil < 65 || soil > 78)) ||
        (suhu !== null && (suhu < 18 || suhu > 24)) ||
        (udara !== null && (udara < 60 || udara > 75));
    return warning ? "Peringatan" : "Normal";
}

// Fungsi khusus menyimpan ke tab History setiap 10 menit (lokal + Firebase)
function catatRiwayatPer10Menit(entry) {
    const sekarangMs = Date.now();
    const selisihMs = sekarangMs - waktuTerakhirCatatHistory;

    if (selisihMs < HISTORY_LOG_INTERVAL_MS) {
        return; // Belum genap 10 menit dari catatan terakhir
    }

    waktuTerakhirCatatHistory = sekarangMs;

    sensorHistory.push(entry);
    if (sensorHistory.length > PERSISTED_SENSOR_HISTORY_LIMIT) {
        sensorHistory.shift();
    }
    simpanRiwayat(SENSOR_HISTORY_STORAGE_KEY, sensorHistory);
    renderHistory();

    // Simpan juga ke Firebase Realtime Database pada node /history/sensor
    if (firebaseTerhubung) {
        push(ref(db, "history/sensor"), entry)
            .then(() => console.log("Riwayat sensor 10 menit tersimpan ke Firebase:", entry.timestamp))
            .catch(err => console.error("Gagal menyimpan riwayat 10 menit ke Firebase:", err));
    }
}

function tambahPembacaanRealTime() {
    const entry = {
        timestamp: new Date().toISOString(),
        kelembapanTanah: sensorData.kelembapanTanah,
        suhu: sensorData.suhu,
        kelembapanUdara: sensorData.kelembapanUdara,
        pompa: pompaMenyala ? "ON" : "OFF",
        status: statusPembacaanSensor()
    };

    // 1. Cek apakah sudah waktunya mencatat ke Riwayat (per 10 menit)
    catatRiwayatPer10Menit(entry);

    // 2. Selalu perbarui tabel & grafik live di menu Data Real-time
    realtimeHistory.push(entry);
    if (realtimeHistory.length > REALTIME_HISTORY_LIMIT) realtimeHistory.shift();
    realtimeChartHistory.push(entry);
    if (realtimeChartHistory.length > REALTIME_CHART_HISTORY_LIMIT) realtimeChartHistory.shift();
    renderPembacaanRealTime();
}

function renderPembacaanRealTime() {
    const body = document.getElementById("realtimeTableBody");
    const count = document.getElementById("realtimeCount");
    if (count) count.textContent = `(${realtimeHistory.length} pembacaan terakhir)`;

    if (body) {
        if (!realtimeHistory.length) {
            body.innerHTML = '<tr class="realtime-empty-row"><td colspan="6">Menunggu data sensor real-time.</td></tr>';
        } else {
            body.replaceChildren(...realtimeHistory.slice().reverse().map(entry => {
                const row = document.createElement("tr");
                const values = [
                    new Date(entry.timestamp).toLocaleString("sv-SE").replace("T", " "),
                    nilaiSensorTeks(entry.kelembapanTanah),
                    nilaiSensorTeks(entry.suhu),
                    nilaiSensorTeks(entry.kelembapanUdara),
                    entry.pompa,
                    entry.status
                ];
                values.forEach((value, index) => {
                    const cell = document.createElement("td");
                    if (index === 5) {
                        const badge = document.createElement("span");
                        badge.className = `realtime-status-badge ${entry.status === "Normal" ? "is-normal" : "is-warning"}`;
                        badge.textContent = value;
                        cell.appendChild(badge);
                    } else {
                        cell.textContent = value;
                    }
                    row.appendChild(cell);
                });
                return row;
            }));
        }
    }

    const labels = realtimeChartHistory.map(entry => new Date(entry.timestamp).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    }));
    [
        [grafikRealTime.tanah, "kelembapanTanah"],
        [grafikRealTime.suhu, "suhu"],
        [grafikRealTime.udara, "kelembapanUdara"]
    ].forEach(([chart, property]) => {
        if (!chart) return;
        chart.data.labels = labels;
        chart.data.datasets[0].data = realtimeChartHistory.map(entry => entry[property]);
        chart.update("none");
    });
}

const historyColumns = {
    sensor: [
        ["timestamp", "Waktu (Interval 10 Menit)"],
        ["kelembapanTanah", "Soil (%)"],
        ["suhu", "Suhu (°C)"],
        ["kelembapanUdara", "Kelembapan (%)"],
        ["pompa", "Pompa"],
        ["status", "Status"]
    ],
    cnn: [
        ["timestamp", "Waktu"],
        ["fileName", "Nama file"],
        ["width", "Lebar daun (px)"],
        ["status", "Status"],
        ["result", "Hasil"]
    ]
};

function renderHistory() {
    const head = document.getElementById("historyTableHead");
    const body = document.getElementById("historyTableBody");
    const count = document.getElementById("historyCount");
    const panel = document.getElementById("historyTablePanel");
    const activeTab = document.querySelector(`.history-tab[data-history-type="${activeHistoryType}"]`);
    if (!head || !body) return;

    const entries = activeHistoryType === "sensor" ? sensorHistory : cnnHistory;
    const columns = historyColumns[activeHistoryType];
    const query = (document.getElementById("historySearch")?.value || "").trim().toLocaleLowerCase("id-ID");
    const filteredEntries = entries.filter(entry => columns.some(([key]) =>
        String(entry[key] ?? "").toLocaleLowerCase("id-ID").includes(query)
    ));

    if (count) {
        count.textContent = activeHistoryType === "sensor"
            ? `${filteredEntries.length} dari ${entries.length} data (dicatat otomatis per 10 menit).`
            : `${filteredEntries.length} dari ${entries.length} data.`;
    }
    if (panel && activeTab) panel.setAttribute("aria-labelledby", activeTab.id);

    head.replaceChildren();
    const headerRow = document.createElement("tr");
    columns.forEach(([, label]) => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = label;
        headerRow.appendChild(cell);
    });
    head.appendChild(headerRow);

    body.replaceChildren();
    if (!filteredEntries.length) {
        const row = document.createElement("tr");
        row.className = "history-empty-row";
        const cell = document.createElement("td");
        cell.colSpan = columns.length;
        cell.textContent = entries.length ? "Tidak ada data yang cocok." : "Belum ada riwayat.";
        row.appendChild(cell);
        body.appendChild(row);
        return;
    }

    filteredEntries.slice().reverse().forEach(entry => {
        const row = document.createElement("tr");
        columns.forEach(([key]) => {
            const cell = document.createElement("td");
            const value = entry[key];
            cell.textContent = key === "timestamp" && value
                ? new Date(value).toLocaleString("id-ID")
                : value === null || value === undefined || value === ""
                    ? "--"
                    : String(value);
            row.appendChild(cell);
        });
        body.appendChild(row);
    });
}

function escapeCsvValue(value) {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
}

function exportHistoryCsv() {
    const entries = activeHistoryType === "sensor" ? sensorHistory : cnnHistory;
    const columns = historyColumns[activeHistoryType];
    const csv = [
        columns.map(([, label]) => escapeCsvValue(label)).join(","),
        ...entries.map(entry => columns.map(([key]) => escapeCsvValue(entry[key])).join(","))
    ].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `riwayat-${activeHistoryType}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}

document.querySelectorAll(".history-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        activeHistoryType = tab.dataset.historyType;
        document.querySelectorAll(".history-tab").forEach(item => {
            const selected = item === tab;
            item.classList.toggle("active", selected);
            item.setAttribute("aria-selected", String(selected));
        });
        renderHistory();
    });
});

document.getElementById("historySearch")?.addEventListener("input", renderHistory);
document.getElementById("historyExport")?.addEventListener("click", exportHistoryCsv);
document.getElementById("historyDelete")?.addEventListener("click", () => {
    if (!window.confirm("Hapus semua riwayat pada tab ini?")) return;
    let saved;
    if (activeHistoryType === "sensor") {
        sensorHistory = [];
        waktuTerakhirCatatHistory = 0;
        saved = simpanRiwayat(SENSOR_HISTORY_STORAGE_KEY, sensorHistory);
        if (firebaseTerhubung) {
            set(ref(db, "history/sensor"), null)
                .catch(err => console.error("Gagal menghapus riwayat Firebase:", err));
        }
    } else {
        cnnHistory = [];
        saved = simpanRiwayat(CNN_HISTORY_STORAGE_KEY, cnnHistory);
    }
    const message = document.getElementById("historyMessage");
    if (message && saved) {
        message.textContent = "Riwayat pada tab ini telah dihapus.";
        message.hidden = false;
    }
    renderHistory();
});

renderHistory();

function refreshRealtimeChartTheme() {
    const muted = getComputedStyle(document.body).getPropertyValue("--muted").trim();
    Object.values(grafikRealTime).forEach(chart => {
        if (!chart) return;
        chart.options.scales.x.ticks.color = muted;
        chart.options.scales.y.ticks.color = muted;
        chart.update("none");
    });
}


// ==========================================================
// 7. DATA SENSOR
// ==========================================================

let sensorData = {

    suhu: null,

    kelembapanUdara: null,

    kelembapanTanah: null

};


// ==========================================================
// 8. UPDATE SENSOR
// ==========================================================

function updateSensorData(data) {

    if (!data) return;


    // ------------------------------
    // SUHU
    // ------------------------------

    if (
        data.suhu !== undefined &&
        data.suhu !== null
    ) {

        const nilai =
            Number(data.suhu);

        if (!isNaN(nilai)) {

            sensorData.suhu =
                nilai;


            const element =
                document.getElementById(
                    "suhu"
                );

            if (element) {

                element.innerHTML =
                    nilai.toFixed(1) +
                    ' <small>°C</small>';

            }


            const status =
                document.getElementById(
                    "statusSuhu"
                );

            if (status) {

                status.textContent =
                    (
                        nilai >= 18 &&
                        nilai <= 24
                    )
                        ? "Ideal"
                        : "Perlu perhatian";

            }


            tambahDataGrafik(
                grafikDashboard.suhu,
                nilai
            );

        }

    }


    // ------------------------------
    // KELEMBAPAN UDARA
    // ------------------------------

    if (
        data.kelembapanUdara !== undefined &&
        data.kelembapanUdara !== null
    ) {

        const nilai =
            Number(
                data.kelembapanUdara
            );

        if (!isNaN(nilai)) {

            sensorData.kelembapanUdara =
                nilai;


            const element =
                document.getElementById(
                    "kelembapanUdara"
                );

            if (element) {

                element.innerHTML =
                    nilai.toFixed(1) +
                    ' <small>%</small>';

            }


            const status =
                document.getElementById(
                    "statusUdara"
                );

            if (status) {

                status.textContent =
                    (
                        nilai >= 60 &&
                        nilai <= 75
                    )
                        ? "Ideal"
                        : "Perlu perhatian";

            }


            tambahDataGrafik(
                grafikDashboard.udara,
                nilai
            );

        }

    }


    // ------------------------------
    // KELEMBAPAN TANAH
    // ------------------------------

    if (
        data.kelembapanTanah !== undefined &&
        data.kelembapanTanah !== null
    ) {

        updateKelembapanTanah(
            data.kelembapanTanah,
            true
        );

    }

    updateLSTMSensorSummary();
    if (
        data.suhu !== undefined ||
        data.kelembapanUdara !== undefined ||
        data.kelembapanTanah !== undefined
    ) {
        tambahPembacaanRealTime();
    }

}


window.updateSensorData =
    updateSensorData;


// ==========================================================
// 9. TAMBAH DATA GRAFIK
// ==========================================================

function tambahDataGrafik(
    chart,
    nilai
) {

    if (
        !chart ||
        nilai === null ||
        nilai === undefined
    ) {
        return;
    }


    const waktu =
        new Date().toLocaleTimeString(
            "id-ID",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );


    chart.data.labels.push(waktu);

    chart.data.datasets[0].data.push(
        Number(nilai)
    );


    if (
        chart.data.labels.length >
        20
    ) {

        chart.data.labels.shift();

        chart.data.datasets[0]
            .data.shift();

    }


    chart.update("none");

}


// ==========================================================
// 10. BATAS POMPA
// ==========================================================

const BATAS_POMPA_ON = 65;

const BATAS_POMPA_OFF = 78;


// ==========================================================
// 11. MODE SISTEM
// ==========================================================

const modeSistem =
    "otomatis";


// ==========================================================
// 12. STATUS POMPA
// ==========================================================

let pompaMenyala =
    false;


// ==========================================================
// 13. UPDATE TAMPILAN POMPA
// ==========================================================

function updateTampilanPompa() {

    const statusDetail =
        document.getElementById(
            "statusPompaDetail"
        );

    const indikator =
        document.getElementById(
            "indikatorPompa"
        );

    const keterangan =
        document.getElementById(
            "keteranganModePompa"
        );


    if (statusDetail) {

        statusDetail.textContent =
            pompaMenyala
                ? "Pompa dalam keadaan NYALA"
                : "Pompa dalam keadaan MATI";

    }


    if (indikator) {

        indikator.textContent =
            pompaMenyala
                ? "Pompa menyala"
                : "Pompa mati";

    }


    if (keterangan) {
        keterangan.textContent =
            "Mode otomatis aktif. Pompa dikendalikan berdasarkan kelembapan tanah.";

    }

}


// ==========================================================
// 14. SET POMPA (TERHUBUNG KE FIREBASE)
// ==========================================================

function setPompa(
    statusBaru,
    kirimKeFirebase = true
) {

    const statusBoolean = Boolean(statusBaru);
    const berubah = pompaMenyala !== statusBoolean;

    pompaMenyala = statusBoolean;

    updateTampilanPompa();

    if (kirimKeFirebase && berubah && firebaseTerhubung) {
        update(ref(db, "kontrol"), {
            pompa: statusBoolean ? 1 : 0,
            statusPompa: statusBoolean ? "ON" : "OFF"
        }).catch(err => console.error("Gagal memperbarui status pompa ke Firebase:", err));
    }

}


// ==========================================================
// 16. KELEMBAPAN TANAH
// ==========================================================

function updateKelembapanTanah(
    nilai,
    skipRealtimeEntry = false
) {

    nilai =
        Number(nilai);

    if (isNaN(nilai)) {
        return;
    }


    sensorData.kelembapanTanah =
        nilai;


    const tampilan =
        document.getElementById(
            "kelembapan"
        );


    if (tampilan) {

        tampilan.innerHTML =
            nilai.toFixed(1) +
            ' <small>%</small>';

    }


    const kondisi =
        document.getElementById(
            "kondisi"
        );


    if (kondisi) {

        if (
            nilai <
            BATAS_POMPA_ON
        ) {

            kondisi.textContent =
                "Kering";

        }
        else if (
            nilai >
            BATAS_POMPA_OFF
        ) {

            kondisi.textContent =
                "Basah";

        }
        else {

            kondisi.textContent =
                "Ideal";

        }

    }


    tambahDataGrafik(
        grafikDashboard.tanah,
        nilai
    );


    if (
        modeSistem ===
        "otomatis"
    ) {

        kontrolPompaOtomatis(
            nilai
        );

    }

    if (!skipRealtimeEntry) tambahPembacaanRealTime();

}


window.updateKelembapanTanah =
    updateKelembapanTanah;


// ==========================================================
// 17. KONTROL POMPA OTOMATIS
// ==========================================================

function kontrolPompaOtomatis(
    nilai
) {

    nilai =
        Number(nilai);

    if (isNaN(nilai)) {
        return;
    }


    if (
        nilai <
        BATAS_POMPA_ON
    ) {

        setPompa(true);

        return;

    }


    if (
        nilai >
        BATAS_POMPA_OFF
    ) {

        setPompa(false);

        return;

    }

}


updateTampilanPompa();


// ==========================================================
// 20. TEMA
// ==========================================================

const tombolTema =
    document.getElementById(
        "tombolTema"
    );


if (tombolTema) {

    tombolTema.addEventListener(
        "click",
        function () {

            document.body
                .classList
                .toggle(
                    "light-mode"
                );
            refreshRealtimeChartTheme();

        }
    );

}


// ==========================================================
// 21. LSTM
// ==========================================================

const btnRefreshLSTM =
    document.getElementById(
        "btnRefreshLSTM"
    );

function formatLSTMSensor(value, unit) {
    const number = Number(value);
    return value !== null && value !== undefined && Number.isFinite(number)
        ? `${number.toFixed(1)} ${unit}`
        : `-- ${unit}`;
}

function updateLSTMSensorSummary() {
    const soil = document.getElementById("lstmKelembapanTanahSaatIni");
    const temperature = document.getElementById("lstmSuhuSaatIni");
    const humidity = document.getElementById("lstmKelembapanUdaraSaatIni");
    const advice = document.getElementById("lstmSaranUmum");

    if (soil) soil.textContent = formatLSTMSensor(sensorData.kelembapanTanah, "%");
    if (temperature) temperature.textContent = formatLSTMSensor(sensorData.suhu, "°C");
    if (humidity) humidity.textContent = formatLSTMSensor(sensorData.kelembapanUdara, "%");
    if (!lstmPredictionData) {
        for (let day = 1; day <= 4; day += 1) {
            const moistureValue = document.getElementById(`lstmKelembapan${day}`);
            const temperatureValue = document.getElementById(`lstmSuhu${day}`);
            if (moistureValue) moistureValue.textContent = formatLSTMSensor(sensorData.kelembapanTanah, "%");
            if (temperatureValue) temperatureValue.textContent = formatLSTMSensor(sensorData.suhu, "°C");
        }
    }

    if (!advice) return;
    const recommendations = [];
    if (sensorData.kelembapanTanah !== null) {
        if (sensorData.kelembapanTanah < 65) recommendations.push("Tanah cenderung kering, siapkan penyiraman atau pastikan pompa aktif");
        else if (sensorData.kelembapanTanah > 78) recommendations.push("Tanah terlalu lembap, kurangi penyiraman sementara");
    }
    if (sensorData.suhu !== null) {
        if (sensorData.suhu < 18) recommendations.push("Suhu rendah, lindungi tanaman dari dingin");
        else if (sensorData.suhu > 24) recommendations.push("Suhu tinggi, bantu sirkulasi udara dan kurangi paparan panas");
    }
    if (sensorData.kelembapanUdara !== null && sensorData.kelembapanUdara < 60) {
        recommendations.push("Udara kering, pertimbangkan misting");
    } else if (sensorData.kelembapanUdara !== null && sensorData.kelembapanUdara > 75) {
        recommendations.push("Kelembapan udara tinggi, pastikan sirkulasi tetap baik");
    }
    const hasSensorData = [
        sensorData.kelembapanTanah,
        sensorData.suhu,
        sensorData.kelembapanUdara
    ].some(value => value !== null);
    advice.textContent = recommendations.length
        ? `${recommendations.join(". ")}.`
        : hasSensorData
            ? "Kondisi sensor saat ini berada dalam rentang ideal."
            : "Menunggu data sensor untuk memberikan saran perawatan.";
}

const umurLSTMHari = document.getElementById("umurLSTMHari");
const tanggalTanamLSTM = document.getElementById("tanggalTanamLSTM");
let chartKematanganLSTM = null;
let lstmPredictionData = null;

function umurTanamanSekarang() {
    if (tanggalTanam && tanggalTanam.value) {
        const plantingDate = new Date(`${tanggalTanam.value}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (!Number.isNaN(plantingDate.getTime()) && plantingDate <= today) {
            return Math.floor((today - plantingDate) / 86400000) + 1;
        }
    }
    return null;
}

function sinkronkanUmurLSTM() {
    const age = umurTanamanSekarang();
    if (umurLSTMHari && age !== null) umurLSTMHari.value = age;
    if (tanggalTanamLSTM && tanggalTanam && tanggalTanam.value) {
        tanggalTanamLSTM.value = tanggalTanam.value;
    }
}

function renderGrafikKematanganLSTM() {
    if (!chartKematanganLSTM) return;
    const data = lstmPredictionData || {};
    const labels = Array.from({ length: 11 }, (_, index) => `HST ${index * 4}`);
    const actualValues = Array(labels.length).fill(null);
    const projectionValues = Array(labels.length).fill(null);
    const history = Array.isArray(data.history) ? data.history : (Array.isArray(data.actual) ? data.actual : []);

    history.forEach(point => {
        const day = Number(point.hari ?? point.day ?? point.hst);
        const value = Number(point.value ?? point.persen ?? point.maturity);
        const index = Math.round(day / 4);
        if (Number.isFinite(day) && Number.isFinite(value) && index >= 0 && index < actualValues.length) {
            actualValues[index] = value;
        }
    });

    (Array.isArray(data.predictions) ? data.predictions : []).slice(0, 4).forEach((point, index) => {
        const ageValue = Number(umurLSTMHari && umurLSTMHari.value);
        const currentAge = Number.isFinite(ageValue) && ageValue > 0 ? ageValue : null;
        const forecastDay = Number(point.hari ?? point.day ?? (currentAge === null ? (index + 1) * 4 : currentAge + index + 1));
        const value = Number(point.value ?? point.prediction ?? point.persen);
        const chartIndex = Math.round(forecastDay / 4);
        if (Number.isFinite(forecastDay) && Number.isFinite(value) && value >= 0 && value <= 100 && chartIndex >= 0 && chartIndex < projectionValues.length) {
            projectionValues[chartIndex] = value;
        }
    });

    chartKematanganLSTM.data.datasets[0].data = actualValues;
    chartKematanganLSTM.data.datasets[1].data = projectionValues;
    chartKematanganLSTM.update("none");

    const status = document.getElementById("statusGrafikLSTM");
    if (status) {
        status.textContent = actualValues.some(value => value !== null)
            ? "Data aktual tersedia"
            : projectionValues.some(value => value !== null)
                ? "Proyeksi tersedia"
                : "Menunggu data aktual";
    }
}

function initGrafikKematanganLSTM() {
    const canvas = document.getElementById("grafikKematanganLSTM");
    if (!canvas || typeof Chart === "undefined") return;
    chartKematanganLSTM = new Chart(canvas, {
        type: "line",
        data: {
            labels: Array.from({ length: 11 }, (_, index) => `HST ${index * 4}`),
            datasets: [
                {
                    label: "Kematangan aktual (%)",
                    data: Array(11).fill(null),
                    borderColor: "#91d66b",
                    backgroundColor: "rgba(145, 214, 107, 0.12)",
                    tension: 0.3,
                    spanGaps: true,
                    pointRadius: 3
                },
                {
                    label: "Proyeksi menuju panen (%)",
                    data: Array(11).fill(null),
                    borderColor: "#91a795",
                    borderDash: [6, 5],
                    backgroundColor: "transparent",
                    tension: 0.3,
                    spanGaps: true,
                    pointRadius: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    ticks: { callback: value => `${value}%` },
                    grid: { color: "rgba(130, 150, 140, 0.14)" }
                },
                x: { grid: { color: "rgba(130, 150, 140, 0.10)" } }
            },
            plugins: {
                legend: { position: "top", align: "center" }
            }
        }
    });
    renderGrafikKematanganLSTM();
}

if (tanggalTanamLSTM) {
    tanggalTanamLSTM.addEventListener("change", function () {
        if (tanggalTanam) {
            tanggalTanam.value = this.value;
            hitungUmurTanaman();
        }
        sinkronkanUmurLSTM();
        renderGrafikKematanganLSTM();
    });
}

if (tanggalTanam) {
    tanggalTanam.addEventListener("change", sinkronkanUmurLSTM);
}

if (umurLSTMHari) {
    umurLSTMHari.addEventListener("input", renderGrafikKematanganLSTM);
}

for (let day = 1; day <= 4; day += 1) {
    const input = document.getElementById(`lstmGambarInput${day}`);
    const image = document.getElementById(`lstmGambar${day}`);
    const placeholder = document.getElementById(`lstmGambarPlaceholder${day}`);
    if (!input || !image || !placeholder) continue;

    input.addEventListener("change", function () {
        const file = this.files && this.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            alert("Silakan pilih file gambar.");
            this.value = "";
            return;
        }
        if (image.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
        const objectUrl = URL.createObjectURL(file);
        image.dataset.objectUrl = objectUrl;
        image.onload = () => {
            image.style.display = "block";
            placeholder.hidden = true;
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            delete image.dataset.objectUrl;
            image.removeAttribute("src");
            image.style.display = "none";
            placeholder.hidden = false;
            this.value = "";
            alert("Gambar tidak dapat dibuka.");
        };
        image.src = objectUrl;
    });
}

sinkronkanUmurLSTM();
updateLSTMSensorSummary();
initGrafikKematanganLSTM();

function resetLSTMDisplay() {

    for (
        let i = 1;
        i <= 4;
        i++
    ) {

        const pred =
            document.getElementById(
                "lstmPred" + i
            );

        const bar =
            document.getElementById(
                "lstmBar" + i
            );

        const badge =
            document.getElementById(
                "lstmBadge" + i
            );

        const kondisi =
            document.getElementById(
                "lstmKondisi" + i
            );

        const tahap =
            document.getElementById(
                "lstmTahap" + i
            );

        const hari =
            document.getElementById(
                "lstmHari" + i
            );

        const dap =
            document.getElementById(
                "lstmDAP" + i
            );

        const sensor =
            document.getElementById(
                "lstmSensor" + i
            );
        const moisture =
            document.getElementById("lstmKelembapan" + i);
        const temperature =
            document.getElementById("lstmSuhu" + i);
        const advice =
            document.getElementById("lstmSaran" + i);


        if (pred) {
            pred.textContent =
                "--%";
        }

        if (bar) {
            bar.style.width =
                "0%";
        }

        if (badge) {
            badge.textContent =
                "Menunggu data";
        }

        if (kondisi) {
            kondisi.textContent =
                "Menunggu data";
        }

        if (tahap) {
            tahap.textContent =
                "Menunggu data";
        }

        if (hari) {
            hari.textContent =
                "--";
        }

        if (dap) {
            dap.textContent =
                "--";
        }

        if (sensor) {
            sensor.textContent =
                "--";
        }

        if (moisture) moisture.textContent = "--";
        if (temperature) temperature.textContent = "--";
        if (advice) advice.textContent = "Menunggu data sensor dari Firebase.";

    }

    lstmPredictionData = null;
    renderGrafikKematanganLSTM();

}


function updateLSTMData(
    data
) {

    if (
        !data ||
        !Array.isArray(
            data.predictions
        )
    ) {

        resetLSTMDisplay();

        return;

    }

    resetLSTMDisplay();
    lstmPredictionData = data;

    data.predictions
        .slice(0, 4)
        .forEach(
            (
                prediction,
                index
            ) => {

                const nomor =
                    index + 1;


                const nilai =
                    Number(
                        prediction.value ??
                        prediction.prediction ??
                        prediction.persen
                    );


                const hari =
                    prediction.hari ??
                    prediction.day ??
                    "--";


                const tahap =
                    prediction.tahap ??
                    prediction.stage ??
                    "Menunggu data";


                const kondisi =
                    prediction.kondisi ??
                    prediction.condition ??
                    "Menunggu data";


                const dap =
                    prediction.dap ??
                    "--";


                const sensor =
                    prediction.sensor ??
                    "--";


                const pred =
                    document.getElementById(
                        "lstmPred" +
                        nomor
                    );


                const bar =
                    document.getElementById(
                        "lstmBar" +
                        nomor
                    );


                const badge =
                    document.getElementById(
                        "lstmBadge" +
                        nomor
                    );


                const kondisiElement =
                    document.getElementById(
                        "lstmKondisi" +
                        nomor
                    );


                const tahapElement =
                    document.getElementById(
                        "lstmTahap" +
                        nomor
                    );


                const hariElement =
                    document.getElementById(
                        "lstmHari" +
                        nomor
                    );


                const dapElement =
                    document.getElementById(
                        "lstmDAP" +
                        nomor
                    );


                const sensorElement =
                    document.getElementById(
                        "lstmSensor" +
                        nomor
                    );
                const moistureElement =
                    document.getElementById("lstmKelembapan" + nomor);
                const temperatureElement =
                    document.getElementById("lstmSuhu" + nomor);
                const adviceElement =
                    document.getElementById("lstmSaran" + nomor);
                const soilMoisture =
                    prediction.kelembapanTanah ??
                    prediction.soilMoisture ??
                    data.kelembapanTanah ??
                    sensorData.kelembapanTanah;
                const temperature =
                    prediction.suhu ??
                    prediction.temperature ??
                    data.suhu ??
                    sensorData.suhu;


                if (pred) {

                    pred.textContent =
                        isNaN(nilai)
                            ? "--%"
                            : nilai.toFixed(1) + "%";

                }


                if (bar) {

                    bar.style.width =
                        isNaN(nilai)
                            ? "0%"
                            : Math.min(
                                Math.max(
                                    nilai,
                                    0
                                ),
                                100
                            ) + "%";

                }


                if (badge) {

                    badge.textContent =
                        tahap;

                }


                if (kondisiElement) {

                    kondisiElement.textContent =
                        kondisi;

                }


                if (tahapElement) {

                    tahapElement.textContent =
                        tahap;

                }


                if (hariElement) {

                    hariElement.textContent =
                        hari;

                }


                if (dapElement) {

                    dapElement.textContent =
                        dap;

                }


                if (sensorElement) {

                    sensorElement.textContent =
                        sensor;

                }

                if (moistureElement) {
                    moistureElement.textContent =
                        formatLSTMSensor(soilMoisture, "%");
                }

                if (temperatureElement) {
                    temperatureElement.textContent =
                        formatLSTMSensor(temperature, "°C");
                }

                if (adviceElement) {
                    adviceElement.textContent =
                        kondisi !== "Menunggu data" ? kondisi : "Menunggu data sensor dari Firebase.";
                }

            }
        );


    const emptyNote =
        document.getElementById(
            "lstmEmptyNote"
        );


    if (emptyNote) {

        emptyNote.textContent =
            "Hasil prediksi LSTM berhasil diperbarui.";

    }

    renderGrafikKematanganLSTM();

}


window.updateLSTMData =
    updateLSTMData;


if (btnRefreshLSTM) {

    btnRefreshLSTM.addEventListener(
        "click",
        function () {
            const emptyNote =
                document.getElementById(
                    "lstmEmptyNote"
                );

            const age = Number(umurLSTMHari && umurLSTMHari.value);
            if (!Number.isInteger(age) || age < 1 || age > 365) {
                if (emptyNote) {
                    emptyNote.textContent = "Masukkan umur tanaman (HST) antara 1 dan 365 untuk menjalankan prediksi.";
                }
                if (umurLSTMHari) umurLSTMHari.focus();
                return;
            }

            if (firebaseTerhubung) {
                update(ref(db, "lstm/request"), {
                    umurHST: age,
                    suhu: sensorData.suhu,
                    kelembapanUdara: sensorData.kelembapanUdara,
                    kelembapanTanah: sensorData.kelembapanTanah,
                    requestedAt: new Date().toISOString()
                }).then(() => {
                    if (emptyNote) {
                        emptyNote.textContent = "Permintaan prediksi LSTM telah dikirim ke Firebase. Menunggu hasil model...";
                    }
                }).catch(err => {
                    console.error("Gagal mengirim permintaan prediksi LSTM:", err);
                });
            } else if (emptyNote) {
                emptyNote.textContent = lstmPredictionData
                    ? "Data prediksi terakhir ditampilkan. Firebase sedang terputus."
                    : "Prediksi belum tersedia: pastikan Firebase terhubung.";
            }
            renderGrafikKematanganLSTM();
        }
    );

}


// ==========================================================
// 22. GRAFIK PREDIKSI
// ==========================================================

const grafikPrediksi =
    document.getElementById(
        "grafikPrediksi"
    );


let chartPrediksi = null;


if (grafikPrediksi) {

    chartPrediksi =
        new Chart(
            grafikPrediksi,
            {

                type: "line",

                data: {

                    labels: [],

                    datasets: [
                        {

                            label:
                                "Prediksi Kematangan",

                            data: [],

                            borderColor:
                                "#4d83ee",

                            backgroundColor:
                                "rgba(77,131,238,0.12)",

                            fill: true,

                            tension: 0.4,

                            borderWidth: 2,

                            pointRadius: 3

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio:
                        false,

                    plugins: {

                        legend: {
                            display: false
                        }

                    }

                }

            }
        );

}


// ==========================================================
// 23. CNN - UPLOAD FOTO
// ==========================================================

const uploadFoto =
    document.getElementById(
        "uploadFoto"
    );


const previewGambar =
    document.getElementById(
        "previewGambar"
    );


const hasilDeteksi =
    document.getElementById(
        "hasilDeteksi"
    );

const previewAsliKosong = document.getElementById("previewAsliKosong");
const previewSegmentasiKosong = document.getElementById("previewSegmentasiKosong");
const segmentasiGambar = document.getElementById("segmentasiGambar");
const hapusGambarCNN = document.getElementById("hapusGambarCNN");
const statusPrediksiCNN = document.getElementById("statusPrediksiCNN");
const statusHamaCNN = document.getElementById("statusHamaCNN");
const lebarDaunCNN = document.getElementById("lebarDaunCNN");
const catatanPrediksiCNN = document.getElementById("catatanPrediksiCNN");
const hasilHamaCNN = document.getElementById("hasilHamaCNN");
let cnnImageUrl = null;
const ipKameraCNN = document.getElementById("ipKameraCNN");
const hubungkanKameraCNN = document.getElementById("hubungkanKameraCNN");
const ambilFotoKameraCNN = document.getElementById("ambilFotoKameraCNN");
const pilihFotoKameraCNN = document.getElementById("pilihFotoKameraCNN");
const streamKameraCNN = document.getElementById("streamKameraCNN");
const placeholderKameraCNN = document.getElementById("placeholderKameraCNN");
const statusKameraCNN = document.getElementById("statusKameraCNN");
const pesanKameraCNN = document.getElementById("pesanKameraCNN");
let alamatKameraCNN = null;
let kameraTerhubung = false;
let timerKoneksiKameraCNN = null;

function gambarGrafikKematangan() {
    const canvas = document.getElementById("grafikKematanganCNN");
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.scale(ratio, ratio);
    context.clearRect(0, 0, width, height);

    const left = 43;
    const right = width - 8;
    const top = 10;
    const bottom = height - 31;
    context.font = "12px Arial";
    context.textAlign = "right";
    context.textBaseline = "middle";

    for (let value = 0; value <= 100; value += 10) {
        const y = bottom - (bottom - top) * value / 100;
        context.beginPath();
        context.strokeStyle = "rgba(130, 150, 140, 0.18)";
        context.moveTo(left, y);
        context.lineTo(right, y);
        context.stroke();
        context.fillStyle = getComputedStyle(document.body).getPropertyValue("--muted").trim();
        context.fillText(`${value}%`, left - 7, y);
    }

    const labels = ["Masa Pertumbuhan", "Mendekati Panen", "Siap Panen"];
    context.textAlign = "center";
    context.textBaseline = "top";
    context.fillStyle = getComputedStyle(document.body).getPropertyValue("--muted").trim();
    labels.forEach((label, index) => {
        const x = left + (right - left) * (index + 0.5) / labels.length;
        context.fillText(label, x, bottom + 10);
    });
}

function gambarSegmentasi(image) {
    if (!segmentasiGambar) return null;

    const maxDimension = 1000;
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const source = document.createElement("canvas");
    source.width = width;
    source.height = height;

    const sourceContext = source.getContext("2d", { willReadFrequently: true });
    const outputContext = segmentasiGambar.getContext("2d");
    if (!sourceContext || !outputContext) {
        throw new Error("Browser tidak dapat memproses gambar ini.");
    }

    sourceContext.drawImage(image, 0, 0, width, height);
    const pixels = sourceContext.getImageData(0, 0, width, height);
    const output = outputContext.createImageData(width, height);
    let minX = width;
    let maxX = -1;

    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const index = (y * width + x) * 4;
            const red = pixels.data[index];
            const green = pixels.data[index + 1];
            const blue = pixels.data[index + 2];
            let color = null;

            if (green > 45 && green > red * 1.08 && green > blue * 1.03) {
                color = [49, 199, 121];
                minX = Math.min(minX, x);
                maxX = Math.max(maxX, x);
            } else if (red > 90 && green > 80 && red > blue * 1.2 && green > blue * 1.15 && red < green * 1.25) {
                color = [230, 198, 59];
            } else if (red > 75 && red > green * 1.45 && red > blue * 1.3) {
                color = [226, 82, 82];
            } else if (red > 55 && red > green * 1.25 && green > blue * 1.12) {
                color = [193, 122, 53];
            } else if (blue > 55 && blue > red * 1.2 && blue > green * 1.1) {
                color = [55, 169, 218];
            }

            if (color) {
                output.data[index] = color[0];
                output.data[index + 1] = color[1];
                output.data[index + 2] = color[2];
                output.data[index + 3] = 220;
            }
        }
    }

    segmentasiGambar.width = width;
    segmentasiGambar.height = height;
    outputContext.putImageData(output, 0, 0);
    return maxX >= minX ? Math.round((maxX - minX + 1) / scale) : null;
}

function bersihkanGambarCNN() {
    if (cnnImageUrl) {
        URL.revokeObjectURL(cnnImageUrl);
        cnnImageUrl = null;
    }

    if (uploadFoto) uploadFoto.value = "";
    if (previewGambar) {
        previewGambar.removeAttribute("src");
        previewGambar.style.display = "none";
    }
    if (previewAsliKosong) previewAsliKosong.hidden = false;
    if (segmentasiGambar) {
        segmentasiGambar.style.display = "none";
        const context = segmentasiGambar.getContext("2d");
        if (context) context.clearRect(0, 0, segmentasiGambar.width, segmentasiGambar.height);
    }
    if (previewSegmentasiKosong) previewSegmentasiKosong.hidden = false;
    if (hasilDeteksi) hasilDeteksi.textContent = "Belum ada gambar.";
    if (lebarDaunCNN) lebarDaunCNN.textContent = "-- px";
    if (statusPrediksiCNN) statusPrediksiCNN.textContent = "Belum ada gambar";
    if (statusHamaCNN) statusHamaCNN.textContent = "Belum ada gambar";
    if (catatanPrediksiCNN) catatanPrediksiCNN.textContent = "Persentase akan tampil setelah model CNN terhubung.";
    if (hasilHamaCNN) hasilHamaCNN.textContent = "Hasil deteksi akan tampil setelah gambar diproses.";
    if (hapusGambarCNN) hapusGambarCNN.hidden = true;
}

function prosesGambarCNN(file) {
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
        alert("Silakan pilih gambar JPG atau PNG.");
        bersihkanGambarCNN();
        return;
    }

    if (cnnImageUrl) URL.revokeObjectURL(cnnImageUrl);
    cnnImageUrl = URL.createObjectURL(file);

    const image = new Image();
    image.onload = function () {
        try {
            if (previewGambar) {
                previewGambar.src = cnnImageUrl;
                previewGambar.style.display = "block";
            }
            if (previewAsliKosong) previewAsliKosong.hidden = true;

            const measuredWidth = gambarSegmentasi(image);
            if (segmentasiGambar) segmentasiGambar.style.display = "block";
            if (previewSegmentasiKosong) previewSegmentasiKosong.hidden = true;
            if (lebarDaunCNN) {
                lebarDaunCNN.textContent = measuredWidth ? `${measuredWidth} px` : "-- px";
            }
            if (hasilDeteksi) {
                hasilDeteksi.textContent = measuredWidth
                    ? "Segmentasi warna selesai. Lebar objek hijau terukur dalam piksel."
                    : "Gambar dimuat, tetapi area hijau tidak terdeteksi.";
            }
            if (statusPrediksiCNN) statusPrediksiCNN.textContent = "Gambar dimuat";
            if (statusHamaCNN) statusHamaCNN.textContent = "Model belum terhubung";
            if (catatanPrediksiCNN) {
                catatanPrediksiCNN.textContent = "Prediksi fase panen memerlukan model CNN terlatih yang belum terhubung ke aplikasi.";
            }
            if (hasilHamaCNN) {
                hasilHamaCNN.textContent = "Segmentasi warna tersedia. Klasifikasi hama & penyakit memerlukan model terlatih.";
            }
            cnnHistory.push({
                timestamp: new Date().toISOString(),
                fileName: file.name || "Foto kamera ESP32",
                width: measuredWidth,
                status: measuredWidth ? "Segmentasi selesai" : "Area hijau tidak terdeteksi",
                result: "Model CNN belum terhubung"
            });
            if (cnnHistory.length > PERSISTED_CNN_HISTORY_LIMIT) cnnHistory.shift();
            simpanRiwayat(CNN_HISTORY_STORAGE_KEY, cnnHistory);
            renderHistory();
            if (hapusGambarCNN) hapusGambarCNN.hidden = false;
        } catch (error) {
            console.error("Gagal memproses gambar CNN:", error);
            if (hasilDeteksi) hasilDeteksi.textContent = error.message;
            bersihkanGambarCNN();
            if (hasilDeteksi) hasilDeteksi.textContent = error.message;
        }
    };
    image.onerror = function () {
        bersihkanGambarCNN();
        if (hasilDeteksi) hasilDeteksi.textContent = "Gambar tidak dapat dibuka. Coba pilih file JPG atau PNG lain.";
    };
    image.src = cnnImageUrl;
}

function ubahStatusKameraCNN(label, status) {
    if (!statusKameraCNN) return;
    statusKameraCNN.textContent = label;
    statusKameraCNN.classList.remove("is-connected", "is-connecting", "is-error");
    if (status) statusKameraCNN.classList.add(status);
}

function buatAlamatKameraCNN() {
    const nilai = ipKameraCNN ? ipKameraCNN.value.trim() : "";
    if (!nilai) throw new Error("Masukkan IP ESP32-CAM terlebih dahulu.");

    let alamat;
    try {
        alamat = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(nilai) ? nilai : `http://${nilai}`);
    } catch {
        throw new Error("Alamat IP kamera tidak valid.");
    }

    if (alamat.protocol !== "http:" || !alamat.hostname || alamat.username || alamat.password ||
        (alamat.pathname !== "/" && alamat.pathname !== "") || alamat.search || alamat.hash) {
        throw new Error("Masukkan IP atau alamat HTTP ESP32-CAM tanpa path tambahan.");
    }
    return alamat;
}

function hentikanStreamKameraCNN() {
    if (timerKoneksiKameraCNN) {
        clearTimeout(timerKoneksiKameraCNN);
        timerKoneksiKameraCNN = null;
    }
    if (streamKameraCNN) {
        streamKameraCNN.onload = null;
        streamKameraCNN.onerror = null;
        streamKameraCNN.removeAttribute("src");
        streamKameraCNN.hidden = true;
    }
    if (placeholderKameraCNN) placeholderKameraCNN.hidden = false;
    kameraTerhubung = false;
    alamatKameraCNN = null;
    if (ambilFotoKameraCNN) ambilFotoKameraCNN.disabled = true;
}

if (hubungkanKameraCNN) {
    hubungkanKameraCNN.addEventListener("click", function () {
        if (kameraTerhubung) {
            hentikanStreamKameraCNN();
            hubungkanKameraCNN.textContent = "🔗 Hubungkan Kamera";
            ubahStatusKameraCNN("Belum Terhubung", "");
            if (pesanKameraCNN) pesanKameraCNN.textContent = "Koneksi kamera diputus.";
            return;
        }

        let alamat;
        try {
            alamat = buatAlamatKameraCNN();
        } catch (error) {
            ubahStatusKameraCNN("Alamat Tidak Valid", "is-error");
            if (pesanKameraCNN) pesanKameraCNN.textContent = error.message;
            return;
        }

        hentikanStreamKameraCNN();
        const alamatStream = new URL("/stream", alamat);
        if (!alamat.port) alamatStream.port = "81";
        alamatKameraCNN = alamat;
        ubahStatusKameraCNN("Menghubungkan...", "is-connecting");
        hubungkanKameraCNN.disabled = true;
        hubungkanKameraCNN.textContent = "Menghubungkan...";
        if (pesanKameraCNN) pesanKameraCNN.textContent = "Sedang mencoba menghubungkan ke ESP32-CAM...";

        const gagalKoneksi = () => {
            hentikanStreamKameraCNN();
            hubungkanKameraCNN.disabled = false;
            hubungkanKameraCNN.textContent = "🔗 Hubungkan Kamera";
            ubahStatusKameraCNN("Belum Terhubung", "is-error");
            if (pesanKameraCNN) {
                pesanKameraCNN.textContent = "Kamera tidak dapat diakses. Periksa IP, jaringan, dan endpoint /stream.";
            }
        };

        streamKameraCNN.onload = function () {
            if (timerKoneksiKameraCNN) {
                clearTimeout(timerKoneksiKameraCNN);
                timerKoneksiKameraCNN = null;
            }
            kameraTerhubung = true;
            streamKameraCNN.hidden = false;
            if (placeholderKameraCNN) placeholderKameraCNN.hidden = true;
            hubungkanKameraCNN.disabled = false;
            hubungkanKameraCNN.textContent = "Putuskan Kamera";
            if (ambilFotoKameraCNN) ambilFotoKameraCNN.disabled = false;
            ubahStatusKameraCNN("Terhubung", "is-connected");
            if (pesanKameraCNN) pesanKameraCNN.textContent = "Kamera terhubung. Ambil foto untuk menganalisis gambar.";
        };
        streamKameraCNN.onerror = gagalKoneksi;
        timerKoneksiKameraCNN = setTimeout(gagalKoneksi, 10000);
        streamKameraCNN.src = alamatStream.href;
    });
}

if (ambilFotoKameraCNN) {
    ambilFotoKameraCNN.addEventListener("click", async function () {
        if (!kameraTerhubung || !alamatKameraCNN) return;

        ambilFotoKameraCNN.disabled = true;
        if (pesanKameraCNN) pesanKameraCNN.textContent = "Sedang mengambil foto dari kamera...";
        try {
            const response = await fetch(new URL("/capture", alamatKameraCNN), { cache: "no-store" });
            if (!response.ok) throw new Error(`Kamera merespons HTTP ${response.status}.`);

            const blob = await response.blob();
            if (!["image/jpeg", "image/png"].includes(blob.type)) {
                throw new Error("Endpoint /capture tidak mengirim gambar JPG atau PNG.");
            }

            if (uploadFoto) uploadFoto.value = "";
            prosesGambarCNN(new File([blob], `foto-esp32-${Date.now()}.${blob.type === "image/png" ? "png" : "jpg"}`, {
                type: blob.type
            }));
            if (pesanKameraCNN) pesanKameraCNN.textContent = "Foto berhasil diambil dan dikirim ke analisis CNN.";
        } catch (error) {
            console.error("Gagal mengambil foto dari ESP32-CAM:", error);
            if (pesanKameraCNN) {
                pesanKameraCNN.textContent = `Gagal mengambil foto. Pastikan endpoint /capture aktif dan CORS kamera mengizinkan akses browser. ${error.message}`;
            }
        } finally {
            ambilFotoKameraCNN.disabled = !kameraTerhubung;
        }
    });
}

if (pilihFotoKameraCNN && uploadFoto) {
    pilihFotoKameraCNN.addEventListener("click", () => uploadFoto.click());
}

if (uploadFoto) {
    uploadFoto.addEventListener("change", function () {
        prosesGambarCNN(this.files && this.files[0]);
    });
}

if (hapusGambarCNN) {
    hapusGambarCNN.addEventListener("click", bersihkanGambarCNN);
}

gambarGrafikKematangan();
window.addEventListener("resize", gambarGrafikKematangan);


// ==========================================================
// 24. LISTENER DATA REAL-TIME & RIWAYAT DARI FIREBASE
// ==========================================================

// Muat riwayat 10 menit yang tersimpan di Firebase saat halaman dibuka
const historyFirebaseRef = query(ref(db, "history/sensor"), limitToLast(PERSISTED_SENSOR_HISTORY_LIMIT));
onValue(historyFirebaseRef, (snapshot) => {
    const dataHistory = snapshot.val();
    if (!dataHistory) return;

    const listHistory = Object.values(dataHistory).filter(item => item && item.timestamp);
    if (listHistory.length > 0) {
        sensorHistory = listHistory;
        waktuTerakhirCatatHistory = new Date(listHistory[listHistory.length - 1].timestamp).getTime();
        simpanRiwayat(SENSOR_HISTORY_STORAGE_KEY, sensorHistory);
        renderHistory();
    }
});

// Fungsi pembantu untuk mencari nilai angka dari berbagai kemungkinan nama key & nested folder
function cariNilaiSensor(obj, daftarKey) {
    if (!obj || typeof obj !== "object") return undefined;

    const keysLower = {};
    for (const k of Object.keys(obj)) {
        keysLower[k.toLowerCase()] = obj[k];
    }

    for (const target of daftarKey) {
        const val = keysLower[target.toLowerCase()];
        if (val !== undefined && val !== null && typeof val !== "object" && !isNaN(Number(val))) {
            return Number(val);
        }
    }

    for (const k of Object.keys(obj)) {
        if (typeof obj[k] === "object" && obj[k] !== null && !Array.isArray(obj[k])) {
            if (["lstm", "prediksi", "pengaturan", "kontrol", "request", "history"].includes(k.toLowerCase())) {
                continue;
            }
            const hasilNested = cariNilaiSensor(obj[k], daftarKey);
            if (hasilNested !== undefined) return hasilNested;
        }
    }

    return undefined;
}

const rootRef = ref(db, "/");

onValue(rootRef, (snapshot) => {
    const val = snapshot.val();
    if (!val) return;

    // 1. Cari data suhu, kelembapan udara, dan kelembapan tanah
    const suhuTerbaca = cariNilaiSensor(val, [
        "suhu", "temperature", "temp", "suhu_udara", "suhuudara", "t"
    ]);

    const udaraTerbaca = cariNilaiSensor(val, [
        "kelembapanudara", "kelembabanudara", "kelembapan_udara", "kelembaban_udara",
        "kelembapan", "kelembaban", "humidity", "humid", "hum", "rh", "h"
    ]);

    const tanahTerbaca = cariNilaiSensor(val, [
        "kelembapantanah", "kelembabantanah", "kelembapan_tanah", "kelembaban_tanah",
        "soilmoisture", "soil_moisture", "moisture", "tanah", "soil", "sm"
    ]);

    if (suhuTerbaca !== undefined || udaraTerbaca !== undefined || tanahTerbaca !== undefined) {
        updateSensorData({
            suhu: suhuTerbaca,
            kelembapanUdara: udaraTerbaca,
            kelembapanTanah: tanahTerbaca
        });
    }

    // 2. Sinkronkan status pompa jika dikirim dari Firebase (/kontrol/pompa atau /pompa)
    const sumberKontrol = val.kontrol || val;
    if (sumberKontrol.pompa !== undefined) {
        const statusPompaFirebase = sumberKontrol.pompa === true ||
            sumberKontrol.pompa === 1 ||
            String(sumberKontrol.pompa).toUpperCase() === "ON" ||
            String(sumberKontrol.pompa).toUpperCase() === "NYALA";
        setPompa(statusPompaFirebase, false);
    }

    // 3. Sinkronkan tanggal tanam jika tersimpan di Firebase
    if (val.pengaturan?.tanggalTanam && tanggalTanam && !tanggalTanam.value) {
        tanggalTanam.value = val.pengaturan.tanggalTanam;
        hitungUmurTanaman();
        sinkronkanUmurLSTM();
    }

    // 4. Sinkronkan hasil prediksi LSTM jika tersedia di node /lstm atau /prediksi
    const sumberLSTM = val.lstm || val.prediksi;
    if (sumberLSTM && Array.isArray(sumberLSTM.predictions)) {
        updateLSTMData(sumberLSTM);
    }

}, (error) => {
    console.error("Gagal membaca data dari Firebase:", error);
    perbaruiStatusBadgeFirebase(false, "🔴 Error Akses Firebase");
});


// ==========================================================
// SELESAI
// ==========================================================

console.log(
    "SeladaDar Script berhasil dimuat & terhubung ke Firebase."
);
