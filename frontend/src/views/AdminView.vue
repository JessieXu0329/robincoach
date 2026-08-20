<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import { authApi, contentApi, readableError, uploadApi } from '@/api'
import { sections, sectionMap } from '@/config/sections'
import { useAuth } from '@/composables/useAuth'
import type { ContentItem, SectionKey } from '@/types'

const { state, isAdmin, initialize, setSession, logout } = useAuth()
const username = ref(''); const password = ref(''); const loginError = ref(''); const loginLoading = ref(false)
const activeSection = ref<SectionKey>('books')
const items = ref<ContentItem[]>([]); const listLoading = ref(false); const panelOpen = ref(false)
const saving = ref(false); const error = ref(''); const success = ref('')
const uploadProgress = reactive({ image: 0, video: 0, ebook: 0 })
const form = reactive<{ id: string; title: string; description: string; imageUrl: string; videoUrl: string; ebookUrl: string; ebookType: 'md' | 'pdf' | '' }>({ id: '', title: '', description: '', imageUrl: '', videoUrl: '', ebookUrl: '', ebookType: '' })
const currentMeta = computed(() => sectionMap[activeSection.value])

async function adminLogin() {
  loginError.value = ''; loginLoading.value = true
  try {
    const { data } = await authApi.adminLogin(username.value, password.value)
    setSession(data.token, data.user); await loadItems()
  } catch (e) { loginError.value = readableError(e, '登录失败，请检查管理员账号') }
  finally { loginLoading.value = false }
}

async function loadItems() {
  if (!isAdmin.value) return
  listLoading.value = true; error.value = ''
  try { items.value = (await contentApi.list(activeSection.value)).data }
  catch (e) { error.value = readableError(e, '内容加载失败') }
  finally { listLoading.value = false }
}

function resetForm() {
  Object.assign(form, { id: '', title: '', description: '', imageUrl: '', videoUrl: '', ebookUrl: '', ebookType: '' })
  uploadProgress.image = 0; uploadProgress.video = 0; uploadProgress.ebook = 0; error.value = ''; success.value = ''
}

function createItem() { resetForm(); panelOpen.value = true }
function editItem(item: ContentItem) {
  Object.assign(form, { id: item.id, title: item.title, description: item.description || '', imageUrl: item.imageUrl || '', videoUrl: item.videoUrl || '', ebookUrl: item.ebookUrl || '', ebookType: item.ebookType || '' })
  panelOpen.value = true; error.value = ''; success.value = ''
}

async function upload(kind: 'image' | 'video' | 'ebook', event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const max = kind === 'image' ? 10 * 1024 * 1024 : kind === 'video' ? 300 * 1024 * 1024 : 20 * 1024 * 1024
  if (kind === 'ebook' && !/\.(md|pdf)$/i.test(file.name)) { error.value = '电子书仅支持 .md 或 .pdf 格式'; input.value = ''; return }
  if (file.size > max) { error.value = kind === 'image' ? '图片不能超过 10MB' : kind === 'video' ? '视频不能超过 300MB' : 'Markdown 电子书不能超过 20MB'; input.value = ''; return }
  error.value = ''; uploadProgress[kind] = 1
  try {
    const { data } = await uploadApi.file(kind, file, (value) => uploadProgress[kind] = value)
    form[kind === 'image' ? 'imageUrl' : kind === 'video' ? 'videoUrl' : 'ebookUrl'] = data.url
    if (kind === 'ebook') form.ebookType = file.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'md'
    success.value = `${kind === 'image' ? '图片' : kind === 'video' ? '视频' : '电子书'}上传成功`
  } catch (e) { error.value = readableError(e, '上传失败，请检查 COS 配置') }
  finally { uploadProgress[kind] = 0; input.value = '' }
}

async function save() {
  if (!form.title.trim()) { error.value = '标题为必填项'; return }
  saving.value = true; error.value = ''; success.value = ''
  const payload = {
    section: activeSection.value,
    title: form.title.trim(),
    description: form.description.trim() || undefined,
    imageUrl: form.imageUrl || undefined,
    videoUrl: form.videoUrl || undefined,
    ebookUrl: activeSection.value === 'books' ? form.ebookUrl || undefined : undefined,
    ebookType: activeSection.value === 'books' ? form.ebookType || undefined : undefined,
  }
  try {
    if (form.id) await contentApi.update(form.id, payload)
    else await contentApi.create(payload)
    await loadItems(); panelOpen.value = false; resetForm()
  } catch (e) { error.value = readableError(e, '保存失败') }
  finally { saving.value = false }
}

