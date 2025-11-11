<template>
  <div class="container mt-4">
    <h2 class="mb-4">Setting Akun</h2>

    <!-- Card User Info -->
    <CCard class="mb-3">
      <CCardHeader>
        <strong>User Information</strong>
      </CCardHeader>
      <CCardBody>
        <p><strong>Username:</strong> {{ user.username }}</p>
        <p><strong>Email:</strong> {{ user.email }}</p>
        <p><strong>Password:</strong> {{ maskedPassword }}</p>
        <CButton color="primary" @click="openModal">Edit</CButton>
      </CCardBody>
    </CCard>

    <!-- Modal Edit -->
    <CModal :visible="modalVisible" @close="closeModal">
      <CModalHeader>
        <CModalTitle>Edit Akun</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CForm @submit.prevent="saveUser">
          <CFormInput
            v-model="form.username"
            placeholder="Username"
            class="mb-3"
            required
          />
          <CFormInput
            v-model="form.email"
            type="email"
            placeholder="Email"
            class="mb-3"
            required
          />
          <CFormInput
            v-model="form.password"
            type="password"
            placeholder="Password"
            class="mb-3"
            required
          />
          <CModalFooter>
            <CButton color="secondary" @click="closeModal">Cancel</CButton>
            <CButton type="submit" color="primary">Save</CButton>
          </CModalFooter>
        </CForm>
      </CModalBody>
    </CModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import axios from 'axios'
import Swal from 'sweetalert2'

// ambil data user dari localStorage
const user = ref(JSON.parse(localStorage.getItem('user')) || {})

// modal state
const modalVisible = ref(false)

// form edit
const form = ref({
  username: '',
  email: '',
  password: '',
})

// password ditampilkan sebagai bintang
const maskedPassword = computed(() => {
  return user.value.password ? '*'.repeat(user.value.password.length) : ''
})

// buka modal dan isi form
const openModal = () => {
  form.value.username = user.value.username
  form.value.email = user.value.email
  form.value.password = user.value.password
  modalVisible.value = true
}

// tutup modal
const closeModal = () => {
  modalVisible.value = false
}

// simpan perubahan user
const saveUser = async () => {
  try {
    const payload = {
      username: form.value.username,
      email: form.value.email,
      password: form.value.password,
    }

    // update ke db.json
    await axios.put(`http://localhost:5000/users/${user.value.id}`, payload)

    // update localStorage
    user.value = { ...user.value, ...payload }
    localStorage.setItem('user', JSON.stringify(user.value))

    // trigger event untuk update navbar/avatar (opsional)
    window.dispatchEvent(new CustomEvent('user-updated', { detail: user.value }))

    Swal.fire('Berhasil', 'Akun berhasil diperbarui ✅', 'success')
    closeModal()
  } catch (err) {
    console.error(err)
    Swal.fire('Error', 'Gagal memperbarui akun', 'error')
  }
}
</script>
