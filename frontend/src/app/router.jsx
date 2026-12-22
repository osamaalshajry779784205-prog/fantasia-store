import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import { AppLayout } from '../components/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';

const HomePage = lazy(() => import('../features/home/HomePage'));
const CatalogPage = lazy(() => import('../features/catalog/CatalogPage'));
const BrandsPage = lazy(() => import('../features/catalog/BrandsPage'));
const SearchPage = lazy(() => import('../features/catalog/SearchPage'));
const ProductPage = lazy(() => import('../features/product/ProductPage'));
const ScentQuizPage = lazy(() => import('../features/quiz/ScentQuizPage'));
const ShadeHelperPage = lazy(() => import('../features/quiz/ShadeHelperPage'));
const InfoPage = lazy(() => import('../pages/InfoPage'));
const CartPage = lazy(() => import('../features/cart/CartPage'));
const WishlistPage = lazy(() => import('../features/wishlist/WishlistPage'));
const CheckoutPage = lazy(() => import('../features/checkout/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('../features/checkout/OrderConfirmationPage'));
const OrderTrackPage = lazy(() => import('../features/checkout/OrderTrackPage'));
const LoginPage = lazy(() => import('../features/account/LoginPage'));
const RegisterPage = lazy(() => import('../features/account/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../features/account/ForgotPasswordPage'));
const AccountPage = lazy(() => import('../features/account/AccountPage'));
const AdminPage = lazy(() => import('../features/admin/AdminPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const ForbiddenPage = lazy(() => import('../pages/ForbiddenPage'));

export const routeConfig = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      // Phase 2 routes
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'c/:category', element: <CatalogPage /> },
      { path: 'brands', element: <BrandsPage /> },
      { path: 'brands/:slug', element: <CatalogPage /> },
      { path: 'p/:slug', element: <ProductPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'offers', element: <CatalogPage presetTag="offer" /> },
      { path: 'gifts', element: <CatalogPage presetCategory="gifts" /> },
      { path: 'quiz', element: <ScentQuizPage /> },
      { path: 'quiz/scent', element: <ScentQuizPage /> },
      { path: 'shade-helper', element: <ShadeHelperPage /> },
      { path: 'pages/:slug', element: <InfoPage /> },
      // Phase 3 routes
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'order/:id/confirmation', element: <OrderConfirmationPage /> },
      { path: 'track', element: <OrderTrackPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      {
        path: 'account/*',
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },
      // Phase 4 admin route (role-protected)
      {
        path: 'admin/*',
        element: (
          <ProtectedRoute requiredRole="admin">
            <AdminPage />
          </ProtectedRoute>
        ),
      },
      { path: '403', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(routeConfig);
}
