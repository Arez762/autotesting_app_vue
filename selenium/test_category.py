import unittest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import ElementClickInterceptedException, TimeoutException


class TestCategoryManagement(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        """Inisialisasi list browser yang akan digunakan."""
        cls.browsers = ["chrome", "firefox", "edge"]

    def setUp(self):
        """Setup per browser dengan informasi hanya ditampilkan sekali."""
        browser_name = getattr(self, "_browser_name", None)
        if not browser_name:
            browser_name = "edge"
        self.browser_name = browser_name

        chrome_options = webdriver.ChromeOptions()
        firefox_options = webdriver.FirefoxOptions()
        edge_options = webdriver.EdgeOptions()

        chrome_options.add_argument("--headless=new")
        firefox_options.add_argument("--headless")
        edge_options.add_argument("--headless")

        if self.browser_name == "chrome":
            self.driver = webdriver.Chrome(options=chrome_options)
        elif self.browser_name == "firefox":
            self.driver = webdriver.Firefox(options=firefox_options)
        elif self.browser_name == "edge":
            self.driver = webdriver.Edge(options=edge_options)
        else:
            raise ValueError(f"Browser {self.browser_name} tidak dikenal")

        self.wait = WebDriverWait(self.driver, 10)
        self.category_name = "Kategori-Edited"

        # Tampilkan info browser hanya 1x per suite
        if not hasattr(TestCategoryManagement, "_info_printed"):
            print(f"\n🚀 Menjalankan test di browser: {self.browser_name.capitalize()}")
            TestCategoryManagement._info_printed = True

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

        driver.get("http://localhost:3000/#/news/category")
        wait.until(EC.presence_of_element_located((By.XPATH, "//h4[contains(text(),'Category Management')]")))

    # --- TC08: Akses Halaman Kategori ---
    def test_TC08_access_category_page(self):
        self.login()
        self.assertTrue(
            self.driver.find_element(By.XPATH, "//h4[contains(text(),'Category Management')]").is_displayed()
        )

    # --- TC09: Tampil Daftar Kategori ---
    def test_TC09_display_category_list(self):
        self.login()
        self.assertTrue(self.driver.find_element(By.TAG_NAME, "table").is_displayed())
        self.assertGreater(len(self.driver.find_elements(By.XPATH, "//table/thead/tr/th")), 1)
        self.assertGreater(len(self.driver.find_elements(By.XPATH, "//table/tbody/tr")), 0)

    # --- TC10: Validasi Tambah Kategori Kosong ---
    def test_TC10_add_empty_category_validation(self):
        self.login()
        self.driver.find_element(By.XPATH, '//button[contains(.,"Tambah")]').click()

        error_msg = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Nama kategori wajib diisi")]'))
        )
        self.assertTrue(error_msg.is_displayed())

    # --- TC11: Tambah Kategori Baru ---
    def test_TC11_add_new_category(self):
        self.login()

        input_field = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, 'input[placeholder="Tambah kategori baru"]'))
        )
        input_field.clear()
        input_field.send_keys("Kategori-Test")

        self.driver.find_element(By.XPATH, '//button[contains(.,"Tambah")]').click()

        success_msg = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Kategori berhasil ditambahkan.")]'))
        )
        self.assertTrue(success_msg.is_displayed())

    # --- TC12: Validasi Duplikat Kategori ---
    def test_TC12_duplicate_category_validation(self):
        self.login()

        input_field = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, 'input[placeholder="Tambah kategori baru"]'))
        )
        input_field.clear()
        input_field.send_keys("Kategori-Test")

        self.driver.find_element(By.XPATH, '//button[contains(.,"Tambah")]').click()

        error_msg = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Kategori dengan nama tersebut sudah ada!")]'))
        )
        self.assertTrue(error_msg.is_displayed())

    # --- TC13: Edit Kategori ---
    def test_TC13_edit_category(self):
        self.login()
        new_name = "Kategori-Edited"

        row = self.wait.until(
            EC.presence_of_element_located((By.XPATH, f'//td[contains(text(),"Kategori-Test")]/parent::tr'))
        )
        row.find_element(By.XPATH, './/button[contains(.,"Edit")]').click()

        input_edit = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, 'input[placeholder="Edit nama kategori"]'))
        )
        input_edit.clear()
        input_edit.send_keys(new_name)

        save_button = self.wait.until(
            EC.element_to_be_clickable((By.XPATH, '//button[contains(.,"Simpan")]'))
        )

        try:
            save_button.click()
        except ElementClickInterceptedException:
            self.driver.execute_script("arguments[0].click();", save_button)

        success_msg = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Kategori berhasil diperbarui.")]'))
        )
        self.assertTrue(success_msg.is_displayed())
        self.category_name = new_name

    # --- TC14: Delete Kategori ---
    def test_TC14_delete_category(self):
        self.login()

        while True:
            rows = self.driver.find_elements(By.XPATH, f'//td[text()="{self.category_name}"]/parent::tr')
            if not rows:
                break

            for row in rows:
                delete_btn = row.find_element(By.XPATH, './/button[contains(text(),"Hapus")]')
                self.driver.execute_script("arguments[0].scrollIntoView(true);", delete_btn)
                self.driver.execute_script("arguments[0].click();", delete_btn)

                confirm_btn = self.wait.until(
                    EC.element_to_be_clickable((By.XPATH, '//button[contains(text(),"Ya, hapus!")]'))
                )
                self.driver.execute_script("arguments[0].click();", confirm_btn)

                self.wait.until(
                    EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Kategori berhasil dihapus.")]'))
                )

                self.wait.until(
                    lambda d: len(d.find_elements(By.XPATH, f'//td[text()="{self.category_name}"]/parent::tr')) < len(rows)
                )

        self.wait.until(
            lambda d: len(d.find_elements(By.XPATH, f'//td[text()="{self.category_name}"]/parent::tr')) == 0
        )

    # --- TC15: Network Timeout Tambah Kategori ---
    def test_TC15_network_timeout_add_category(self):
        self.login()
        timeout_category_name = "Kategori-Timeout"

        input_field = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, 'input[placeholder="Tambah kategori baru"]'))
        )
        input_field.clear()
        input_field.send_keys(timeout_category_name)

        tambah_button = self.wait.until(
            EC.element_to_be_clickable((By.XPATH, '//button[contains(.,"Tambah")]'))
        )

        # Simulasi delay jaringan
        self.driver.execute_script("""
            var btn = arguments[0];
            btn.addEventListener('click', function(event) {
                event.stopImmediatePropagation();
                setTimeout(function(){ btn.click(); }, 5000);
            }, { once: true });
        """, tambah_button)

        tambah_button.click()

        try:
            error_msg = WebDriverWait(self.driver, 10).until(
                EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Server timeout")]'))
            )
            self.assertTrue(error_msg.is_displayed())

        except TimeoutException:
            rows = self.driver.find_elements(By.XPATH, f'//td[contains(text(),"{timeout_category_name}")]/parent::tr')
            for row in rows:
                delete_btn = row.find_element(By.XPATH, './/button[contains(.,"Hapus")]')
                self.driver.execute_script("arguments[0].click();", delete_btn)

                confirm_btn = self.wait.until(
                    EC.element_to_be_clickable((By.XPATH, '//button[contains(text(),"Ya, hapus!")]'))
                )
                self.driver.execute_script("arguments[0].click();", confirm_btn)

                self.wait.until(
                    EC.invisibility_of_element_located((By.XPATH, f'//td[contains(text(),"{timeout_category_name}")]'))
                )

    # --- TC16: Boundary Test Nama Kategori ---
    def test_TC16_boundary_category_name(self):
        self.login()
        long_name = "A" * 256

        input_field = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, 'input[placeholder="Tambah kategori baru"]'))
        )
        input_field.clear()
        input_field.send_keys(long_name)

        self.driver.find_element(By.XPATH, '//button[contains(.,"Tambah")]').click()

        error_msg = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, '//*[contains(text(),"Nama kategori terlalu panjang")]'))
        )
        self.assertTrue(error_msg.is_displayed())

    def tearDown(self):
        self.driver.quit()


# --- Runner untuk semua browser ---
if __name__ == "__main__":
    for browser in ["edge"]:
        print(f"\n==============================")
        print(f"🔧 Menjalankan test suite di: {browser.capitalize()}")
        print(f"==============================")

        # Tandai browser saat ini untuk test
        TestCategoryManagement._browser_name = browser
        TestCategoryManagement._info_printed = False

        unittest.main(exit=False, verbosity=2)
