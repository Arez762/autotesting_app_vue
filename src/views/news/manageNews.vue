<template>
  <CContainer class="py-4">
    <CRow>
      <CCol>
        <CCard>
          <CCardHeader class="d-flex justify-content-between align-items-center">
            <h4>Daftar Berita</h4>
            <CButton color="primary" @click="createModalVisible = true">
              + Tambah News
            </CButton>
          </CCardHeader>

          <CCardBody>
            <CAlert v-if="error" color="danger">{{ error }}</CAlert>
            <CAlert v-if="timeoutError" color="warning">{{ timeoutError }}</CAlert>

            <CTable bordered hover>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>Judul</CTableHeaderCell>
                  <CTableHeaderCell>Kategori</CTableHeaderCell>
                  <CTableHeaderCell>Tanggal</CTableHeaderCell>
                  <CTableHeaderCell>Gambar</CTableHeaderCell>
                  <CTableHeaderCell>Aksi</CTableHeaderCell>
                </CTableRow>
              </CTableHead>

              <CTableBody>
                <CTableRow v-if="news.length === 0">
                  <CTableDataCell colspan="6" class="text-center">
                    Belum ada berita
                  </CTableDataCell>
                </CTableRow>

                <CTableRow v-for="(item, index) in news" :key="item.id">
                  <CTableHeaderCell>{{ index + 1 }}</CTableHeaderCell>
                  <CTableDataCell>{{ item.title }}</CTableDataCell>
                  <CTableDataCell>{{ getCategoryName(item.categoryId) }}</CTableDataCell>
                  <CTableDataCell>{{ item.date }}</CTableDataCell>
                  <CTableDataCell>
                    <img
                      v-if="item.image"
                      :src="item.image"
                      alt="img"
                      style="width: 80px; height: 60px; object-fit: cover; border-radius: 4px;"
                    />
                    <span v-else class="text-muted">Tidak ada</span>
                  </CTableDataCell>
                  <CTableDataCell>
                    <CButton color="warning" size="sm" class="me-2" @click="handleEdit(item)">
                      Edit
                    </CButton>
                    <CButton color="danger" size="sm" @click="handleDelete(item.id)">
                      Delete
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              </CTableBody>
            </CTable>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>

    <!-- 🔹 Modal Tambah -->
    <CModal :visible="createModalVisible" @close="createModalVisible = false" size="lg">
      <CModalHeader>
        <CModalTitle>Buat Berita Baru</CModalTitle>
      </CModalHeader>

      <!-- ⛔ Disable HTML5 validation -->
      <CForm @submit.prevent="handleCreate" novalidate>
        <CModalBody>
          <CAlert v-if="error" color="danger">{{ error }}</CAlert>
          <CAlert v-if="timeoutError" color="warning">{{ timeoutError }}</CAlert>

          <CFormInput
            label="Judul"
            v-model="newData.title"
            class="mb-3"
            data-testid="input-judul"
          />
          <CFormTextarea
            label="Deskripsi"
            rows="4"
            v-model="newData.description"
            class="mb-3"
            data-testid="input-deskripsi"
          />
          <CFormSelect
            label="Kategori"
            v-model="newData.categoryId"
            class="mb-3"
            data-testid="input-kategori"
          >
            <option value="">-- Pilih Kategori --</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </CFormSelect>
          <CFormInput
            label="Image Link"
            v-model="newData.image"
            class="mb-3"
            data-testid="input-image"
          />
          <CFormInput
            type="date"
            label="Tanggal"
            v-model="newData.date"
            data-testid="input-tanggal"
          />
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" @click="createModalVisible = false">Batal</CButton>
          <CButton type="submit" color="primary">Simpan</CButton>
        </CModalFooter>
      </CForm>
    </CModal>

    <!-- 🔹 Modal Edit -->
    <CModal :visible="editModalVisible" @close="editModalVisible = false" size="lg">
      <CModalHeader>
        <CModalTitle>Edit Berita</CModalTitle>
      </CModalHeader>

      <CForm @submit.prevent="handleUpdate" novalidate>
        <CModalBody>
          <CAlert v-if="error" color="danger">{{ error }}</CAlert>

          <CFormInput label="Judul" v-model="editData.title" class="mb-3" />
          <CFormTextarea label="Deskripsi" rows="4" v-model="editData.description" class="mb-3" />
          <CFormSelect label="Kategori" v-model="editData.categoryId" class="mb-3">
            <option value="">-- Pilih Kategori --</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </CFormSelect>
          <CFormInput label="Image Link" v-model="editData.image" class="mb-3" />
          <CFormInput type="date" label="Tanggal" v-model="editData.date" />
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" @click="editModalVisible = false">Batal</CButton>
          <CButton type="submit" color="primary">Simpan Perubahan</CButton>
        </CModalFooter>
      </CForm>
    </CModal>
  </CContainer>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

