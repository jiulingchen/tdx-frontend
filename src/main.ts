import { createApp } from 'vue'
import 'element-plus/dist/index.css'
import './style.css'
import ElementPlus from 'element-plus'
import { router } from './router'
import { pinia } from './stores'
import App from './App.vue'

createApp(App).mount('#app')
