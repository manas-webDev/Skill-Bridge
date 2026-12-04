import { lazy, Suspense } from 'react';

import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { MotionConfig } from 'motion/react';

import { Loader } from './components/common/Loader';

import { ErrorBoundary } from './components/layout/ErrorBoundary';

import { AppShell } from './components/layout/Navbar';

import { ProtectedRoute } from './components/layout/ProtectedRoute';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { UnreadProvider } from './context/UnreadContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const EditProfile = lazy(() => import('./pages/EditProfile'));
const MySkills = lazy(() => import('./pages/MySkills'));
const Explore = lazy(() => import('./pages/Explore'));
const UserDetails = lazy(() => import('./pages/UserDetails'));
const Requests = lazy(() => import('./pages/Requests'));
const Sessions = lazy(() => import('./pages/Sessions'));
const Chat = lazy(() => import('./pages/Chat'));
const Doubts = lazy(() => import('./pages/Doubts'));
const AskDoubt = lazy(() => import('./pages/AskDoubt'));
const QuestionDetails = lazy(() => import('./pages/QuestionDetails'));
const NotFound = lazy(() => import('./pages/NotFound'));

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <UnreadProvider>
                <BrowserRouter>
                  <AppShell>
                    <Suspense fallback={<Loader label="Loading page..." />}>
                      <Routes>
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />

                        <Route path="/dashboard" element={protect(<Dashboard />)} />
                        <Route path="/profile" element={protect(<Profile />)} />
                        <Route path="/profile/edit" element={protect(<EditProfile />)} />
                        <Route path="/my-skills" element={protect(<MySkills />)} />
                        <Route path="/explore" element={protect(<Explore />)} />
                        <Route path="/users/:userId" element={protect(<UserDetails />)} />
                        <Route path="/requests" element={protect(<Requests />)} />
                        <Route path="/sessions" element={protect(<Sessions />)} />
                        <Route path="/chat" element={protect(<Chat />)} />
                        <Route path="/chat/:sessionId" element={protect(<Chat />)} />
                        <Route path="/doubts" element={protect(<Doubts />)} />
                        <Route path="/doubts/ask" element={protect(<AskDoubt />)} />
                        <Route path="/doubts/:questionId" element={protect(<QuestionDetails />)} />

                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </AppShell>
                </BrowserRouter>
              </UnreadProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