async function removeItem(item: ContentItem) {
  if (!window.confirm(`确定删除“${item.title}”吗？此操作不会删除 COS 中的源文件。`)) return
  try { await contentApi.remove(item.id); await loadItems() }
  catch (e) { error.value = readableError(e, '删除失败') }
}

watch(activeSection, () => { panelOpen.value = false; resetForm(); loadItems() })
onMounted(async () => { await initialize(); if (isAdmin.value) await loadItems() })
</script>

<template>
  <div class="admin-page">
    <section v-if="!isAdmin" class="admin-login-wrap">
      <div class="admin-login-card">
        <div class="admin-seal"><span>R</span></div>
        <p class="eyebrow">CONTENT STUDIO</p>
        <h1>内容管理后台</h1>
        <p>请使用管理员账号登录</p>
        <label>管理员账号<input v-model.trim="username" autocomplete="username" placeholder="请输入账号" /></label>
        <label>密码<input v-model="password" type="password" autocomplete="current-password" placeholder="请输入密码" @keyup.enter="adminLogin" /></label>
        <p v-if="loginError" class="form-error">{{ loginError }}</p>
        <button class="primary-button full" :disabled="loginLoading" @click="adminLogin">{{ loginLoading ? '登录中…' : '进入后台' }}</button>
        <p v-if="state.user" class="login-tip">当前为普通用户登录状态，需要切换管理员账号。<button @click="logout">退出当前账号</button></p>
      </div>
    </section>

    <template v-else>
      <header class="admin-header">
        <div><p class="eyebrow">ROBIN CONTENT STUDIO</p><h1>内容管理</h1><p>管理七个成长板块中的图文与视频</p></div>
        <button class="primary-button" @click="createItem"><AppIcon name="plus" :size="18" />新增内容</button>
      </header>
      <div class="admin-workspace">
        <aside class="admin-sections">
          <button v-for="section in sections" :key="section.key" :class="{ active: activeSection === section.key }" @click="activeSection = section.key">
            <AppIcon :name="section.icon" :size="19" /><span>{{ section.name }}</span><b>{{ section.key === activeSection ? items.length : '' }}</b>
          </button>
        </aside>
        <section class="admin-content">
          <div class="admin-content-heading"><div><h2>{{ currentMeta.name }}</h2><p>{{ currentMeta.intro }}</p></div><span>{{ items.length }} 条内容</span></div>
          <p v-if="error && !panelOpen" class="form-error panel-message">{{ error }}</p>
          <div v-if="listLoading" class="admin-list-loading"><i v-for="n in 4" :key="n" /></div>
          <div v-else-if="items.length" class="admin-list">
            <article v-for="item in items" :key="item.id">
              <div class="admin-thumb">
                <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" />
                <AppIcon v-else :name="currentMeta.icon" :size="25" />
                <span v-if="item.videoUrl || item.ebookUrl"><AppIcon :name="item.ebookUrl ? 'document' : 'video'" :size="13" /></span>
              </div>
              <div class="admin-item-copy"><h3>{{ item.title }}</h3><p>{{ item.description || '暂无描述' }}</p><small>更新于 {{ new Date(item.updatedAt).toLocaleDateString('zh-CN') }}</small></div>
              <div class="admin-actions"><button title="编辑" @click="editItem(item)"><AppIcon name="edit" :size="18" /></button><button class="danger" title="删除" @click="removeItem(item)"><AppIcon name="delete" :size="18" /></button></div>
            </article>
          </div>
          <div v-else class="admin-empty"><AppIcon :name="currentMeta.icon" :size="34" /><h3>这个板块还没有内容</h3><p>创建第一条内容，图片、视频与描述均可稍后补充。</p><button class="secondary-button" @click="createItem"><AppIcon name="plus" :size="16" />新增内容</button></div>
        </section>
      </div>
    </template>

    <Teleport to="body">
      <div v-if="panelOpen" class="drawer-layer" @mousedown.self="panelOpen = false">
        <section class="editor-drawer">
          <header><div><p class="eyebrow">{{ form.id ? 'EDIT CONTENT' : 'NEW CONTENT' }}</p><h2>{{ form.id ? '编辑内容' : `新增 · ${currentMeta.name}` }}</h2></div><button class="modal-close" @click="panelOpen = false"><AppIcon name="close" /></button></header>
          <div class="editor-body">
            <label class="field-label">标题 <b>必填</b><input v-model="form.title" maxlength="80" placeholder="输入一个清晰的标题" /></label>
            <label class="field-label">描述 <span>选填</span><textarea v-model="form.description" rows="7" maxlength="5000" placeholder="写下内容介绍、心得或正文。未填写时前台会自动隐藏这一部分。" /><small>{{ form.description.length }} / 5000</small></label>
            <div class="upload-grid">
              <div class="upload-block">
                <div class="upload-title"><AppIcon name="image" :size="18" /><span>照片 / 封面</span><small>选填 · 最大 10MB</small></div>
                <div v-if="form.imageUrl" class="media-preview"><img :src="form.imageUrl" alt="封面预览" /><button @click="form.imageUrl = ''"><AppIcon name="delete" :size="16" />移除</button></div>
                <label v-else class="upload-zone"><input type="file" accept="image/*" @change="upload('image', $event)" /><AppIcon name="image" :size="28" /><span>{{ uploadProgress.image ? `上传中 ${uploadProgress.image}%` : '选择图片上传' }}</span><i v-if="uploadProgress.image" :style="{ width: `${uploadProgress.image}%` }" /></label>
              </div>
              <div class="upload-block">
                <div class="upload-title"><AppIcon name="video" :size="18" /><span>视频</span><small>选填 · 最大 300MB</small></div>
                <div v-if="form.videoUrl" class="media-preview video-ready"><AppIcon name="video" :size="30" /><span>视频已上传</span><button @click="form.videoUrl = ''"><AppIcon name="delete" :size="16" />移除</button></div>
                <label v-else class="upload-zone"><input type="file" accept="video/*" @change="upload('video', $event)" /><AppIcon name="video" :size="28" /><span>{{ uploadProgress.video ? `上传中 ${uploadProgress.video}%` : '选择视频上传' }}</span><i v-if="uploadProgress.video" :style="{ width: `${uploadProgress.video}%` }" /></label>
              </div>
            </div>
            <div v-if="activeSection === 'books'" class="ebook-upload-block">
              <div class="upload-title"><AppIcon name="document" :size="18" /><span>Markdown 电子书</span><small>选填 · .md · 最大 20MB</small></div>
              <div v-if="form.ebookUrl" class="ebook-ready">
                <span class="ebook-file-icon"><AppIcon name="document" :size="24" /></span>
                <div><strong>{{ form.ebookType === 'pdf' ? 'PDF 电子书已上传' : 'Markdown 电子书已上传' }}</strong><small>读者端将显示“开始阅读”按钮</small></div>
                <button @click="form.ebookUrl = ''"><AppIcon name="delete" :size="16" />移除</button>
              </div>
              <label v-else class="ebook-upload-zone">
                <input type="file" accept=".md,.pdf,text/markdown,text/plain,application/pdf" @change="upload('ebook', $event)" />
                <AppIcon name="document" :size="25" />
                <span>{{ uploadProgress.ebook ? `上传中 ${uploadProgress.ebook}%` : '选择 Markdown 或 PDF 文件上传' }}</span>
                <small>支持 .md 与 .pdf，用户端将进入电子书阅读页面</small>
                <i v-if="uploadProgress.ebook" :style="{ width: `${uploadProgress.ebook}%` }" />
              </label>
            </div>
            <p v-if="error" class="form-error">{{ error }}</p><p v-if="success" class="form-success">{{ success }}</p>
          </div>
          <footer><button class="secondary-button" @click="panelOpen = false">取消</button><button class="primary-button" :disabled="saving || !!uploadProgress.image || !!uploadProgress.video || !!uploadProgress.ebook" @click="save">{{ saving ? '保存中…' : '保存并发布' }}</button></footer>
        </section>
      </div>
    </Teleport>
  </div>
</template>
