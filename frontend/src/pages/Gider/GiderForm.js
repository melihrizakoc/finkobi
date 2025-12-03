import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  MenuItem,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { faturaAPI, cariAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';

const GiderForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [cariList, setCariList] = useState([]);

  const [gider, setGider] = useState({
    fatura_no: '',
    tip: 'Alış', // Giderler için sabit Alış tipi
    cari_id: null,
    tarih: new Date().toISOString().split('T')[0],
    vade_tarihi: new Date().toISOString().split('T')[0],
    ara_toplam: 0,
    kdv_orani: 20,
    kdv_toplam: 0,
    genel_toplam: 0,
    durum: 'Beklemede',
    aciklama: '',
  });

  useEffect(() => {
    loadCariList();
    if (id) {
      loadGider();
    } else {
      generateFaturaNo();
    }
  }, [id]);

  // Toplam hesaplamaları otomatik yap
  useEffect(() => {
    const araToplam = parseFloat(gider.ara_toplam) || 0;
    const kdvOrani = parseFloat(gider.kdv_orani) || 0;
    const kdvToplam = araToplam * (kdvOrani / 100);
    const genelToplam = araToplam + kdvToplam;

    setGider(prev => ({
      ...prev,
      kdv_toplam: kdvToplam,
      genel_toplam: genelToplam,
    }));
  }, [gider.ara_toplam, gider.kdv_orani]);

  const loadCariList = async () => {
    try {
      const response = await cariAPI.getAll(user.sirket_id, { per_page: 1000 });
      // Sadece Tedarikçi veya Her ikisi tipindeki carileri göster
      const tedarikciler = (response.data.cariler || []).filter(
        c => c.tip === 'Tedarikçi' || c.tip === 'Her ikisi'
      );
      setCariList(tedarikciler);
    } catch (error) {
      console.error('Cari listesi yüklenemedi:', error);
    }
  };

  const loadGider = async () => {
    setLoading(true);
    try {
      const response = await faturaAPI.getById(user.sirket_id, id);
      const giderData = response.data;
      setGider({
        fatura_no: giderData.fatura_no,
        tip: 'Alış',
        cari_id: giderData.cari_id,
        tarih: giderData.tarih?.split('T')[0] || '',
        vade_tarihi: giderData.vade_tarihi?.split('T')[0] || '',
        ara_toplam: giderData.ara_toplam || 0,
        kdv_orani: giderData.kdv_orani || 20,
        kdv_toplam: giderData.kdv_toplam || 0,
        genel_toplam: giderData.genel_toplam || 0,
        durum: giderData.durum,
        aciklama: giderData.aciklama || '',
      });
    } catch (error) {
      console.error('Gider yüklenemedi:', error);
      alert('Gider yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const generateFaturaNo = async () => {
    try {
      const response = await faturaAPI.generateFaturaNo(user.sirket_id);
      setGider(prev => ({ ...prev, fatura_no: response.data.fatura_no }));
    } catch (error) {
      console.error('Fatura no oluşturulamadı:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setGider(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!gider.cari_id) {
      alert('Lütfen bir tedarikçi seçin');
      return;
    }

    if (gider.ara_toplam <= 0) {
      alert('Lütfen geçerli bir tutar girin');
      return;
    }

    setLoading(true);
    try {
      // Basit gider kaydı - kalemler olmadan
      const giderData = {
        fatura_no: gider.fatura_no,
        tip: 'Alış',
        cari_id: gider.cari_id,
        tarih: gider.tarih,
        vade_tarihi: gider.vade_tarihi,
        ara_toplam: gider.ara_toplam,
        kdv_toplam: gider.kdv_toplam,
        genel_toplam: gider.genel_toplam,
        durum: gider.durum,
        aciklama: gider.aciklama,
        kalemler: [{
          aciklama: gider.aciklama || 'Gider',
          miktar: 1,
          birim_fiyat: gider.ara_toplam,
          kdv_oran: gider.kdv_orani,
          iskonto: 0,
        }],
      };

      if (id) {
        await faturaAPI.update(user.sirket_id, id, giderData);
      } else {
        await faturaAPI.create(user.sirket_id, giderData);
      }

      navigate('/gider');
    } catch (error) {
      console.error('Gider kaydedilemedi:', error);
      alert('Gider kaydedilemedi: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {id ? 'Gider Düzenle' : 'Yeni Gider Ekle'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Fatura/Fiş No"
                name="fatura_no"
                value={gider.fatura_no}
                onChange={handleInputChange}
                required
                helperText="Tedarikçiden alınan fatura numarası"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Tarih"
                name="tarih"
                value={gider.tarih}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Vade Tarihi"
                name="vade_tarihi"
                value={gider.vade_tarihi}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <Autocomplete
                options={cariList}
                getOptionLabel={(option) => `${option.unvan} (${option.tip})`}
                value={cariList.find(c => c.cari_id === gider.cari_id) || null}
                onChange={(e, newValue) => {
                  setGider(prev => ({ ...prev, cari_id: newValue?.cari_id || null }));
                }}
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    label="Tedarikçi/Satıcı" 
                    required 
                    helperText="Giderin yapıldığı tedarikçiyi seçin"
                  />
                )}
                ListboxProps={{
                  style: { maxHeight: '300px' }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                select
                label="Durum"
                name="durum"
                value={gider.durum}
                onChange={handleInputChange}
              >
                <MenuItem value="Beklemede">Beklemede</MenuItem>
                <MenuItem value="Ödendi">Ödendi</MenuItem>
                <MenuItem value="Kısmi Ödendi">Kısmi Ödendi</MenuItem>
                <MenuItem value="İptal">İptal</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                select
                label="KDV Oranı"
                name="kdv_orani"
                value={gider.kdv_orani}
                onChange={handleInputChange}
              >
                <MenuItem value={0}>%0</MenuItem>
                <MenuItem value={1}>%1</MenuItem>
                <MenuItem value={10}>%10</MenuItem>
                <MenuItem value={20}>%20</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Ara Toplam (KDV Hariç)"
                name="ara_toplam"
                value={gider.ara_toplam}
                onChange={handleInputChange}
                inputProps={{ step: 0.01, min: 0 }}
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="KDV Tutarı"
                value={formatCurrency(gider.kdv_toplam)}
                disabled
                helperText="Otomatik hesaplanır"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Genel Toplam"
                value={formatCurrency(gider.genel_toplam)}
                disabled
                helperText="Otomatik hesaplanır"
                InputProps={{
                  sx: { fontWeight: 'bold', fontSize: '1.1rem' }
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Açıklama"
                name="aciklama"
                value={gider.aciklama}
                onChange={handleInputChange}
                placeholder="Gider detayları, kategori, notlar..."
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Form Butonları */}
        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            type="submit"
            startIcon={<SaveIcon />}
            disabled={loading}
          >
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={() => navigate('/gider')}
            disabled={loading}
          >
            İptal
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default GiderForm;