// --- State ---
const news = ref([])
const categories = ref([])
const createModalVisible = ref(false)
const editModalVisible = ref(false)
const error = ref('')
const timeoutError = ref('')
const user = JSON.parse(localStorage.getItem('user'))

const newData = ref({
  title: '',
  description: '',
  categoryId: '',
  image: '',
  date: '',
})

const editData = ref({
  id: null,
  title: '',
  description: '',
  categoryId: '',
  image: '',
  date: '',
})

// --- Lifecycle ---
onMounted(() => {
  if (!user) {
    window.location.href = '/#/login'
  } else {
    fetchCategories()
    fetchNews()
  }
})

// --- Fetch kategori ---
const fetchCategories = async () => {
  try {
    const res = await axios.get(`http://localhost:5000/categories?userId=${user.id}`)
    categories.value = res.data
  } catch (err) {
    console.error('Gagal mengambil kategori:', err)
  }
}

// --- Fetch news ---
const fetchNews = async () => {
  try {
    const res = await axios.get(`http://localhost:5000/news?userId=${user.id}`)
    news.value = res.data
  } catch (err) {
    console.error('Gagal mengambil berita:', err)
  }
}

// --- Delete ---
const handleDelete = async (id) => {
  if (!window.confirm('Yakin ingin menghapus berita ini?')) return
  try {
    await axios.delete(`http://localhost:5000/news/${id}`)
    fetchNews()
  } catch (err) {
    console.error('Gagal menghapus berita:', err)
  }
}

// --- Edit ---
const handleEdit = (item) => {
  editData.value = { ...item }
  editModalVisible.value = true
}

// --- Update ---
const handleUpdate = async () => {
  error.value = ''
  if (
    !editData.value.title.trim() ||
    !editData.value.description.trim() ||
    !editData.value.categoryId ||
    !editData.value.date
  ) {
    error.value = 'Semua field wajib diisi ❌'
    return
  }

  if (editData.value.title.length > 255) {
    error.value = 'Title terlalu panjang (maks 255 karakter)'
    return
  }

  try {
    await axios.put(`http://localhost:5000/news/${editData.value.id}`, {
      ...editData.value,
      userId: user.id,
    })
    editModalVisible.value = false
    fetchNews()
  } catch (err) {
    console.error('Gagal update berita:', err)
  }
}

// --- Create ---
const handleCreate = async () => {
  error.value = ''
  timeoutError.value = ''

  if (
    !newData.value.title.trim() ||
    !newData.value.description.trim() ||
    !newData.value.categoryId ||
    !newData.value.date
  ) {
    error.value = 'Semua field wajib diisi ❌'
    return
  }

  if (newData.value.title.length > 255) {
    error.value = 'Title terlalu panjang (maks 255 karakter)'
    return
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3000)

  try {
    await axios.post(
      'http://localhost:5000/news',
      { ...newData.value, userId: user.id },
      { signal: controller.signal },
    )
    clearTimeout(timeout)
    createModalVisible.value = false
    newData.value = { title: '', description: '', categoryId: '', image: '', date: '' }
    fetchNews()
  } catch (err) {
    if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
      timeoutError.value = 'Server timeout, coba lagi nanti'
    } else {
      error.value = 'Terjadi kesalahan server'
    }
  }
}

// --- Get kategori name ---
const getCategoryName = (id) => {
  const cat = categories.value.find((c) => c.id === id)
  return cat ? cat.name : '-'
}
</script>
