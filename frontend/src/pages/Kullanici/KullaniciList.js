import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { kullaniciAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSnackbar } from '../../context/SnackbarContext';
import ConfirmDialog from '../../components/ConfirmDialog';

const KullaniciList = () => {
  const { user, hasRole } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [kullanicilar, setKullanicilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, id: null });
  const [editingKullanici, setEditingKullanici] = useState(null);
  const [formData, setFormData] = useState({
    ad_soyad: '',
    email: '',
    sifre: '',
    rol: 'muhasebeci',
    durum: 'aktif',
  });

  useEffect(() => {
    // Sadece sahip rolü erişebilir
    if (!hasRole('sahip')) {
      showSnackbar('Bu sayfaya erişim yetkiniz yok!', 'error');
      window.location.href = '/';
      return;
    }
    loadKullanicilar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadKullanicilar = async () => {
    setLoading(true);
    try {
      const response = await kullaniciAPI.getAll(user.sirket_id);
      setKullanicilar(response.data.kullanicilar || []);
    } catch (error) {
      console.error('Kullanıcılar yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (kullanici = null) => {
    if (kullanici) {
      setEditingKullanici(kullanici);
      setFormData({
        ad_soyad: kullanici.ad_soyad,
        email: kullanici.email,
        sifre: '', // Şifre boş - sadece değiştirilirse güncellenir
        rol: kullanici.rol,
        durum: kullanici.durum,
      });
    } else {
      setEditingKullanici(null);
      setFormData({
        ad_soyad: '',
        email: '',
        sifre: '',
        rol: 'muhasebeci',
        durum: 'aktif',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingKullanici(null);
  };

  const handleSubmit = async () => {
    if (!formData.ad_soyad || !formData.email) {
      showSnackbar('Lütfen gerekli alanları doldurun', 'warning');
      return;
    }

    if (!editingKullanici && !formData.sifre) {
      showSnackbar('Lütfen şifre girin', 'warning');
      return;
    }

    try {
      const data = { ...formData };
      // Şifre boşsa (düzenleme sırasında) kaldır
      if (!data.sifre) {
        delete data.sifre;
      }

      if (editingKullanici) {
        await kullaniciAPI.update(user.sirket_id, editingKullanici.kullanici_id, data);
        showSnackbar('Kullanıcı başarıyla güncellendi', 'success');
      } else {
        await kullaniciAPI.create(user.sirket_id, data);
        showSnackbar('Kullanıcı başarıyla oluşturuldu', 'success');
      }
      handleCloseDialog();
      loadKullanicilar();
    } catch (error) {
      console.error('Kullanıcı kaydedilemedi:', error);
      showSnackbar(error.response?.data?.error || 'Kullanıcı kaydedilemedi', 'error');
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmDialog({ open: true, id });
  };

  const handleDeleteConfirm = async () => {
    try {
      await kullaniciAPI.delete(user.sirket_id, confirmDialog.id);
      showSnackbar('Kullanıcı başarıyla silindi', 'success');
      loadKullanicilar();
    } catch (error) {
      console.error('Kullanıcı silinemedi:', error);
      showSnackbar(error.response?.data?.error || 'Kullanıcı silinemedi', 'error');
    }
    setConfirmDialog({ open: false, id: null });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Kullanıcı Yönetimi
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Yeni Kullanıcı
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        Bu sayfa sadece <strong>sahip</strong> rolündeki kullanıcılar için görüntülenebilir.
      </Alert>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Ad Soyad</TableCell>
                <TableCell>E-posta</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {kullanicilar.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Henüz kullanıcı kaydı bulunmuyor
                  </TableCell>
                </TableRow>
              ) : (
                kullanicilar.map((k) => (
                  <TableRow key={k.kullanici_id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {k.ad_soyad}
                      </Typography>
                    </TableCell>
                    <TableCell>{k.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={k.rol}
                        color={
                          k.rol === 'sahip' ? 'error' :
                          k.rol === 'admin' ? 'warning' :
                          'primary'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={k.durum}
                        color={k.durum === 'aktif' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(k)}
                        title="Düzenle"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      {k.kullanici_id !== user.kullanici_id && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(k.kullanici_id)}
                          title="Sil"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Kullanıcı Ekle/Düzenle Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingKullanici ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı Ekle'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Ad Soyad"
              value={formData.ad_soyad}
              onChange={(e) => setFormData({ ...formData, ad_soyad: e.target.value })}
              required
            />
            <TextField
              fullWidth
              type="email"
              label="E-posta"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <TextField
              fullWidth
              type="password"
              label="Şifre"
              value={formData.sifre}
              onChange={(e) => setFormData({ ...formData, sifre: e.target.value })}
              helperText={editingKullanici ? 'Boş bırakırsanız şifre değişmez' : 'Zorunlu alan'}
              required={!editingKullanici}
              InputProps={{
                startAdornment: <LockIcon sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
            <TextField
              fullWidth
              select
              label="Rol"
              value={formData.rol}
              onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
            >
              <MenuItem value="muhasebeci">Muhasebeci</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="sahip">Sahip</MenuItem>
            </TextField>
            <TextField
              fullWidth
              select
              label="Durum"
              value={formData.durum}
              onChange={(e) => setFormData({ ...formData, durum: e.target.value })}
            >
              <MenuItem value="aktif">Aktif</MenuItem>
              <MenuItem value="pasif">Pasif</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>İptal</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingKullanici ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmDialog.open}
        title="Kullanıcıyı Sil"
        message="Bu kullanıcıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDialog({ open: false, id: null })}
      />
    </Box>
  );
};

export default KullaniciList;
