<template>
  <div class="bwrapper min-vh-100 d-flex flex-row align-items-center">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol :md="9" :lg="7" :xl="6">
          <CCard class="mx-4">
            <CCardBody class="p-4">
              <CForm @submit.prevent="handleRegister">
                <h1>Register</h1>
                <p class="text-body-secondary">Create your account</p>

                <!-- Username -->
                <CInputGroup class="mb-3">
                  <CInputGroupText>
                    <CIcon icon="cil-user" />
                  </CInputGroupText>
                  <CFormInput
                    v-model="form.username"
                    placeholder="Username"
                    autocomplete="username"
                    required
                  />
                </CInputGroup>

                <!-- Email -->
                <CInputGroup class="mb-3">
                  <CInputGroupText>@</CInputGroupText>
                  <CFormInput
                    v-model="form.email"
                    type="email"
                    placeholder="Email"
                    autocomplete="email"
                    required
                  />
                </CInputGroup>

                <!-- Password -->
                <CInputGroup class="mb-3">
                  <CInputGroupText>
                    <CIcon icon="cil-lock-locked" />
                  </CInputGroupText>
                  <CFormInput
                    v-model="form.password"
                    type="password"
                    placeholder="Password"
                    autocomplete="new-password"
                    required
                  />
                </CInputGroup>

                <!-- Repeat Password -->
                <CInputGroup class="mb-4">
                  <CInputGroupText>
                    <CIcon icon="cil-lock-locked" />
                  </CInputGroupText>
                  <CFormInput
                    v-model="form.repeatPassword"
                    type="password"
                    placeholder="Repeat password"
                    autocomplete="new-password"
                    required
                  />
                </CInputGroup>

                <div class="d-grid">
                  <CButton color="success" type="submit">Create Account</CButton>
                </div>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import axios from 'axios'

const router = useRouter()

// Form state
const form = reactive({
  username: '',
  email: '',
  password: '',
  repeatPassword: ''
})

const API_URL = 'http://localhost:5000/users'

// Fungsi handle register
const handleRegister = async () => {
  if (form.password !== form.repeatPassword) {
    Swal.fire('Error', 'Password tidak sama!', 'error')
    return
  }

  try {
    // cek apakah email sudah ada di db.json
    const { data: users } = await axios.get(API_URL)
    const exists = users.find(u => u.email === form.email)
    if (exists) {
      Swal.fire('Error', 'Email sudah terdaftar!', 'error')
      return
    }

    // kirim ke db.json
    await axios.post(API_URL, {
      username: form.username,
      email: form.email,
      password: form.password
    })

    router.push('/pages/login')
  } catch (err) {
    console.error(err)
    Swal.fire('Error', 'Gagal membuat akun!', 'error')
  }
}
</script>
