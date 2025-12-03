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
import { urunAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { KDV_ORANLARI } from '../../utils/helpers';

const UrunForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    ad: '',
    kod: '',
    birim: 'Adet',
    birim_fiyat: 0,
    kdv_orani: 20,
    stok_miktari: 0,
    min_stok_seviyesi: 0,
    aciklama: '',
  });

  useEffect(() => {
    if (id) {
      loadUrun();
    }
  }, [id]);

  const loadUrun = async () => {
    setLoading(true);
    try {
      const response = await urunAPI.getById(user.sirket_id, id);
      setFormData(response.data);
    } catch (error) {
      console.error('Ürün yüklenemedi:', error);
      alert('Ürün bilgileri yüklenemedi');
      navigate('/urun');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.ad) {
      alert('Ürün adı zorunludur');
      return;
    }

    setLoading(true);
    try {
      if (id) {
        await urunAPI.update(user.sirket_id, id, formData);
      } else {
        await urunAPI.create(user.sirket_id, formData);
      }
      navigate('/urun');
    } catch (error) {
      console.error('Ürün kaydedilemedi:', error);
      alert('Ürün kaydedilemedi: ' + (error.response?.data?.message || error.message));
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
        {id ? 'Ürün Düzenle' : 'Yeni Ürün'}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                required
                label="Ürün Adı"
                name="ad"
                value={formData.ad}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Ürün Kodu"
                name="kod"
                value={formData.kod}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="Birim"
                name="birim"
                value={formData.birim}
                onChange={handleChange}
              >
                <MenuItem value="Adet">Adet</MenuItem>
                <MenuItem value="Kg">Kg</MenuItem>
                <MenuItem value="Lt">Lt</MenuItem>
                <MenuItem value="M">M</MenuItem>
                <MenuItem value="M2">M²</MenuItem>
                <MenuItem value="M3">M³</MenuItem>
                <MenuItem value="Paket">Paket</MenuItem>
                <MenuItem value="Kutu">Kutu</MenuItem>
                <MenuItem value="Koli">Koli</MenuItem>
                <MenuItem value="Set">Set</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="Birim Fiyat"
                name="birim_fiyat"
                value={formData.birim_fiyat}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="KDV Oranı (%)"
                name="kdv_orani"
                value={formData.kdv_orani}
                onChange={handleChange}
              >
                {KDV_ORANLARI.map((oran) => (
                  <MenuItem key={oran} value={oran}>
                    %{oran}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Başlangıç Stok Miktarı"
                name="stok_miktari"
                value={formData.stok_miktari}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
                disabled={!!id}
                helperText={id ? "Stok miktarı liste sayfasından güncellenebilir" : ""}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Minimum Stok Seviyesi"
                name="min_stok_seviyesi"
                value={formData.min_stok_seviyesi}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
                helperText="Bu seviyenin altında uyarı verilir"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Açıklama"
                name="aciklama"
                value={formData.aciklama}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => navigate('/urun')}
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

export default UrunForm;
