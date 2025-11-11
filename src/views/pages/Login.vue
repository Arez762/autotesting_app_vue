<template>
  <div class="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol :md="8">
          <CCardGroup>
            <CCard class="p-4">
              <CCardBody>
                <CForm @submit.prevent="handleLogin">
                  <h1>Login</h1>
                  <p class="text-body-secondary">Sign In to your account</p>

                  <CInputGroup class="mb-3">
                    <CInputGroupText>
                      <CIcon icon="cil-user" />
                    </CInputGroupText>
                    <CFormInput
                      v-model="username"
                      placeholder="Username"
                      autocomplete="username"
                    />
                  </CInputGroup>

                  <CInputGroup class="mb-4">
                    <CInputGroupText>
                      <CIcon icon="cil-lock-locked" />
                    </CInputGroupText>
                    <CFormInput
                      v-model="password"
                      type="password"
                      placeholder="Password"
                      autocomplete="current-password"
                    />
                  </CInputGroup>

                  <p v-if="error" class="text-danger mb-3">{{ error }}</p>

                  <CRow>
                    <CCol :xs="6">
                      <CButton type="submit" color="primary" class="px-4">
                        Login
                      </CButton>
                    </CCol>
                    <CCol :xs="6" class="text-right">
                      <CButton color="link" class="px-0">
                        Forgot password?
                      </CButton>
                    </CCol>
                  </CRow>
                </CForm>
              </CCardBody>
            </CCard>

            <CCard class="text-white bg-primary py-5" style="width: 44%">
              <CCardBody class="text-center">
                <div>
                  <h2>Sign up</h2>
                  <p>
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit,
                    sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  </p>
                  <RouterLink to="/pages/register">
                    <CButton color="light" variant="outline" class="mt-3">
                      Register Now!
                    </CButton>
                  </RouterLink>
                </div>
              </CCardBody>
            </CCard>
          </CCardGroup>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CIcon from '@coreui/icons-vue'
import { cilUser, cilLockLocked } from '@coreui/icons'

const username = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

const handleLogin = async () => {
  error.value = ''

  // ✅ Validasi input kosong
  if (!username.value.trim() || !password.value.trim()) {
    error.value = 'Username dan password wajib diisi'
    return
  }

  // ✅ Validasi panjang input
  if (username.value.length > 255 || password.value.length > 255) {
    error.value = 'Input terlalu panjang (maksimal 255 karakter)'
    return
  }

  // ✅ Batasi waktu fetch maksimum 3 detik
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3000)

  try {
    const res = await fetch(
      `http://localhost:5000/users?username=${encodeURIComponent(username.value)}&password=${encodeURIComponent(password.value)}`,
      { signal: controller.signal }
    )

    const data = await res.json()

    if (data.length > 0) {
      const user = data[0]

      // ✅ Simpan user + expiry 10 menit
      const userSession = {
        ...user,
        expiry: Date.now() + 10 * 60 * 1000,
      }

      localStorage.setItem('user', JSON.stringify(userSession))
      router.push('/dashboard')
    } else {
      error.value = 'Username atau password salah'
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      error.value = 'Server timeout, coba lagi nanti'
    } else {
      error.value = 'Terjadi kesalahan server'
    }
  } finally {
    clearTimeout(timeout)
  }
}
</script>

<style scoped>
.text-right {
  text-align: right;
}
</style>
