import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccountBalance as BankIcon,
  Storefront as KasaIcon,
} from '@mui/icons-material';
import { bankaKasaAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';

const BankaKasaList = () => {
  const { user, hasPermission } = useAuth();
  const [hesaplar, setHesaplar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingHesap, setEditingHesap] = useState(null);
  const [formData, setFormData] = useState({
    ad: '',
    tip: 'Banka',
    banka_adi: '',
    iban: '',
    bakiye: 0,
    aktif: true,
  });

  useEffect(() => {
    loadHesaplar();
  }, []);

  const loadHesaplar = async () => {
    setLoading(true);
    try {
      const response = await bankaKasaAPI.getAll(user.sirket_id);
      setHesaplar(response.data.hesaplar || []);
    } catch (error) {
      console.error('Hesaplar yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (hesap = null) => {
    if (hesap) {
      setEditingHesap(hesap);
      setFormData({
        ad: hesap.ad,
        tip: hesap.tip,
        banka_adi: hesap.banka_adi || '',
        iban: hesap.iban || '',
        bakiye: hesap.bakiye || 0,
        aktif: hesap.aktif,
      });
    } else {
      setEditingHesap(null);
      setFormData({
        ad: '',
        tip: 'Banka',
        banka_adi: '',
        iban: '',
        bakiye: 0,
        aktif: true,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingHesap(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingHesap) {
        await bankaKasaAPI.update(user.sirket_id, editingHesap.hesap_id, formData);
      } else {
        await bankaKasaAPI.create(user.sirket_id, formData);
      }
      handleCloseDialog();
      loadHesaplar();
    } catch (error) {
      console.error('Hesap kaydedilemedi:', error);
      alert('Hesap kaydedilemedi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu hesabı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await bankaKasaAPI.delete(user.sirket_id, id);
      loadHesaplar();
    } catch (error) {
      console.error('Hesap silinemedi:', error);
      alert('Hesap silinemedi: ' + (error.response?.data?.message || error.message));
    }
  };

  const toplamBakiye = hesaplar.reduce((sum, h) => sum + (h.bakiye || 0), 0);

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
          Banka ve Kasa Hesapları
        </Typography>
        {hasPermission('nakit', 'yazma') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Yeni Hesap
          </Button>
        )}
      </Box>

      {/* Toplam Bakiye */}
      <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Typography variant="h6" color="white" gutterBottom>
          Toplam Nakit Bakiye
        </Typography>
        <Typography variant="h3" color="white" fontWeight="bold">
          {formatCurrency(toplamBakiye)}
        </Typography>
      </Paper>

      {/* Hesap Kartları */}
      <Grid container spacing={3}>
        {hesaplar.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">
                Henüz hesap kaydı bulunmuyor. "Yeni Hesap" butonuna tıklayarak başlayın.
              </Typography>
            </Paper>
          </Grid>
        ) : (
          hesaplar.map((hesap) => (
            <Grid item xs={12} sm={6} md={4} key={hesap.hesap_id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      {hesap.tip === 'Banka' ? (
                        <BankIcon color="primary" />
                      ) : (
                        <KasaIcon color="secondary" />
                      )}
                      <Typography variant="h6">{hesap.ad}</Typography>
                    </Box>
                    <Chip
                      label={hesap.aktif ? 'Aktif' : 'Pasif'}
                      color={hesap.aktif ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>

                  {hesap.tip === 'Banka' && (
                    <>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {hesap.banka_adi}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {hesap.iban}
                      </Typography>
                    </>
                  )}

                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary">
                      Bakiye
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color={hesap.bakiye >= 0 ? 'success.main' : 'error.main'}>
                      {formatCurrency(hesap.bakiye || 0)}
                    </Typography>
                  </Box>

                  {hasPermission('nakit', 'guncelleme') && (
                    <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(hesap)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      {hasPermission('nakit', 'silme') && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(hesap.hesap_id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      {/* Hesap Ekle/Düzenle Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingHesap ? 'Hesap Düzenle' : 'Yeni Hesap Ekle'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Hesap Adı"
              value={formData.ad}
              onChange={(e) => setFormData({ ...formData, ad: e.target.value })}
              required
            />
            <TextField
              fullWidth
              select
              label="Tip"
              value={formData.tip}
              onChange={(e) => setFormData({ ...formData, tip: e.target.value })}
            >
              <MenuItem value="Banka">Banka</MenuItem>
              <MenuItem value="Kasa">Kasa</MenuItem>
            </TextField>
            {formData.tip === 'Banka' && (
              <>
                <TextField
                  fullWidth
                  label="Banka Adı"
                  value={formData.banka_adi}
                  onChange={(e) => setFormData({ ...formData, banka_adi: e.target.value })}
                />
                <TextField
                  fullWidth
                  label="IBAN"
                  value={formData.iban}
                  onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                  placeholder="TR00 0000 0000 0000 0000 0000 00"
                />
              </>
            )}
            <TextField
              fullWidth
              type="number"
              label="Başlangıç Bakiyesi"
              value={formData.bakiye}
              onChange={(e) => setFormData({ ...formData, bakiye: parseFloat(e.target.value) || 0 })}
              inputProps={{ step: 0.01 }}
              disabled={!!editingHesap}
              helperText={editingHesap ? 'Bakiye sadece işlemlerle değişir' : ''}
            />
            <TextField
              fullWidth
              select
              label="Durum"
              value={formData.aktif}
              onChange={(e) => setFormData({ ...formData, aktif: e.target.value === 'true' })}
            >
              <MenuItem value={true}>Aktif</MenuItem>
              <MenuItem value={false}>Pasif</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>İptal</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingHesap ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BankaKasaList;
