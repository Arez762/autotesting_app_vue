<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { CContainer } from '@coreui/vue'
import AppSidebar from '@/components/AppSidebar.vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'

const router = useRouter()

// State
const loading = ref(true)
const isValid = ref(false)

const checkSession = async () => {
  const storedUser = localStorage.getItem('user')

  if (!storedUser) {
    isValid.value = false
    loading.value = false
    return
  }

  try {
    const user = JSON.parse(storedUser)

    // Jika session sudah expired
    if (!user.expiry || Date.now() > user.expiry) {
      localStorage.removeItem('user')
      isValid.value = false
      loading.value = false
      return
    }

    // Verifikasi user di backend
    const res = await fetch(`http://localhost:5000/users?username=${user.username}`)
    const data = await res.json()

    if (!data || data.length === 0) {
      localStorage.removeItem('user')
      isValid.value = false
      loading.value = false
      return
    }

    isValid.value = true
  } catch (err) {
    console.error('[DefaultLayout] Session check failed:', err)
    localStorage.removeItem('user')
    isValid.value = false
  }

  loading.value = false
}

// 🔁 Cek session pertama kali dan berkala setiap 3 detik
onMounted(() => {
  checkSession()
  const interval = setInterval(checkSession, 3000)
  onBeforeUnmount(() => clearInterval(interval))
})

// 🚨 Langsung redirect kalau session invalid setelah loading selesai
watch([loading, isValid], ([newLoading, newValid]) => {
  console.log('[Session Watch]', { loading: newLoading, valid: newValid })
  if (!newLoading && !newValid) {
    router.replace('/login')
  }
})
</script>

<template>
  <div v-if="loading" class="d-flex align-items-center justify-content-center min-vh-100">
    <div class="text-center">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-3">Memeriksa sesi login...</p>
    </div>
  </div>

  <div v-else>
    <AppSidebar />
    <div class="wrapper d-flex flex-column min-vh-100">
      <AppHeader />
      <div class="body flex-grow-1">
        <CContainer class="px-4" lg>
          <router-view />
        </CContainer>
      </div>
      <AppFooter />
    </div>
  </div>
</template>
