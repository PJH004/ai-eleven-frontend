import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('./views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/employer',
    name: 'EmployerHome',
    component: () => import('./views/EmployerHome.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/employer/post-job',
    name: 'PostJob',
    component: () => import('./views/PostJob.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/employer/profile',
    name: 'EmployerProfile',
    component: () => import('./views/EmployerProfile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/employer/company',
    name: 'EmployerCompany',
    component: () => import('./views/EmployerCompany.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/employer/resumes',
    name: 'ResumeList',
    component: () => import('./views/ResumeList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/employer/interviews',
    name: 'InterviewList',
    component: () => import('./views/InterviewList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/resume/:id',
    name: 'ResumeDetail',
    component: () => import('./views/ResumeDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'AdminHome',
    component: () => import('./views/AdminHome.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('./views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('./views/Register.vue')
  },
  {
    path: '/ai',
    name: 'AI',
    component: () => import('./views/AIResume.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/info',
    name: 'Info',
    component: () => import('./views/Info.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/info/:id',
    name: 'InfoDetail',
    component: () => import('./views/InfoDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/interview',
    name: 'Interview',
    component: () => import('./views/AIInterview.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/improve',
    name: 'Improve',
    component: () => import('./views/Improve.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/improve/:id',
    name: 'ImproveDetail',
    component: () => import('./views/ImproveDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/job/:id',
    name: 'JobDetail',
    component: () => import('./views/JobDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/resume',
    name: 'Resume',
    component: () => import('./views/Resume.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/consult',
    name: 'Consult',
    component: () => import('./views/Consult.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/social',
    name: 'Social',
    component: () => import('./views/Social.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('./views/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/message/:id',
    name: 'Message',
    component: () => import('./views/Message.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  
  console.log('路由守卫 - 目标路径:', to.path);
  console.log('路由守卫 - 是否需要认证:', requiresAuth);
  console.log('路由守卫 - token:', token ? '存在' : '不存在');
  console.log('路由守卫 - role:', role);
  
  // 需要登录但未登录
  if (requiresAuth && !token) {
    console.log('路由守卫 - 未登录，跳转到登录页');
    next('/login');
    return;
  }
  
  // 已登录，检查角色与页面是否匹配
  if (token && role) {
    // 招聘者页面需要 recruiter 角色
    if (to.path.startsWith('/employer') && role !== 'recruiter') {
      console.log('路由守卫 - 角色不匹配，当前角色:', role, '，需要 recruiter');
      if (role === 'admin') {
        next('/admin');
      } else {
        next('/home');
      }
      return;
    }
    
    // 管理员页面需要 admin 角色
    if (to.path.startsWith('/admin') && role !== 'admin') {
      console.log('路由守卫 - 角色不匹配，当前角色:', role, '，需要 admin');
      if (role === 'recruiter') {
        next('/employer');
      } else {
        next('/home');
      }
      return;
    }
  }
  
  next();
});

export default router;
