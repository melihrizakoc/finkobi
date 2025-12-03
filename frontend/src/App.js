import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './context/AuthContext';
import { SnackbarProvider } from './context/SnackbarContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CariList from './pages/Cari/CariList';
import CariForm from './pages/Cari/CariForm';
import FaturaList from './pages/Fatura/FaturaList';
import FaturaForm from './pages/Fatura/FaturaForm';
import GiderList from './pages/Gider/GiderList';
import GiderForm from './pages/Gider/GiderForm';
import BankaKasaList from './pages/Nakit/BankaKasaList';
import TahsilatOdemeList from './pages/Nakit/TahsilatOdemeList';
import UrunList from './pages/Urun/UrunList';
import UrunForm from './pages/Urun/UrunForm';
import KDVRaporu from './pages/Rapor/KDVRaporu';
import KarlilikRaporu from './pages/Rapor/KarlilikRaporu';
import GenelRapor from './pages/Rapor/GenelRapor';
import KullaniciList from './pages/Kullanici/KullaniciList';
import Profile from './pages/Profile';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>
        <AuthProvider>
          <Router>
            <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Private Routes */}
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            
            {/* Cari Routes */}
            <Route path="/cari" element={<PrivateRoute module="cari" action="okuma"><CariList /></PrivateRoute>} />
            <Route path="/cari/yeni" element={<PrivateRoute module="cari" action="yazma"><CariForm /></PrivateRoute>} />
            <Route path="/cari/:id" element={<PrivateRoute module="cari" action="guncelleme"><CariForm /></PrivateRoute>} />
            
            {/* Fatura Routes */}
            <Route path="/fatura" element={<PrivateRoute module="fatura" action="okuma"><FaturaList /></PrivateRoute>} />
            <Route path="/fatura/yeni" element={<PrivateRoute module="fatura" action="yazma"><FaturaForm /></PrivateRoute>} />
            <Route path="/fatura/:id" element={<PrivateRoute module="fatura" action="guncelleme"><FaturaForm /></PrivateRoute>} />
            
            {/* Gider Routes */}
            <Route path="/gider" element={<PrivateRoute module="gider" action="okuma"><GiderList /></PrivateRoute>} />
            <Route path="/gider/yeni" element={<PrivateRoute module="gider" action="yazma"><GiderForm /></PrivateRoute>} />
            <Route path="/gider/:id" element={<PrivateRoute module="gider" action="guncelleme"><GiderForm /></PrivateRoute>} />
            
            {/* Nakit Routes */}
            <Route path="/banka-kasa" element={<PrivateRoute module="nakit" action="okuma"><BankaKasaList /></PrivateRoute>} />
            <Route path="/tahsilat-odeme" element={<PrivateRoute module="nakit" action="okuma"><TahsilatOdemeList /></PrivateRoute>} />
            
            {/* Ürün Routes */}
            <Route path="/urun" element={<PrivateRoute module="urun" action="okuma"><UrunList /></PrivateRoute>} />
            <Route path="/urun/yeni" element={<PrivateRoute module="urun" action="yazma"><UrunForm /></PrivateRoute>} />
            <Route path="/urun/:id" element={<PrivateRoute module="urun" action="guncelleme"><UrunForm /></PrivateRoute>} />
            
            {/* Rapor Routes */}
            <Route path="/rapor/kdv" element={<PrivateRoute module="rapor" action="okuma"><KDVRaporu /></PrivateRoute>} />
            <Route path="/rapor/karlilik" element={<PrivateRoute module="rapor" action="okuma"><KarlilikRaporu /></PrivateRoute>} />
            <Route path="/rapor/genel" element={<PrivateRoute module="rapor" action="okuma"><GenelRapor /></PrivateRoute>} />
            
            {/* Kullanıcı Routes - Sadece sahip rolü */}
            <Route path="/kullanici" element={<PrivateRoute requireRole="sahip"><KullaniciList /></PrivateRoute>} />
            
            {/* Profile */}
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            
            {/* Redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;