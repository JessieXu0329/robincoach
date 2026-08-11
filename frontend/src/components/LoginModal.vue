<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { authApi, readableError } from '@/api'
import { useAuth } from '@/composables/useAuth'

const { state, setSession } = useAuth()
const phone = ref('')
const code = ref('')
const loading = ref(false)
const error = ref('')
const countdown = ref(0)
let timer: number | undefined

async function sendCode() {
  error.value = ''
  if (!/^1[3-9]\d{9}$/.test(phone.value)) { error.value = '请输入正确的 11 位手机号码'; return }
  loading.value = true
  try {
    await authApi.sendCode(phone.value)
    countdown.value = 60
    timer = window.setInterval(() => {
      countdown.value--
      if (countdown.value <= 0 && timer) window.clearInterval(timer)
    }, 1000)
  } catch (e) { error.value = readableError(e, '验证码发送失败，请稍后重试') }
  finally { loading.value = false }
}

async function verify() {
  error.value = ''
  if (!/^\d{6}$/.test(code.value)) { error.value = '请输入 6 位验证码'; return }
  loading.value = true
  try {
    const { data } = await authApi.verifyCode(phone.value, code.value)
    setSession(data.token, data.user)
    phone.value = ''; code.value = ''
  } catch (e) { error.value = readableError(e, '登录失败，请检查验证码') }
  finally { loading.value = false }
}

function close() { state.loginOpen = false; error.value = '' }
onBeforeUnmount(() => { if (timer) window.clearInterval(timer) })
</script>

<template>
  <Teleport to="body">
    <div v-if="state.loginOpen" class="modal-layer" @mousedown.self="close">
      <section class="login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
        <button class="modal-close" aria-label="关闭" @click="close"><AppIcon name="close" /></button>
        <div class="modal-leaf"><span /><i /></div>
        <p class="eyebrow">WELCOME BACK</p>
        <h2 id="login-title">登录 Robin 教练</h2>
        <p class="modal-intro">一次登录，继续你的七度成长旅程</p>
        <label>手机号码</label>
        <div class="phone-field"><span>+86</span><input v-model.trim="phone" inputmode="numeric" maxlength="11" placeholder="请输入手机号码" /></div>
        <label>短信验证码</label>
        <div class="code-field">
          <input v-model.trim="code" inputmode="numeric" maxlength="6" placeholder="6 位验证码" @keyup.enter="verify" />
          <button :disabled="loading || countdown > 0" @click="sendCode">{{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}</button>
        </div>
        <p v-if="error" class="form-error">{{ error }}</p>
        <button class="primary-button full" :disabled="loading" @click="verify">{{ loading ? '请稍候…' : '登录 / 注册' }}</button>
        <p class="agreement">未注册手机号验证后将自动注册。登录即代表同意用户协议与隐私政策。</p>
      </section>
    </div>
  </Teleport>
</template>

