import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router';
import { useThemeStore } from './stores/theme.store';
import './assets/styles/tailwind.css';

const app = createApp(App);
const pinia = createPinia();

useThemeStore(pinia).initialize();

app.use(pinia);
app.use(router);

app.mount('#app');
