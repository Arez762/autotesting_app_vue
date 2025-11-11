import unittest
import os
import time
import psutil
import threading
import re
from statistics import mean

# List nama proses yang relevan
TARGET_PROCESSES = [
    "python", "chromedriver", "chrome",
    "geckodriver", "firefox",
    "msedgedriver", "edge", "selenium"
]

usage_data = []  # Menyimpan log CPU/RAM dari semua proses


def get_child_processes(proc, name_filter=None):
    """Ambil semua child process dari proc, bisa difilter berdasarkan nama."""
    try:
        children = proc.children(recursive=True)
        if name_filter:
            pattern = re.compile(name_filter, re.IGNORECASE)
            return [p for p in children if pattern.search(p.name())]
        return children
    except psutil.NoSuchProcess:
        return []


def monitor_resources(interval=5):
    """Pantau CPU & RAM dari Python, WebDriver, dan Browser tiap beberapa detik."""
    main_proc = psutil.Process(os.getpid())
    print(f"\n🧠 Monitoring Resource Usage setiap {interval} detik...\n")

    while True:
        try:
            # Ambil semua proses aktif
            all_procs = [main_proc] + get_child_processes(main_proc)
            targets = [p for p in all_procs if any(n in p.name().lower() for n in TARGET_PROCESSES)]

            total_cpu = 0
            total_mem = 0

            for p in targets:
                try:
                    cpu = p.cpu_percent(interval=0.1)
                    mem = p.memory_info().rss
                    total_cpu += cpu
                    total_mem += mem
                except psutil.NoSuchProcess:
                    continue

            total_mem_mb = total_mem / 1024 / 1024
            timestamp = time.strftime("%H:%M:%S")

            log = {
                "time": timestamp,
                "cpu": total_cpu,
                "ram": total_mem_mb
            }
            usage_data.append(log)

            print(f"{timestamp} | CPU: {total_cpu:.2f}% | RAM: {total_mem_mb:.2f} MB")
            time.sleep(interval)

        except Exception:
            break


def run_all_tests(test_dir="selenium"):
    """Menjalankan semua file test .py dalam folder dan menampilkan summary resource."""
    print(f"🔍 Mencari semua file test di folder: {os.path.abspath(test_dir)}")

    # Discover semua file test_*.py
    suite = unittest.defaultTestLoader.discover(
        start_dir=test_dir,
        pattern="test_*.py"
    )

    # Jalankan monitoring di background
    monitor_thread = threading.Thread(target=monitor_resources, daemon=True)
    monitor_thread.start()

    # Jalankan semua test
    runner = unittest.TextTestRunner(verbosity=2)
    start_time = time.time()
    result = runner.run(suite)
    end_time = time.time()

    # Stop monitoring thread dengan keluar dari loop
    print("\n📊 Menghitung summary resource usage...\n")
    time.sleep(1)  # tunggu buffer update terakhir

    if usage_data:
        avg_cpu = mean([d["cpu"] for d in usage_data])
        max_cpu = max(d["cpu"] for d in usage_data)
        avg_ram = mean([d["ram"] for d in usage_data])
        max_ram = max(d["ram"] for d in usage_data)
    else:
        avg_cpu = max_cpu = avg_ram = max_ram = 0

    # Ringkasan hasil pengujian
    duration = round(end_time - start_time, 2)
    print("\n========== SELENIUM RESOURCE USAGE SUMMARY ==========")
    print(f"Durasi Total   : {duration} detik")
    print(f"Rata-rata CPU  : {avg_cpu:.2f}%")
    print(f"Maksimum CPU   : {max_cpu:.2f}%")
    print(f"Rata-rata RAM  : {avg_ram:.2f} MB")
    print(f"Maksimum RAM   : {max_ram:.2f} MB")
    print("=====================================================")

    # Ringkasan hasil test
    print("\n==============================")
    print("✅ Semua pengujian selesai.")
    print(f"🧪 Total: {result.testsRun} test dijalankan")
    if result.failures or result.errors:
        print(f"❌ Gagal: {len(result.failures)} | Error: {len(result.errors)}")
    else:
        print("🎉 Semua test lulus tanpa error!")
    print("==============================\n")


if __name__ == "__main__":
    try:
        run_all_tests("selenium")
    except KeyboardInterrupt:
        print("\n🛑 Pengujian dihentikan oleh user.")
