import Vue from 'vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import App from './App.vue'
import router from './router'
import store from './store'
import permission from '@/directive/permission'
import '@/styles/index.css'

if (process.env.VUE_APP_MOCK === 'true') {
  require('./mock').setupMock()
}

Vue.use(ElementUI)
Vue.directive('permission', permission)
Vue.config.productionTip = false

new Vue({
  router,
  store,
  render: (h) => h(App)
}).$mount('#app')
