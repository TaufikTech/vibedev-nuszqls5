(() => {
    let countdownInterval = null;

    // Tunggu DOM siap untuk memastikan elemen HTML terikat sempurna
    document.addEventListener('DOMContentLoaded', () => {
        initializeWidget();
    });

    function initializeWidget() {
        const consumeTimeInput = document.getElementById('consumeTime');
        const btnHitung = document.getElementById('btnHitung');

        if (consumeTimeInput) {
            // Set waktu bawaan ke waktu lokal pengguna saat ini secara presisi
            const now = new Date();
            now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
            consumeTimeInput.value = now.toISOString().slice(0, 16);
        }

        if (btnHitung) {
            btnHitung.addEventListener('click', processCaffeineCalculation);
        }
    }

    function processCaffeineCalculation() {
        const errorBadge = document.getElementById('errorBadge');
        const resultsPanel = document.getElementById('resultsPanel');
        const totalCaffeineEl = document.getElementById('totalCaffeine');
        const countdownTimerEl = document.getElementById('countdownTimer');
        const friendlyMessageEl = document.getElementById('friendlyMessage');

        // Sembunyikan error badge di awal eksekusi
        errorBadge.style.display = 'none';

        // Mengambil input data
        const mgPerDrink = parseFloat(document.getElementById('drinkType').value);
        const quantity = parseFloat(document.getElementById('quantity').value);
        const consumeTimeStr = document.getElementById('consumeTime').value;

        // --- KETAHANAN KODE (VALIDASI INPUT DATA) ---
        if (!consumeTimeStr) {
            showError("Silakan tentukan waktu konsumsi minuman Anda.");
            return;
        }
        if (isNaN(quantity) || quantity <= 0) {
            showError("Jumlah porsi harus berupa angka positif yang valid.");
            return;
        }

        const consumeDate = new Date(consumeTimeStr);
        const totalCaffeine = mgPerDrink * quantity;

        // Perhitungan matematika awal berhasil, tampilkan panel hasil
        resultsPanel.style.display = 'block';
        
        // Aspek Keamanan: Menggunakan textContent untuk mencegah eksploitasi XSS
        totalCaffeineEl.textContent = totalCaffeine.toFixed(1);

        // Bersihkan siklus interval aktif sebelumnya demi performa memori yang bersih
        if (countdownInterval) {
            clearInterval(countdownInterval);
        }

        // Penanganan Batas Kasus (Edge Case): Jika dari awal kafein sudah di bawah 20 mg
        if (totalCaffeine <= 20) {
            countdownTimerEl.textContent = "--j --m --d";
            friendlyMessageEl.textContent = "Kadar kafein Anda sudah di bawah 20mg sejak awal. Aman untuk beristirahat! 😴";
            return;
        }

        // --- IMPLEMENTASI RUMUS MATEMATIKA ---
        const halfLifeHours = 5;
        const hoursUntilTarget = halfLifeHours * (Math.log(20 / totalCaffeine) / Math.log(0.5));
        
        // Konversi durasi jam menjadi milidetik waktu absolut di masa depan
        const targetTimeMs = consumeDate.getTime() + (hoursUntilTarget * 60 * 60 * 1000);
        const targetDate = new Date(targetTimeMs);

        // Set pesan responsif
        setDynamicMessage(targetDate, friendlyMessageEl);

        // Jalankan siklus pertama secara instan untuk melompati delay 1 detik bawaan setInterval
        runClockCycle(targetTimeMs, countdownTimerEl, friendlyMessageEl);
        
        // Ikat perhitungan ke jam internal perangkat real-time
        countdownInterval = setInterval(() => {
            runClockCycle(targetTimeMs, countdownTimerEl, friendlyMessageEl);
        }, 1000);
    }

    function runClockCycle(targetTimeMs, timerDisplay, messageDisplay) {
        const currentTimeMs = new Date().getTime();
        const timeDiff = targetTimeMs - currentTimeMs;

        // Penanganan Kasus Waktu Lampau (Jika target penurunan sudah lewat)
        if (timeDiff <= 0) {
            timerDisplay.textContent = "00j 00m 00d";
            messageDisplay.textContent = "Kadar kafein dalam tubuh Anda kini telah meluruh di bawah 20mg! 🌙";
            if (countdownInterval) clearInterval(countdownInterval);
            return;
        }

        // Konversi unit waktu matematika
        const h = Math.floor(timeDiff / (1000 * 60 * 60));
        const m = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((timeDiff % (1000 * 60)) / 1000);

        // Formatting standard 2-digit pad
        const formattedH = String(h).padStart(2, '0');
        const formattedM = String(m).padStart(2, '0');
        const formattedS = String(s).padStart(2, '0');

        timerDisplay.textContent = `${formattedH}j ${formattedM}m ${formattedS}d`;
    }

    function setDynamicMessage(targetDate, displayElement) {
        const targetHour = targetDate.getHours();
        const timeString = targetDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        let message = "";
        if (targetHour >= 22 || targetHour < 4) {
            message = `Masih bersemangat tengah malam ⚡ — efek dominan kafein baru mereda sekitar jam ${timeString}. Sebaiknya hindari tidur siang agar siklus tidur terjaga.`;
        } else if (targetHour >= 18 && targetHour < 22) {
            message = `Kamu akan selesai jam ${timeString} 😴. Sangat pas untuk transisi menuju jadwal istirahat malam yang ideal!`;
        } else {
            message = `Aman! Efek kafein akan tereliminasi optimal di siang/sore hari sekitar pukul ${timeString} ☀️.`;
        }

        displayElement.textContent = message;
    }

    function showError(message) {
        const errorBadge = document.getElementById('errorBadge');
        if (errorBadge) {
            errorBadge.textContent = message;
            errorBadge.style.display = 'block';
            // Scroll otomatis ke atas agar pesan error langsung terbaca pengguna
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
})();