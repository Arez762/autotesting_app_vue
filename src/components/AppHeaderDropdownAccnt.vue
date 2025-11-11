<script setup>
import { ref, onMounted } from 'vue'

const user = ref(null)
const initials = ref('')

// ambil user yang sedang login dari localStorage
const loadUser = () => {
  const storedUser = JSON.parse(localStorage.getItem('user'))
  if (storedUser) {
    user.value = storedUser
    initials.value = getInitials(storedUser.username || storedUser.name)
  }
}

// fungsi ambil inisial (maks 2 karakter)
const getInitials = (name) => {
  if (!name) return ''
  return name
    .split(' ')
    .map((n) => n[0]?.toUpperCase())
    .join('')
    .slice(0, 2)
}

// logout
const handleLogout = () => {
  localStorage.removeItem('user')
  window.location.href = '/login'
}

// listen event update user (misal dari halaman setting)
window.addEventListener('user-updated', (e) => {
  user.value = e.detail
  initials.value = getInitials(user.value.username || user.value.name)
})

onMounted(() => {
  loadUser()
})
</script>

<template>
  <CDropdown placement="bottom-end" variant="nav-item">
    <CDropdownToggle class="py-0 pe-0" :caret="false">
      <CAvatar
        v-if="user?.avatar"
        :src="user.avatar"
        size="md"
      />
      <CAvatar
        v-else
        color="primary"
        size="md"
        text-color="white"
      >
        {{ initials }}
      </CAvatar>
    </CDropdownToggle>
    <CDropdownMenu class="pt-0">
      <CDropdownItem>
        <CIcon icon="cil-user" /> {{ user?.username || 'Profile' }}
      </CDropdownItem>
      <CDropdownItem>
        <CIcon icon="cil-settings" /> Settings
      </CDropdownItem>
      <CDropdownDivider />
      <CDropdownItem @click="handleLogout">
        <CIcon icon="cil-lock-locked" /> Logout
      </CDropdownItem>
    </CDropdownMenu>
  </CDropdown>
</template>
