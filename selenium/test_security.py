import unittest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


class RouteProtectionTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.available_browsers = ["chrome", "firefox", "edge"]

    def setUp(self):
        browser_name = getattr(self, "_browser_name", "edge")

        # --- Konfigurasi Opsi untuk Tiap Browser ---
        chrome_options = webdriver.ChromeOptions()
        firefox_options = webdriver.FirefoxOptions()
        edge_options = webdriver.EdgeOptions()

        for opts in (chrome_options, firefox_options, edge_options):
            opts.add_argument("--headless=new")
            opts.add_argument("--disable-gpu")
            opts.add_argument("--no-sandbox")
            opts.add_argument("--disable-dev-shm-usage")

        chrome_options.add_argument("--window-size=1366,768")
        firefox_options.add_argument("--width=1366")
        firefox_options.add_argument("--height=768")
        edge_options.add_argument("--window-size=1366,768")

        # --- Inisialisasi Browser Sesuai Pilihan ---
        if browser_name == "chrome":
            self.driver = webdriver.Chrome(options=chrome_options)
        elif browser_name == "firefox":
            self.driver = webdriver.Firefox(options=firefox_options)
        elif browser_name == "edge":
            self.driver = webdriver.Edge(options=edge_options)
        else:
            raise ValueError(f"Browser '{browser_name}' tidak dikenali.")

        self.wait = WebDriverWait(self.driver, 10)
        self.base_url = "http://localhost:3000/#/"

        # 🔹 Pastikan user belum login (hapus localStorage)
        self.driver.get(f"{self.base_url}login")
        self.driver.execute_script("window.localStorage.clear();")

        # 🧭 Info browser sekali per eksekusi
        if not hasattr(RouteProtectionTest, "_info_printed"):
            print(f"\n🧭 Menjalankan pengujian di browser: {browser_name.capitalize()}")
            RouteProtectionTest._info_printed = True

    # --- Helper untuk Validasi Redirect ke Login ---
    def verify_redirect_to_login(self):
        self.wait.until(EC.url_contains("/login"))
        current_url = self.driver.current_url
        self.assertIn("/login", current_url)
        self.assertTrue(self.wait.until(
            EC.presence_of_element_located((By.XPATH, "//button[contains(., 'Login')]"))
        ), "Tombol Login tidak ditemukan — kemungkinan halaman belum ter-redirect")

    # ✅ TC24 – Proteksi Dashboard
    def test_TC24_dashboard_protection(self):
        print("\n Menjalankan TC24 - Proteksi Dashboard")
        self.driver.get(f"{self.base_url}dashboard")
        self.verify_redirect_to_login()

    # ✅ TC25 – Proteksi Modul Kategori & News
    def test_TC25_category_and_news_protection(self):
        print("\n Menjalankan TC25 - Proteksi Modul Kategori & News")

        # 🔹 Akses halaman kategori tanpa login
        self.driver.get(f"{self.base_url}news/category")
        self.verify_redirect_to_login()

        # 🔹 Akses halaman news list tanpa login
        self.driver.get(f"{self.base_url}news/newsList")
        self.verify_redirect_to_login()

    def tearDown(self):
        self.driver.quit()


# --- Runner Multi Browser ---
if __name__ == "__main__":
    # 🔧 Ubah di sini untuk memilih browser yang dijalankan
    browsers_to_run = ["edge"]
    # contoh:
    # browsers_to_run = ["chrome"]  # hanya Chrome
    # browsers_to_run = ["firefox"] # hanya Firefox

    for browser in browsers_to_run:
        print(f"\n==============================")
        print(f"🚀 Menjalankan test suite di: {browser.capitalize()}")
        print(f"==============================")

        RouteProtectionTest._browser_name = browser
        RouteProtectionTest._info_printed = False
        unittest.main(exit=False, verbosity=2)
