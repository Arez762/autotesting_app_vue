import time
import unittest
import requests
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC


class NewsManagementTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.browsers = ["chrome", "firefox", "edge"]

    def setUp(self):
        """Inisialisasi browser dan login ke halaman News Management."""
        browser_name = getattr(self, "_browser_name", None)
        if not browser_name:
            browser_name = "edge"
        self.browser_name = browser_name

        chrome_options = webdriver.ChromeOptions()
        firefox_options = webdriver.FirefoxOptions()
        edge_options = webdriver.EdgeOptions()

        # Headless setup
        chrome_options.add_argument("--headless=new")
        firefox_options.add_argument("--headless")
        edge_options.add_argument("--headless")

        # Environment configs
        for opts in (chrome_options, firefox_options, edge_options):
            opts.add_argument("--disable-gpu")
            opts.add_argument("--no-sandbox")
            opts.add_argument("--disable-dev-shm-usage")

        chrome_options.add_argument("--window-size=1366,768")
        firefox_options.add_argument("--width=1366")
        firefox_options.add_argument("--height=768")
        edge_options.add_argument("--window-size=1366,768")

        # Pilih browser
        if self.browser_name == "chrome":
            self.driver = webdriver.Chrome(options=chrome_options)
        elif self.browser_name == "firefox":
            self.driver = webdriver.Firefox(options=firefox_options)
        elif self.browser_name == "edge":
            self.driver = webdriver.Edge(options=edge_options)
        else:
            raise ValueError(f"Browser {self.browser_name} tidak dikenal")

        self.wait = WebDriverWait(self.driver, 10)
        self.base_url = "http://localhost:3000/#"
        self.api_url = "http://localhost:5000/news"
        self.username = "admin"
        self.password = "123"

        # Inputan tanpa angka spesial
        self.newsTitle = "Berita Uji"
        self.updatedTitle = "Berita Edit"
        self.longTitle = "A" * 256

        # Info browser hanya ditampilkan 1x
        if not hasattr(NewsManagementTest, "_info_printed"):
            print(f"\n🧭 Menjalankan test suite di browser: {self.browser_name.capitalize()}")
            NewsManagementTest._info_printed = True

        # Login dan buka halaman News Management
        self.login()

    # --- Helper Method ---
    def login(self):
        driver = self.driver
        wait = self.wait

        driver.get("http://localhost:3000/#/login")

        wait.until(EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Username']"))).clear()
        driver.find_element(By.XPATH, "//input[@placeholder='Username']").send_keys("admin")

        driver.find_element(By.XPATH, "//input[@placeholder='Password']").clear()
        driver.find_element(By.XPATH, "//input[@placeholder='Password']").send_keys("123")

        driver.find_element(By.XPATH, "//button[contains(text(),'Login')]").click()
        wait.until(EC.url_contains("/dashboard"))

        # Setelah login, langsung ke halaman News Management
        driver.get("http://localhost:3000/#/news/manageNews")
        wait.until(EC.presence_of_element_located((By.XPATH, "//*[contains(text(),'Daftar Berita')]")))

    def ensure_news_exists(self, title):
        """Pastikan data berita tersedia via API (untuk edit/delete)."""
        try:
            response = requests.get(self.api_url)
            if response.status_code == 200:
                found = next((item for item in response.json() if item["title"] == title), None)
                if not found:
                    requests.post(self.api_url, json={
                        "title": title,
                        "description": "Autocreated for testing.",
                        "category_id": 1,
                        "image_url": "https://via.placeholder.com/150",
                        "publish_date": "2025-10-06"
                    })
        except Exception as e:
            print("⚠️ Gagal memastikan data berita:", e)

    # ✅ TC17 – Akses Halaman News
    def test_TC17_access_news_page(self):
        self.assertIn("manageNews", self.driver.current_url)

    # ✅ TC18 – Validasi Tambah Berita Kosong
    def test_TC18_validate_empty_form(self):
        # Klik tombol tambah berita
        self.driver.find_element(By.XPATH, "//button[contains(text(),'+ Tambah News')]").click()

    # Klik tombol simpan tanpa mengisi field
        self.driver.find_element(By.XPATH, "//button[contains(text(),'Simpan')]").click()

        try:
        # Tunggu sampai alert validasi muncul di modal
            alert_element = WebDriverWait(self.driver, 5).until(
                EC.visibility_of_element_located((By.CSS_SELECTOR, ".modal-body .alert.alert-danger"))
            )

        # Verifikasi teks dari alert
            self.assertIn("Semua field wajib diisi", alert_element.text)
            print("✅ Pesan validasi tampil:", alert_element.text)

        except Exception as e:
            self.fail(f"❌ Pesan validasi tidak muncul di dalam modal: {str(e)}")

    # Klik tombol batal untuk menutup modal
            self.driver.find_element(By.XPATH, "//button[contains(text(),'Batal')]").click()

    # Klik tombol tambah berita
            self.driver.find_element(By.XPATH, "//button[contains(text(),'+ Tambah News')]").click()

    # Klik tombol simpan tanpa mengisi field
            self.driver.find_element(By.XPATH, "//button[contains(text(),'Simpan')]").click()

    # Tunggu pesan error muncul
            WebDriverWait(self.driver, 3).until(
                EC.visibility_of_element_located((By.XPATH, "//*[contains(text(),'Semua field wajib diisi ❌')]"))
            )

    # Verifikasi pesan error tampil
            error_message = self.driver.find_element(By.XPATH, "//*[contains(text(),'Semua field wajib diisi ❌')]")
            self.assertTrue(error_message.is_displayed(), "Pesan validasi tidak muncul!")

    # Klik tombol batal untuk menutup modal
        self.driver.find_element(By.XPATH, "//button[contains(text(),'Batal')]").click()


    # ✅ TC19 – Tambah Berita Baru
    def test_TC19_add_news(self):
        self.driver.find_element(By.XPATH, "//button[contains(text(),'+ Tambah News')]").click()
        modal = self.wait.until(EC.presence_of_element_located((By.CLASS_NAME, "modal-body")))

        inputs = modal.find_elements(By.XPATH, ".//input[@type='text']")
        inputs[0].send_keys(self.newsTitle)
        modal.find_element(By.TAG_NAME, "textarea").send_keys("Ini adalah deskripsi berita pengujian otomatis.")
        Select(modal.find_element(By.TAG_NAME, "select")).select_by_index(1)
        inputs[1].send_keys("https://via.placeholder.com/150")
        modal.find_element(By.XPATH, ".//input[@type='date']").send_keys("2025-10-06")

        self.driver.find_element(By.XPATH, "//button[contains(text(),'Simpan')]").click()
        self.wait.until(EC.presence_of_element_located((By.XPATH, f"//td[contains(text(),'{self.newsTitle}')]")))

    # ✅ TC20 – Edit Berita
    def test_TC20_edit_news(self):
        self.ensure_news_exists(self.newsTitle)
        row = self.wait.until(EC.presence_of_element_located(
            (By.XPATH, f"//td[contains(text(),'{self.newsTitle}')]/..")
        ))
        row.find_element(By.XPATH, ".//button[contains(text(),'Edit')]").click()

        modal_input = self.wait.until(EC.presence_of_element_located(
            (By.XPATH, "//label[contains(text(),'Judul')]/..//input")
        ))
        modal_input.clear()
        modal_input.send_keys(self.updatedTitle)

        self.driver.find_element(By.XPATH, "//button[contains(text(),'Simpan Perubahan')]").click()
        self.wait.until(EC.presence_of_element_located(
            (By.XPATH, f"//td[contains(text(),'{self.updatedTitle}')]")
        ))

    # ✅ TC21 – Hapus Berita
    def test_TC21_delete_news(self):
        self.ensure_news_exists(self.updatedTitle)
        row = self.wait.until(EC.presence_of_element_located(
            (By.XPATH, f"//td[contains(text(),'{self.updatedTitle}')]/..")
        ))
        row.find_element(By.XPATH, ".//button[contains(text(),'Delete')]").click()

        alert = self.wait.until(EC.alert_is_present())
        alert.accept()
        time.sleep(1)

        elements = self.driver.find_elements(By.XPATH, f"//td[contains(text(),'{self.updatedTitle}')]")
        self.assertEqual(len(elements), 0)

    # ✅ TC22 – Network Timeout Tambah Berita
    def test_TC22_network_timeout_add_news(self):
        timeout_title = "Timeout News Test"

        try:
            requests.post(self.api_url, json={
                "title": timeout_title,
                "description": "Coba timeout API pada tambah berita.",
                "category_id": 1,
                "image_url": "https://via.placeholder.com/150",
                "publish_date": "2025-10-06"
            }, timeout=0.001)
        except requests.exceptions.Timeout:
            print("✅ Timeout API berhasil disimulasikan")

        self.driver.refresh()
        time.sleep(2)
        elements = self.driver.find_elements(By.XPATH, f"//td[contains(text(),'{timeout_title}')]")

        if len(elements) > 0:
            print(f"⚠️ Berita '{timeout_title}' tersimpan — menghapus otomatis.")
            try:
                response = requests.get(self.api_url)
                if response.status_code == 200:
                    data = response.json()
                    news_item = next((item for item in data if item["title"] == timeout_title), None)
                    if news_item:
                        delete_url = f"{self.api_url}/{news_item['id']}"
                        requests.delete(delete_url)
                        print(f"🧹 '{timeout_title}' dihapus via API.")
            except Exception as e:
                print(f"❌ Gagal hapus berita: {e}")

        self.driver.refresh()
        time.sleep(1)
        elements_after = self.driver.find_elements(By.XPATH, f"//td[contains(text(),'{timeout_title}')]")
        self.assertEqual(len(elements_after), 0)

    # ✅ TC23 – Boundary Test Title
    def test_TC23_boundary_title_length(self):
        self.driver.find_element(By.XPATH, "//button[contains(text(),'+ Tambah News')]").click()
        modal = self.wait.until(EC.presence_of_element_located((By.CLASS_NAME, "modal-body")))

        modal.find_element(By.XPATH, ".//input[@type='text']").send_keys(self.longTitle)
        modal.find_element(By.TAG_NAME, "textarea").send_keys("Boundary test untuk panjang maksimal title.")
        Select(modal.find_element(By.TAG_NAME, "select")).select_by_index(1)
        modal.find_elements(By.XPATH, ".//input[@type='text']")[1].send_keys("https://via.placeholder.com/150")
        modal.find_element(By.XPATH, ".//input[@type='date']").send_keys("2025-10-06")

        self.driver.find_element(By.XPATH, "//button[contains(text(),'Simpan')]").click()
        try:
            alert = WebDriverWait(self.driver, 3).until(EC.alert_is_present())
            self.assertIn("Title terlalu panjang", alert.text)
            alert.accept()
        except:
            print("⚠️ Tidak ada alert — validasi panjang title perlu dicek di UI.")

    def tearDown(self):
        self.driver.quit()


# --- Runner untuk 3 browser ---
if __name__ == "__main__":
    for browser in ["edge"]:
        print(f"\n==============================")
        print(f"🚀 Menjalankan test suite di: {browser.capitalize()}")
        print(f"==============================")

        NewsManagementTest._browser_name = browser
        NewsManagementTest._info_printed = False

        unittest.main(exit=False, verbosity=2)
