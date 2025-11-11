<template>
  <div class="container mt-4">
    <h2 class="mb-4">Manage Users</h2>

    <!-- pesan error -->
    <CAlert v-if="errorMessage" color="danger">
      {{ errorMessage }}
    </CAlert>

    <!-- tabel user -->
    <CTable striped hover responsive bordered>
      <CTableHead color="dark">
        <CTableRow>
          <CTableHeaderCell scope="col">#</CTableHeaderCell>
          <CTableHeaderCell scope="col">Username</CTableHeaderCell>
          <CTableHeaderCell scope="col">Email</CTableHeaderCell>
          <CTableHeaderCell scope="col">Action</CTableHeaderCell>
        </CTableRow>
      </CTableHead>
      <CTableBody>
        <CTableRow v-for="(user, index) in users" :key="user.id">
          <CTableDataCell>{{ index + 1 }}</CTableDataCell>
          <CTableDataCell>{{ user.username }}</CTableDataCell>
          <CTableDataCell>{{ user.email }}</CTableDataCell>
          <CTableDataCell>
            <CButton color="danger" size="sm" @click="deleteUser(user.id)"> Delete </CButton>
          </CTableDataCell>
        </CTableRow>
      </CTableBody>
    </CTable>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const users = ref([])
const errorMessage = ref('')

// ambil data user
const fetchUsers = async () => {
  try {
    const res = await axios.get('http://localhost:5000/users')
    users.value = res.data
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Gagal mengambil data user'
  }
}

// hapus user
const deleteUser = async (id) => {
  if (!confirm('Yakin ingin menghapus user ini?')) return
  try {
    await axios.delete(`http://localhost:5000/users/${id}`)
    users.value = users.value.filter((u) => u.id !== id)
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Gagal menghapus user'
  }
}

onMounted(() => {
  fetchUsers()
})
</script>
