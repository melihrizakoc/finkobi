import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import { cariAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSnackbar } from '../../context/SnackbarContext';

const CariForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    ad: '',
    tip: 'Müşteri',
    vergi_no: '',
    vergi_dairesi: '',
    adres: '',
    telefon: '',
    email: '',
    yetkili_kisi: '',
  });

  useEffect(() => {
    if (id) {
      loadCari();
    }
  }, [id]);

  const loadCari = async () => {
    setLoading(true);
    try {
      const response = await cariAPI.getById(user.sirket_id, id);
      setFormData(response.data);
    } catch (error) {
      console.error('Cari yüklenemedi:', error);
      alert('Cari bilgileri yüklenemedi');
      navigate('/cari');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.ad) {
      alert('Ünvan zorunludur');
      return;
    }

    setLoading(true);
    try {
      if (id) {
        await cariAPI.update(user.sirket_id, id, formData);
        showSnackbar('Cari başarıyla güncellendi', 'success');
      } else {
        await cariAPI.create(user.sirket_id, formData);
        showSnackbar('Cari başarıyla oluşturuldu', 'success');
      }
      navigate('/cari');
    } catch (error) {
      console.error('Cari kaydedilemedi:', error);
      showSnackbar(error.response?.data?.error || 'Cari kaydedilemedi', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {id ? 'Cari Düzenle' : 'Yeni Cari'}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Ünvan"
                name="ad"
                value={formData.ad}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Cari Tipi"
                name="tip"
                value={formData.tip}
                onChange={handleChange}
              >
                <MenuItem value="Müşteri">Müşteri</MenuItem>
                <MenuItem value="Tedarikçi">Tedarikçi</MenuItem>
                <MenuItem value="Her ikisi">Her ikisi</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Vergi No"
                name="vergi_no"
                value={formData.vergi_no}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Vergi Dairesi"
                name="vergi_dairesi"
                value={formData.vergi_dairesi}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Adres"
                name="adres"
                value={formData.adres}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Telefon"
                name="telefon"
                value={formData.telefon}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="email"
                label="Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Yetkili Kişi"
                name="yetkili_kisi"
                value={formData.yetkili_kisi}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => navigate('/cari')}
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading}
                >
                  {loading ? 'Kaydediliyor...' : 'Kaydet'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default CariForm;
