import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'welcome',
      component: () => import('@/components/doctor/WelcomeScreen.vue'),
    },
    {
      path: '/chat',
      name: 'chat',
      component: () => import('@/components/chat/ChatContainer.vue'),
    },
    {
      path: '/acupoints',
      name: 'acupoints',
      component: () => import('@/components/acupoint/AcupointList.vue'),
    },
    {
      path: '/camera/:acupointId',
      name: 'cameraGuide',
      component: () => import('@/components/acupoint/CameraGuide.vue'),
    },
    {
      path: '/prescription',
      name: 'prescription',
      component: () => import('@/components/prescription/PrescriptionCard.vue'),
    },
  ],
})

export default router
