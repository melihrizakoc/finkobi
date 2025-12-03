import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Divider,
  Avatar,
  Alert,
  Snackbar,
  IconButton,
} from '@mui/material';
import {
  Person as PersonIcon,
  Lock as LockIcon,
  Save as SaveIcon,
  Business as BusinessIcon,
  Edit as EditIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { profilAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  const [profilData, setProfilData] = useState({
    ad_soyad: '',
  });

  const [sifreData, setSifreData] = useState({
    eski_sifre: '',
    yeni_sifre: '',
    yeni_sifre_tekrar: '',
  });

  useEffect(() => {
    if (user) {
      setProfilData({
        ad_soyad: user.ad_soyad || '',
      });
    }
  }, [user]);

  const handleProfilGuncelle = async (e) => {
    e.preventDefault();

    if (!profilData.ad_soyad || !profilData.ad_soyad.trim()) {
      setSnackbar({ open: true, message: 'Ad soyad boş olamaz', severity: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await profilAPI.update(user.kullanici_id, profilData);
      
      // Context'teki kullanıcı bilgilerini güncelle
      updateUser(response.data.kullanici);
      
      setSnackbar({ open: true, message: 'Profil bilgileriniz başarıyla güncellendi', severity: 'success' });
      setEditMode(false);
    } catch (error) {
      console.error('Profil güncellenemedi:', error);
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.error || 'Profil güncellenemedi', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSifreDegistir = async (e) => {
    e.preventDefault();

    if (!sifreData.eski_sifre || !sifreData.yeni_sifre || !sifreData.yeni_sifre_tekrar) {
      setSnackbar({ open: true, message: 'Lütfen tüm alanları doldurun', severity: 'error' });
      return;
    }

    if (sifreData.yeni_sifre !== sifreData.yeni_sifre_tekrar) {
      setSnackbar({ open: true, message: 'Yeni şifreler eşleşmiyor', severity: 'error' });
      return;
    }

    if (sifreData.yeni_sifre.length < 6) {
      setSnackbar({ open: true, message: 'Şifre en az 6 karakter olmalıdır', severity: 'error' });
      return;
    }

    setLoading(true);
    try {
      await profilAPI.changePassword(user.kullanici_id, {
        eski_sifre: sifreData.eski_sifre,
        yeni_sifre: sifreData.yeni_sifre,
      });
      
      setSnackbar({ open: true, message: 'Şifreniz başarıyla değiştirildi', severity: 'success' });
      setSifreData({ eski_sifre: '', yeni_sifre: '', yeni_sifre_tekrar: '' });
    } catch (error) {
      console.error('Şifre değiştirilemedi:', error);
      setSnackbar({ 
        open: true, 
        message: error.response?.data?.error || 'Şifre değiştirilemedi', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setProfilData({
      ad_soyad: user.ad_soyad || '',
    });
    setEditMode(false);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Profil Bilgileri
      </Typography>

      {/* Kullanıcı Bilgileri */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}>
              <PersonIcon sx={{ fontSize: 50 }} />
            </Avatar>
            <Box>
              <Typography variant="h5">{user.ad_soyad || `${user.ad} ${user.soyad}`}</Typography>
              <Typography color="text.secondary">{user.email}</Typography>
            </Box>
          </Box>
          {!editMode && (
            <IconButton 
              color="primary" 
              onClick={() => setEditMode(true)}
              title="Profili Düzenle"
            >
              <EditIcon />
            </IconButton>
          )}
        </Box>

        <Divider sx={{ my: 3 }} />

        <form onSubmit={handleProfilGuncelle}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Ad Soyad"
                value={editMode ? profilData.ad_soyad : (user.ad_soyad || '')}
                onChange={(e) => setProfilData({ ...profilData, ad_soyad: e.target.value })}
                disabled={!editMode}
                required
                InputProps={{
                  startAdornment: <PersonIcon sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="E-posta"
                value={user.email || ''}
                disabled
                helperText="Email adresi değiştirilemez"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Rol"
                value={user.rol || ''}
                disabled
                helperText="Rol değiştirilemez"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Şirket"
                value={user.sirket_adi || ''}
                disabled
                InputProps={{
                  startAdornment: <BusinessIcon sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
            </Grid>
            
            {editMode && (
              <Grid item xs={12}>
                <Box display="flex" gap={2}>
                  <Button
                    variant="contained"
                    type="submit"
                    startIcon={<SaveIcon />}
                    disabled={loading}
                  >
                    {loading ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CancelIcon />}
                    onClick={handleCancelEdit}
                    disabled={loading}
                  >
                    İptal
                  </Button>
                </Box>
              </Grid>
            )}
          </Grid>
        </form>

        {!editMode && (
          <Alert severity="info" sx={{ mt: 3 }}>
            Profil bilgilerinizi düzenlemek için sağ üstteki düzenle butonuna tıklayın.
          </Alert>
        )}
      </Paper>

      {/* Şifre Değiştirme */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
          <LockIcon />
          Şifre Değiştir
        </Typography>
        <Divider sx={{ my: 2 }} />

        <form onSubmit={handleSifreDegistir}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="password"
                label="Mevcut Şifre"
                value={sifreData.eski_sifre}
                onChange={(e) => setSifreData({ ...sifreData, eski_sifre: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="password"
                label="Yeni Şifre"
                value={sifreData.yeni_sifre}
                onChange={(e) => setSifreData({ ...sifreData, yeni_sifre: e.target.value })}
                helperText="En az 6 karakter"
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="password"
                label="Yeni Şifre (Tekrar)"
                value={sifreData.yeni_sifre_tekrar}
                onChange={(e) => setSifreData({ ...sifreData, yeni_sifre_tekrar: e.target.value })}
                error={sifreData.yeni_sifre !== sifreData.yeni_sifre_tekrar && sifreData.yeni_sifre_tekrar !== ''}
                helperText={
                  sifreData.yeni_sifre !== sifreData.yeni_sifre_tekrar && sifreData.yeni_sifre_tekrar !== ''
                    ? 'Şifreler eşleşmiyor'
                    : ''
                }
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                type="submit"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {loading ? 'Şifre Değiştiriliyor...' : 'Şifre Değiştir'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Profile;
