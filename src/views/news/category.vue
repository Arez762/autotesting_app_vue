<template>
  <CContainer class="py-4">
    <CRow>
      <CCol>
        <CCard>
          <CCardHeader>
            <h4>Category Management</h4>
          </CCardHeader>

          <CCardBody>
            <!-- Form Tambah -->
            <CForm @submit.prevent="handleAdd" class="d-flex mb-3">
              <CFormInput
                v-model="newCategory"
                placeholder="Tambah kategori baru"
              />
              <CButton type="submit" color="primary" class="ms-2">
                Tambah
              </CButton>
            </CForm>

            <!-- Form Edit -->
            <CForm
              v-if="editId"
              @submit.prevent="handleUpdate"
              class="d-flex mb-3"
            >
              <CFormInput
                v-model="editName"
                placeholder="Edit nama kategori"
              />
              <CButton type="submit" color="success" class="ms-2">
                Simpan
              </CButton>
              <CButton
                type="button"
                color="secondary"
                class="ms-2"
                @click="cancelEdit"
              >
                Batal
              </CButton>
            </CForm>

            <!-- Tabel Data -->
            <CTable hover bordered>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>Nama Kategori</CTableHeaderCell>
                  <CTableHeaderCell>Aksi</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                <CTableRow v-if="categories.length === 0">
                  <CTableDataCell colspan="3" class="text-center">
                    Belum ada kategori
                  </CTableDataCell>
                </CTableRow>

                <CTableRow v-for="(cat, index) in categories" :key="cat.id">
                  <CTableHeaderCell>{{ index + 1 }}</CTableHeaderCell>
                  <CTableDataCell>{{ cat.name }}</CTableDataCell>
                  <CTableDataCell>
                    <CButton
                      color="warning"
                      size="sm"
                      class="me-2"
                      @click="handleEdit(cat)"
                    >
                      Edit
                    </CButton>
                    <CButton
                      color="danger"
                      size="sm"
                      @click="handleDelete(cat.id)"
                    >
                      Hapus
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              </CTableBody>
            </CTable>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </CContainer>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import Swal from 'sweetalert2'

// --- State ---
const categories = ref([])
const newCategory = ref('')
const editId = ref(null)
const editName = ref('')
const user = JSON.parse(localStorage.getItem('user'))

// --- Lifecycle ---
onMounted(() => {
  if (!user) {
    window.location.href = '/#/login'
    return
  }
  verifyUser()
  fetchCategories()
})

// --- Verify User ---
const verifyUser = async () => {
  try {
    const res = await axios.get(`http://localhost:5000/users/${user.id}`)
    if (!res.data || Object.keys(res.data).length === 0) {
      localStorage.removeItem('user')
      await Swal.fire('Session berakhir', 'Akun Anda sudah dihapus.', 'warning')
      window.location.href = '/#/login'
    }
  } catch (err) {
    console.error('Gagal memverifikasi user:', err)
  }
}

// --- Fetch Data ---
const fetchCategories = async () => {
  try {
    const res = await axios.get('http://localhost:5000/categories', {
      params: { userId: user.id },
    })
    categories.value = res.data
  } catch (err) {
    console.error('Gagal mengambil data kategori:', err)
  }
}

// --- Tambah Kategori ---
const handleAdd = async () => {
  const trimmed = newCategory.value.trim()

  if (!trimmed) {
    Swal.fire('Validasi!', 'Nama kategori wajib diisi', 'warning')
    return
  }

  if (trimmed.length > 255) {
    Swal.fire('Validasi!', 'Nama kategori terlalu panjang (maksimal 255 karakter)', 'warning')
    return
  }

  const duplicate = categories.value.some(
    (cat) => cat.name.toLowerCase() === trimmed.toLowerCase()
  )
  if (duplicate) {
    Swal.fire('Duplikat!', 'Kategori dengan nama tersebut sudah ada!', 'warning')
    return
  }

  // Timeout 3 detik
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3000)

  try {
    await axios.post(
      'http://localhost:5000/categories',
      { name: trimmed, userId: user.id },
      { signal: controller.signal }
    )
    clearTimeout(timeout)
    newCategory.value = ''
    await fetchCategories()
    Swal.fire('Berhasil!', 'Kategori berhasil ditambahkan.', 'success')
  } catch (err) {
    if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
      Swal.fire('Error!', 'Server timeout, coba lagi nanti', 'error')
    } else {
      Swal.fire('Error!', 'Gagal menambah kategori.', 'error')
    }
  }
}

// --- Edit Persiapan ---
const handleEdit = (cat) => {
  editId.value = cat.id
  editName.value = cat.name
}

// --- Update Kategori ---
const handleUpdate = async () => {
  const trimmed = editName.value.trim()

  if (!trimmed) {
    Swal.fire('Validasi!', 'Nama kategori wajib diisi', 'warning')
    return
  }

  if (trimmed.length > 255) {
    Swal.fire('Validasi!', 'Nama kategori terlalu panjang (maksimal 255 karakter)', 'warning')
    return
  }

  const duplicate = categories.value.some(
    (cat) => cat.id !== editId.value && cat.name.toLowerCase() === trimmed.toLowerCase()
  )
  if (duplicate) {
    Swal.fire('Duplikat!', 'Kategori dengan nama tersebut sudah ada!', 'warning')
    return
  }

  try {
    await axios.put(`http://localhost:5000/categories/${editId.value}`, {
      name: trimmed,
      userId: user.id,
    })
    editId.value = null
    editName.value = ''
    await fetchCategories()
    Swal.fire('Berhasil!', 'Kategori berhasil diperbarui.', 'success')
  } catch (err) {
    Swal.fire('Error!', 'Gagal mengedit kategori.', 'error')
  }
}

// --- Batal Edit ---
const cancelEdit = () => {
  editId.value = null
  editName.value = ''
}

// --- Hapus Kategori ---
const handleDelete = async (id) => {
  const confirm = await Swal.fire({
    title: 'Yakin ingin menghapus?',
    text: 'Data kategori akan hilang permanen!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, hapus!',
    cancelButtonText: 'Batal',
  })

  if (!confirm.isConfirmed) return

  try {
    await axios.delete(`http://localhost:5000/categories/${id}`)
    await fetchCategories()
    Swal.fire('Terhapus!', 'Kategori berhasil dihapus.', 'success')
  } catch (err) {
    Swal.fire('Error!', 'Gagal menghapus kategori.', 'error')
  }
}
</script>
