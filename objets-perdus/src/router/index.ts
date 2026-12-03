import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { getCurrentUser } from '@/firebase/config';
const routes: RouteRecordRaw[] = [
  
  { path: '/', component: () => import('@/views/LoginPage.vue') },
  { path: '/register', component: () => import('@/views/RegisterPage.vue') },
  { path: '/items', component: () => import('@/views/ItemListPage.vue'), meta: { requiresAuth: true } },
{ path: '/items/new', component: () => import('@/views/ItemFormPage.vue'), meta: { requiresAuth: true } },
{ path: '/items/:id', component: () => import('@/views/ItemDetailPage.vue'), meta: { requiresAuth: true } },

];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});
router.beforeEach(async (to) => {
  if (to.meta.requiresAuth && !(await getCurrentUser())) {
    return '/';
  }
});

export default router;
