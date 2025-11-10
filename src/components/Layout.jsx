import { Outlet } from 'react-router-dom';
import Header from './Header';
import Toast from './Toast';

function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <Toast />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Outlet />
      </main>
      <footer className="bg-gradient-to-r from-gray-900 to-gray-800 text-gray-300 mt-auto">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-white">Uniblox Store</p>
                <p className="text-sm text-gray-400">Your trusted shopping partner</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-sm">&copy; 2025 Uniblox Store. All rights reserved.</p>
              <p className="text-xs text-gray-400 mt-1">Built with React & Express</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
